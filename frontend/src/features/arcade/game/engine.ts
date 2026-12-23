import {
    COLORS,
    DANGER_Y,
    HI_KEYS,
    INVULNERABLE_TIME,
    PATCH_SPEED,
    PLAYER_FIRE_COOLDOWN,
    PLAYER_SPEED,
    PLAYER_Y,
    START_LIVES,
    WAVE_BANNER_TIME,
} from './constants';
import { HEIGHT, PIXEL_FONT, WIDTH } from '../shared/screen';
import { getSprite, spriteSize } from './sprites';
import { loadHighScore, saveHighScore } from '../shared/highScore';
import type { ArcadeGame, GameState } from '../shared/types';
import { LEVEL_COLORS } from '../shared/levels';
import { loadContributions, snapshotWeeks } from '../snake/contributions';
import { buildInvaderWaves } from './invaders';
import type { BugHunterCallbacks, BugHunterSummary, Bullet, Enemy, EnemyKind, GameMode, InputState, Particle, Rect } from './types';
import { ENEMY_STATS, WAVES, type GridCell, type WaveDef } from './waves';

interface Star {
    x: number;
    y: number;
    speed: number;
}

const ENEMY_COLORS: Record<EnemyKind, string> = {
    bug: '#ff4d4d',
    '404': '#ffd60a',
    leak: '#b15cff',
    boss: '#ff9f1c',
    day1: LEVEL_COLORS[1],
    day2: LEVEL_COLORS[2],
    day3: LEVEL_COLORS[3],
    day4: LEVEL_COLORS[4],
};

/** Calendar formations: distance between days, and the size of their sprites. */
const GRID_X = 16;
const GRID_Y = 13;
const DAY_W = 11;
const DAY_H = 7;

const overlaps = (a: Rect, b: Rect) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

/**
 * Bug Hunter: a small Space-Invaders-style shooter. The class owns the game loop and
 * all game state; React only renders the HUD and overlays from the callbacks.
 */
export class BugHunterGame implements ArcadeGame {
    /** Written by keyboard/touch handlers, read every frame. */
    readonly input: InputState = { left: false, right: false, fire: false };

    private readonly ctx: CanvasRenderingContext2D;
    private readonly callbacks: BugHunterCallbacks;

    private state: GameState = 'title';
    private raf = 0;
    private lastTime = 0;
    private clock = 0;

    private readonly player: Rect;
    private fireCooldown = 0;
    private invulnerable = 0;

    private enemies: Enemy[] = [];
    private bullets: Bullet[] = [];
    private particles: Particle[] = [];
    private readonly stars: Star[];

    private score = 0;
    private mode: GameMode = 'story';
    private waves: WaveDef[] = WAVES;
    private weeks = snapshotWeeks;
    private hi = loadHighScore(HI_KEYS.story);
    private hiAtStart = this.hi;
    private lives = START_LIVES;
    private waveIndex = 0;

    private formationX = 0;
    private formationY = 0;
    private formationDir = 1;
    private formationTotal = 1;
    private enemyFireTimer = 0;
    private zipperTimer = 0;

    private banner = '';
    private bannerTime = 0;
    private nextWavePending = false;

    constructor(canvas: HTMLCanvasElement, callbacks: BugHunterCallbacks) {
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Canvas 2D is not supported');
        canvas.width = WIDTH;
        canvas.height = HEIGHT;
        ctx.imageSmoothingEnabled = false;
        this.ctx = ctx;
        this.callbacks = callbacks;

        const size = spriteSize('player');
        this.player = { x: (WIDTH - size.w) / 2, y: PLAYER_Y, w: size.w, h: size.h };
        this.stars = Array.from({ length: 45 }, () => ({
            x: Math.random() * WIDTH,
            y: Math.random() * HEIGHT,
            speed: 6 + Math.random() * 18,
        }));

        this.emitHud();
        this.render();
    }

    getState(): GameState {
        return this.state;
    }

    /** Start a new run (from the title screen or after a game over). */
    start(): void {
        this.score = 0;
        this.lives = START_LIVES;
        this.hi = loadHighScore(HI_KEYS[this.mode]);
        this.hiAtStart = this.hi;
        this.waves = this.wavesFor(this.mode);
        this.bullets = [];
        this.particles = [];
        this.player.x = (WIDTH - this.player.w) / 2;
        this.invulnerable = 0;
        this.fireCooldown = 0;
        this.nextWavePending = false;
        this.resetInput();
        this.loadWave(0);
        this.setState('playing');
        this.runLoop();
    }

    /** Switch between the bug story and the contribution graph; ends any run in progress. */
    setMode(mode: GameMode): void {
        if (mode === this.mode) return;
        this.mode = mode;
        this.waves = this.wavesFor(mode);
        this.score = 0;
        this.lives = START_LIVES;
        this.waveIndex = 0;
        this.hi = loadHighScore(HI_KEYS[mode]);
        this.hiAtStart = this.hi;
        this.resetInput();
        this.emitHud();
        this.setState('title');
        this.render();
        // The next run uses the latest graph; until it arrives the saved one will do.
        if (mode === 'invaders') void loadContributions().then((weeks) => (this.weeks = weeks));
    }

    private wavesFor(mode: GameMode): WaveDef[] {
        return mode === 'story' ? WAVES : buildInvaderWaves(this.weeks);
    }

    pause(): void {
        if (this.state !== 'playing') return;
        this.resetInput();
        this.setState('paused');
        this.render();
    }

    resume(): void {
        if (this.state !== 'paused') return;
        this.setState('playing');
        this.runLoop();
    }

    /** Redraw the current frame, e.g. once the pixel font has loaded. */
    redraw(): void {
        this.render();
    }

    destroy(): void {
        cancelAnimationFrame(this.raf);
        this.raf = 0;
    }

    // ---------------------------------------------------------------- loop

    private runLoop(): void {
        cancelAnimationFrame(this.raf);
        this.lastTime = performance.now();
        this.raf = requestAnimationFrame(this.frame);
    }

    private frame = (now: number): void => {
        if (this.state !== 'playing') {
            this.raf = 0;
            return;
        }
        const dt = clamp((now - this.lastTime) / 1000, 0, 1 / 30);
        this.lastTime = now;
        this.update(dt);
        this.render();
        this.raf = this.state === 'playing' ? requestAnimationFrame(this.frame) : 0;
    };

    private update(dt: number): void {
        this.clock += dt;
        this.updateStars(dt);
        this.updatePlayer(dt);

        if (this.bannerTime > 0) {
            this.bannerTime -= dt;
            if (this.bannerTime <= 0 && this.nextWavePending) {
                this.nextWavePending = false;
                this.loadWave(this.waveIndex + 1);
            }
        }

        // Enemies hold still while a wave banner is showing.
        if (this.bannerTime <= 0) {
            this.updateFormation(dt);
            this.updateLoners(dt);
            this.updateEnemyFire(dt);
        }

        this.updateBullets(dt);
        this.updateParticles(dt);
        this.checkCollisions();
        this.enemies = this.enemies.filter((e) => e.hp > 0);
        for (const e of this.enemies) e.flash = Math.max(0, e.flash - dt);
        this.invulnerable = Math.max(0, this.invulnerable - dt);

        if (this.state === 'playing') this.checkWaveClear();
    }

    // ---------------------------------------------------------------- waves

    private get wave(): WaveDef {
        return this.waves[this.waveIndex];
    }

    private loadWave(index: number): void {
        this.waveIndex = index;
        const def = this.waves[index];
        this.enemies = [];
        this.bullets = this.bullets.filter((b) => b.from === 'player');
        this.formationX = 0;
        this.formationY = 0;
        this.formationDir = 1;

        const spacingX = 22;
        const spacingY = 16;
        const left = (WIDTH - (def.cols - 1) * spacingX) / 2;
        def.rows.forEach((kind, row) => {
            const size = spriteSize(kind);
            for (let col = 0; col < def.cols; col++) {
                this.enemies.push(this.makeEnemy(kind, left + col * spacingX - size.w / 2, def.top + row * spacingY, true));
            }
        });
        for (const cell of def.cells ?? []) {
            if (cell.kind) this.enemies.push(this.makeEnemy(cell.kind, this.cellX(def, cell), def.top + cell.row * GRID_Y, true));
        }
        this.formationTotal = Math.max(1, this.enemies.length);

        for (let i = 0; i < def.zippers; i++) this.spawnZipper();
        if (def.boss) {
            const size = spriteSize('boss');
            this.enemies.push(this.makeEnemy('boss', (WIDTH - size.w) / 2, 16, false));
        }

        this.enemyFireTimer = def.fireInterval;
        this.zipperTimer = def.zipperSpawnEvery;
        this.showBanner(def.banner ?? `WAVE ${index + 1}`);
        this.emitHud();
    }

    private cellX(def: WaveDef, cell: GridCell): number {
        return Math.round((WIDTH - (def.cols - 1) * GRID_X - DAY_W) / 2) + cell.col * GRID_X;
    }

    private checkWaveClear(): void {
        if (this.enemies.length > 0 || this.nextWavePending) return;
        const bonus = 100 * (this.waveIndex + 1);
        this.addScore(bonus);
        this.bullets = [];
        if (this.waveIndex === this.waves.length - 1) {
            this.endGame(true);
            return;
        }
        this.nextWavePending = true;
        this.showBanner(`WAVE CLEAR +${bonus}`);
    }

    private showBanner(text: string): void {
        this.banner = text;
        this.bannerTime = WAVE_BANNER_TIME;
    }

    // ---------------------------------------------------------------- entities

    private makeEnemy(kind: EnemyKind, x: number, y: number, formation: boolean): Enemy {
        const size = spriteSize(kind);
        const stats = ENEMY_STATS[kind];
        return {
            kind,
            x,
            y,
            w: size.w,
            h: size.h,
            hp: stats.hp,
            maxHp: stats.hp,
            points: stats.points,
            formation,
            homeX: x,
            homeY: y,
            vx: 0,
            vy: 0,
            flash: 0,
            timer: 0,
            cooldown: 1.5,
        };
    }

    /** "404" enemies zig-zag fast across the screen while drifting down. */
    private spawnZipper(): void {
        const e = this.makeEnemy('404', 0, 0, false);
        e.x = 8 + Math.random() * (WIDTH - e.w - 16);
        e.y = this.wave.boss ? 50 : 12;
        e.vx = (Math.random() < 0.5 ? -1 : 1) * (75 + this.waveIndex * 15);
        e.vy = 6 + this.waveIndex * 2;
        this.enemies.push(e);
    }

    private updatePlayer(dt: number): void {
        const dir = (this.input.right ? 1 : 0) - (this.input.left ? 1 : 0);
        this.player.x = clamp(this.player.x + dir * PLAYER_SPEED * dt, 2, WIDTH - this.player.w - 2);
        this.fireCooldown -= dt;
        if (this.input.fire && this.fireCooldown <= 0) {
            this.bullets.push({
                x: Math.round(this.player.x + this.player.w / 2 - 1),
                y: this.player.y - 5,
                w: 2,
                h: 5,
                vx: 0,
                vy: -PATCH_SPEED,
                from: 'player',
            });
            this.fireCooldown = PLAYER_FIRE_COOLDOWN;
        }
    }

    private updateFormation(dt: number): void {
        const members = this.enemies.filter((e) => e.formation);
        if (members.length === 0) return;

        // The formation speeds up as it shrinks, like the classic.
        const speed = this.wave.speed * (1 + (1 - members.length / this.formationTotal) * 1.8);
        this.formationX += this.formationDir * speed * dt;

        let minX = Infinity;
        let maxX = -Infinity;
        for (const e of members) {
            minX = Math.min(minX, e.homeX + this.formationX);
            maxX = Math.max(maxX, e.homeX + this.formationX + e.w);
        }
        if ((this.formationDir > 0 && maxX > WIDTH - 4) || (this.formationDir < 0 && minX < 4)) {
            this.formationX -= this.formationDir > 0 ? maxX - (WIDTH - 4) : minX - 4;
            this.formationDir *= -1;
            this.formationY += 6;
        }

        let lowest = 0;
        for (const e of members) {
            e.x = e.homeX + this.formationX;
            e.y = e.homeY + this.formationY;
            lowest = Math.max(lowest, e.y + e.h);
        }

        // A bug slipped through to production: lose a life and push the formation back.
        if (lowest >= DANGER_Y) {
            this.loseLife();
            this.formationY = Math.max(0, this.formationY - 48);
        }
    }

    private updateLoners(dt: number): void {
        for (const e of this.enemies) {
            if (e.formation || e.hp <= 0) continue;

            if (e.kind === '404') {
                e.x += e.vx * dt;
                e.y += e.vy * dt;
                if (e.x < 2) {
                    e.x = 2;
                    e.vx = Math.abs(e.vx);
                } else if (e.x + e.w > WIDTH - 2) {
                    e.x = WIDTH - 2 - e.w;
                    e.vx = -Math.abs(e.vx);
                }
                if (e.y + e.h >= DANGER_Y) {
                    e.hp = 0;
                    this.explode(e.x + e.w / 2, e.y + e.h / 2, ENEMY_COLORS['404'], 10);
                    this.loseLife();
                }
            } else if (e.kind === 'boss') {
                const enraged = e.hp <= e.maxHp / 2;
                e.timer += dt * (enraged ? 1.5 : 1);
                e.x = (WIDTH - e.w) / 2 + Math.sin(e.timer * 0.9) * ((WIDTH - e.w) / 2 - 8);
                e.cooldown -= dt;
                if (e.cooldown <= 0) {
                    const spread = enraged ? [-40, -20, 0, 20, 40] : [-30, 0, 30];
                    for (const vx of spread) this.enemyShot(e.x + e.w / 2, e.y + e.h, vx, 85);
                    e.cooldown = enraged ? 0.95 : 1.4;
                }
            }
        }

        // During the boss fight, extra 404s keep showing up.
        if (this.wave.zipperSpawnEvery > 0 && this.enemies.some((e) => e.kind === 'boss')) {
            this.zipperTimer -= dt;
            if (this.zipperTimer <= 0) {
                this.spawnZipper();
                this.zipperTimer = this.wave.zipperSpawnEvery;
            }
        }
    }

    private updateEnemyFire(dt: number): void {
        this.enemyFireTimer -= dt;
        if (this.enemyFireTimer > 0) return;
        const shooters = this.enemies.filter((e) => e.kind !== 'boss' && e.hp > 0);
        if (shooters.length > 0) {
            const s = shooters[Math.floor(Math.random() * shooters.length)];
            this.enemyShot(s.x + s.w / 2, s.y + s.h, 0, 70 + this.waveIndex * 15);
        }
        this.enemyFireTimer = this.wave.fireInterval * (0.7 + Math.random() * 0.6);
    }

    private enemyShot(x: number, y: number, vx: number, vy: number): void {
        this.bullets.push({ x: Math.round(x - 1), y, w: 2, h: 4, vx, vy, from: 'enemy' });
    }

    private updateBullets(dt: number): void {
        for (const b of this.bullets) {
            b.x += b.vx * dt;
            b.y += b.vy * dt;
        }
        this.bullets = this.bullets.filter((b) => b.y > -10 && b.y < HEIGHT + 10 && b.x > -10 && b.x < WIDTH + 10);
    }

    private updateStars(dt: number): void {
        for (const s of this.stars) {
            s.y += s.speed * dt;
            if (s.y > HEIGHT) {
                s.y = 0;
                s.x = Math.random() * WIDTH;
            }
        }
    }

    private updateParticles(dt: number): void {
        for (const p of this.particles) {
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.life -= dt;
        }
        this.particles = this.particles.filter((p) => p.life > 0);
    }

    private explode(x: number, y: number, color: string, count: number): void {
        for (let i = 0; i < count; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = 20 + Math.random() * 60;
            this.particles.push({
                x,
                y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                life: 0.3 + Math.random() * 0.4,
                color,
            });
        }
    }

    // ---------------------------------------------------------------- combat

    private checkCollisions(): void {
        const OFF = -1000;
        for (const b of this.bullets) {
            if (b.from === 'player') {
                const target = this.enemies.find((e) => e.hp > 0 && overlaps(b, e));
                if (target) {
                    b.y = OFF;
                    this.hitEnemy(target);
                }
            } else if (this.invulnerable <= 0 && overlaps(b, this.player)) {
                b.y = OFF;
                this.explode(this.player.x + this.player.w / 2, this.player.y + 4, COLORS.patch, 14);
                this.loseLife();
            }
        }
        this.bullets = this.bullets.filter((b) => b.y !== OFF);
    }

    private hitEnemy(e: Enemy): void {
        e.hp -= 1;
        e.flash = 0.08;
        const cx = e.x + e.w / 2;
        const cy = e.y + e.h / 2;
        if (e.hp > 0) {
            this.explode(cx, cy, '#ffffff', 3);
            return;
        }
        this.explode(cx, cy, ENEMY_COLORS[e.kind], e.kind === 'boss' ? 60 : 10);
        this.addScore(e.points);
    }

    private loseLife(): void {
        if (this.state !== 'playing') return;
        this.lives = Math.max(0, this.lives - 1);
        this.invulnerable = INVULNERABLE_TIME;
        this.emitHud();
        if (this.lives === 0) this.endGame(false);
    }

    private addScore(points: number): void {
        this.score += points;
        this.hi = Math.max(this.hi, this.score);
        this.emitHud();
    }

    private endGame(won: boolean): void {
        if (this.score > this.hiAtStart) saveHighScore(HI_KEYS[this.mode], this.score);
        this.resetInput();
        this.setState(won ? 'won' : 'lost');
    }

    // ---------------------------------------------------------------- plumbing

    private resetInput(): void {
        this.input.left = false;
        this.input.right = false;
        this.input.fire = false;
    }

    private summary(): BugHunterSummary {
        return {
            score: this.score,
            hi: this.hi,
            newHi: this.score > this.hiAtStart && this.score > 0,
            wave: this.waveIndex + 1,
        };
    }

    private setState(state: GameState): void {
        this.state = state;
        this.callbacks.onStateChange(state, this.summary());
    }

    private emitHud(): void {
        this.callbacks.onHud({ score: this.score, hi: this.hi, wave: this.waveIndex + 1, waves: this.waves.length, lives: this.lives });
    }

    // ---------------------------------------------------------------- rendering

    private text(text: string, x: number, y: number, size: number, color: string): void {
        const ctx = this.ctx;
        ctx.font = `${size}px ${PIXEL_FONT}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#000000';
        ctx.fillText(text, x + 1, y + 1);
        ctx.fillStyle = color;
        ctx.fillText(text, x, y);
    }

    private render(): void {
        const ctx = this.ctx;
        ctx.fillStyle = COLORS.bg;
        ctx.fillRect(0, 0, WIDTH, HEIGHT);

        ctx.fillStyle = COLORS.star;
        for (const s of this.stars) ctx.fillRect(Math.round(s.x), Math.round(s.y), 1, 1);

        if (this.state === 'title') {
            this.renderTitle();
            return;
        }

        ctx.fillStyle = COLORS.danger;
        for (let x = 0; x < WIDTH; x += 6) ctx.fillRect(x, DANGER_Y, 3, 1);

        // Days without commits drift along with the formation as faint dots.
        ctx.fillStyle = COLORS.quietDay;
        for (const cell of this.wave.cells ?? []) {
            if (cell.kind) continue;
            const x = this.cellX(this.wave, cell) + this.formationX + DAY_W / 2 - 1;
            const y = this.wave.top + cell.row * GRID_Y + this.formationY + DAY_H / 2 - 1;
            ctx.fillRect(Math.round(x), Math.round(y), 2, 2);
        }

        const frame = Math.floor(this.clock * 2.5) % 2;
        for (const e of this.enemies) {
            ctx.drawImage(getSprite(e.kind, frame, e.flash > 0), Math.round(e.x), Math.round(e.y));
        }

        const boss = this.enemies.find((e) => e.kind === 'boss');
        if (boss) {
            const barW = 140;
            const x = (WIDTH - barW) / 2;
            ctx.fillStyle = COLORS.bossBarBg;
            ctx.fillRect(x, 6, barW, 4);
            ctx.fillStyle = COLORS.bossBar;
            ctx.fillRect(x, 6, Math.round((barW * boss.hp) / boss.maxHp), 4);
        }

        for (const b of this.bullets) {
            ctx.fillStyle = b.from === 'player' ? COLORS.patch : COLORS.error;
            ctx.fillRect(Math.round(b.x), Math.round(b.y), b.w, b.h);
        }

        const blink = this.invulnerable > 0 && Math.floor(this.clock * 12) % 2 === 0;
        if (this.state !== 'lost' && !blink) {
            ctx.drawImage(getSprite('player'), Math.round(this.player.x), Math.round(this.player.y));
        }

        for (const p of this.particles) {
            ctx.globalAlpha = clamp(p.life / 0.5, 0, 1);
            ctx.fillStyle = p.color;
            ctx.fillRect(Math.round(p.x), Math.round(p.y), 2, 2);
        }
        ctx.globalAlpha = 1;

        if (this.bannerTime > 0 && this.state === 'playing') {
            this.text(this.banner, WIDTH / 2, HEIGHT / 2 + 20, 8, COLORS.accent);
        }

        if (this.state !== 'playing') {
            ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
            ctx.fillRect(0, 0, WIDTH, HEIGHT);
        }
    }

    private renderTitle(): void {
        const ctx = this.ctx;
        const story = this.mode === 'story';
        if (story) this.text('BUG HUNTER', WIDTH / 2, 40, 16, COLORS.accent);
        else {
            this.text('CONTRIBUTION', WIDTH / 2, 28, 16, COLORS.accent);
            this.text('INVADERS', WIDTH / 2, 47, 16, COLORS.accent);
        }
        this.text(story ? 'SHIP CLEAN CODE' : 'EVERY ALIEN IS A REAL COMMIT DAY', WIDTH / 2, story ? 62 : 67, 8, '#9ca3af');

        const legend: { kind: EnemyKind; label: string }[] = story
            ? [
                  { kind: 'bug', label: 'BUG     1 HIT' },
                  { kind: '404', label: '404     FAST' },
                  { kind: 'leak', label: 'LEAK    3 HITS' },
              ]
            : [
                  { kind: 'day1', label: 'QUIET   1 HIT' },
                  { kind: 'day2', label: 'GOOD    1 HIT' },
                  { kind: 'day3', label: 'BUSY    2 HITS' },
                  { kind: 'day4', label: 'BEST    3 HITS' },
              ];
        const gap = story ? 22 : 18;
        legend.forEach((row, i) => {
            const y = 92 + i * gap;
            const sprite = getSprite(row.kind, 0);
            ctx.drawImage(sprite, 92 - Math.round(sprite.width / 2), y - Math.round(sprite.height / 2));
            ctx.font = `8px ${PIXEL_FONT}`;
            ctx.textAlign = 'left';
            ctx.textBaseline = 'middle';
            ctx.fillStyle = COLORS.text;
            ctx.fillText(row.label, 112, y);
        });
        this.text(story ? 'WAVE 3: ??? BOSS' : '4 WAVES = 4 QUARTERS OF THE YEAR', WIDTH / 2, story ? 160 : 168, 8, '#ff9f1c');
    }
}
