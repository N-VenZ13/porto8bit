import { drawFrame, SPRITE_H, SPRITE_W } from '../../explorer/sprite';
import type { FrameName } from '../../explorer/sprite';
import { getSprite, spriteSize } from '../game/sprites';
import { loadHighScore, saveHighScore } from '../shared/highScore';
import { LEVEL_COLORS, LEVEL_POINTS } from '../shared/levels';
import { HEIGHT, PIXEL_FONT, WIDTH } from '../shared/screen';
import type { ArcadeGame, GameCallbacks, GameState, GameSummary } from '../shared/types';
import { loadContributions, snapshotWeeks } from '../snake/contributions';
import type { ContributionWeeks } from '../snake/contributions';
import { BASE_Y, BOX_SIZE, buildLevel, COIN_SIZE } from './level';
import type { Column, Level, MysteryBox, Walker } from './level';

export const HI_KEY = 'venz13:commit-world:hi';
export const START_LIVES = 3;
export const START_TIME = 365;

export interface WorldHud {
    score: number;
    hi: number;
    coins: number;
    total: number;
    time: number;
    lives: number;
}

export interface WorldSummary extends GameSummary {
    coins: number;
    total: number;
}

export type WorldCallbacks = GameCallbacks<WorldHud, WorldSummary>;

const STEP = 1 / 120;
const PLAYER_W = 10;
const PLAYER_H = 17;
const RUN_SPEED = 112;
const ACCELERATION = 900;
const GRAVITY = 950;
const JUMP_SPEED = 390;
/** Releasing jump early cuts the rise to this speed, for short hops. */
const SHORT_HOP = 150;
const MAX_FALL = 420;
const COYOTE_TIME = 0.08;
const JUMP_BUFFER = 0.1;
const STOMP_BOUNCE = 240;
const STOMP_DEPTH = 9;
const INVULNERABLE_TIME = 1.6;
/** The clock starts at 365 days and loses this many per second. */
const DAYS_PER_SECOND = 4;
const CAMERA_LEAD = 120;
const POPUP_TIME = 0.9;
const CHAIN_TIME = 0.35;

const STOMP_POINTS = 25;
const BOX_POINTS = 100;
const TIME_POINTS = 2;
const LIFE_POINTS = 100;
const PERFECT_POINTS = 500;
const POLE_H = 104;
const POLE_POINTS = 200;
const FINISH_TIME = 2.6;
const CASTLE_AT = 74;

const COLORS = {
    sky: '#071226',
    hills: '#0c2038',
    star: 'rgba(255, 255, 255, 0.35)',
    brick: '#123a24',
    mortar: '#0a2416',
    grass: '#00ff00',
    quietGrass: '#0b7a2e',
    pit: '#000000',
    text: '#ffffff',
    muted: '#9ca3af',
    accent: '#00ff00',
    gold: '#ffd60a',
    goldDark: '#a8861a',
    danger: '#ff4d4d',
} as const;

interface Box {
    x: number;
    y: number;
    w: number;
    h: number;
}

const overlaps = (a: Box, b: Box) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

/**
 * Commit World: run through a year of real GitHub contributions. Each column of ground is a
 * week, each coin an active day; weeks off are pits and bug nests.
 */
export class CommitWorldGame implements ArcadeGame {
    readonly input = { left: false, right: false };

    private readonly ctx: CanvasRenderingContext2D;
    private readonly callbacks: WorldCallbacks;
    private readonly sprite: CanvasRenderingContext2D;

    private state: GameState = 'title';
    private raf = 0;
    private last = 0;
    private accumulator = 0;
    private clock = 0;
    private destroyed = false;

    private weeks: ContributionWeeks = snapshotWeeks;
    private level: Level = buildLevel(snapshotWeeks);

    private readonly player: Box = { x: 0, y: 0, w: PLAYER_W, h: PLAYER_H };
    private vx = 0;
    private vy = 0;
    private facing: 1 | -1 = 1;
    private grounded = false;
    private sinceGround = 0;
    private jumpHeld = false;
    private jumpBuffer = 0;
    private invulnerable = 0;
    /** Seconds since the flag was touched, or -1 while the run is on. */
    private finish = -1;
    private camera = 0;
    private spawn = { x: 0, y: 0 };
    private popups: { text: string; x: number; y: number; life: number; points?: number }[] = [];

    private score = 0;
    private coins = 0;
    private time = START_TIME;
    private lives = START_LIVES;
    private hi = loadHighScore(HI_KEY);
    private hiAtStart = this.hi;

    constructor(canvas: HTMLCanvasElement, callbacks: WorldCallbacks) {
        const ctx = canvas.getContext('2d');
        const spriteCanvas = document.createElement('canvas');
        spriteCanvas.width = SPRITE_W;
        spriteCanvas.height = SPRITE_H;
        const sprite = spriteCanvas.getContext('2d');
        if (!ctx || !sprite) throw new Error('Canvas 2D is not supported');
        canvas.width = WIDTH;
        canvas.height = HEIGHT;
        ctx.imageSmoothingEnabled = false;
        this.ctx = ctx;
        this.sprite = sprite;
        this.callbacks = callbacks;
        this.reset();
        this.emitHud();
        this.render();

        void loadContributions().then((weeks) => {
            this.weeks = weeks;
            // Never rebuild the level under a running game; the next run picks it up.
            if (this.destroyed || this.state !== 'title') return;
            this.reset();
            this.emitHud();
            this.render();
        });
    }

    getState(): GameState {
        return this.state;
    }

    start(): void {
        this.hi = loadHighScore(HI_KEY);
        this.hiAtStart = this.hi;
        this.reset();
        this.emitHud();
        this.setState('playing');
        this.runLoop();
    }

    pause(): void {
        if (this.state !== 'playing') return;
        this.releaseInput();
        this.setState('paused');
        this.render();
    }

    resume(): void {
        if (this.state !== 'paused') return;
        this.setState('playing');
        this.runLoop();
    }

    redraw(): void {
        this.render();
    }

    destroy(): void {
        this.destroyed = true;
        cancelAnimationFrame(this.raf);
    }

    setJump(held: boolean): void {
        // Key repeat sends more "down" events; only the first one jumps.
        if (held && !this.jumpHeld) this.jumpBuffer = JUMP_BUFFER;
        this.jumpHeld = held;
    }

    private releaseInput(): void {
        this.input.left = false;
        this.input.right = false;
        this.jumpHeld = false;
        this.jumpBuffer = 0;
    }

    private reset(): void {
        this.level = buildLevel(this.weeks);
        this.score = 0;
        this.coins = 0;
        this.time = START_TIME;
        this.lives = START_LIVES;
        this.finish = -1;
        this.popups = [];
        this.spawn = { x: 40, y: BASE_Y };
        this.releaseInput();
        this.respawn();
        this.invulnerable = 0;
    }

    private respawn(): void {
        this.player.x = this.spawn.x - PLAYER_W / 2;
        this.player.y = this.spawn.y - PLAYER_H;
        this.vx = 0;
        this.vy = 0;
        this.facing = 1;
        this.grounded = true;
        this.invulnerable = INVULNERABLE_TIME;
        this.updateCamera();
    }

    // --- Simulation ------------------------------------------------------------------------

    private runLoop(): void {
        cancelAnimationFrame(this.raf);
        this.last = performance.now();
        this.raf = requestAnimationFrame(this.frame);
    }

    private readonly frame = (now: number): void => {
        if (this.state !== 'playing') return;
        // Fixed steps, so jumps reach the same height on every screen.
        this.accumulator += Math.min((now - this.last) / 1000, 0.1);
        this.last = now;
        while (this.accumulator >= STEP && this.state === 'playing') {
            this.accumulator -= STEP;
            this.update(STEP);
        }
        this.render();
        if (this.state === 'playing') this.raf = requestAnimationFrame(this.frame);
    };

    private update(dt: number): void {
        this.clock += dt;
        for (const p of this.popups) p.life -= dt;
        this.popups = this.popups.filter((p) => p.life > 0);
        for (const b of this.level.boxes) b.bump = Math.max(0, b.bump - dt);

        if (this.finish >= 0) {
            this.updateFinish(dt);
            return;
        }

        this.invulnerable = Math.max(0, this.invulnerable - dt);
        this.updateClock(dt);
        this.updateWalkers(dt);
        this.movePlayer(dt);
        this.collect();
        this.updateCamera();
    }

    private updateClock(dt: number): void {
        const before = Math.ceil(this.time);
        this.time = Math.max(0, this.time - DAYS_PER_SECOND * dt);
        if (Math.ceil(this.time) !== before) this.emitHud();
        if (this.time > 0) return;
        this.time = START_TIME;
        this.popup('OUT OF TIME');
        this.loseLife(true);
    }

    private updateWalkers(dt: number): void {
        for (const w of this.level.walkers) {
            if (!w.alive) continue;
            w.x += w.vx * dt;
            if (w.x < w.from) w.vx = Math.abs(w.vx);
            else if (w.x > w.to) w.vx = -Math.abs(w.vx);
        }
    }

    private movePlayer(dt: number): void {
        const p = this.player;
        const direction = Number(this.input.right) - Number(this.input.left);
        const change = ACCELERATION * dt;
        this.vx += clamp(direction * RUN_SPEED - this.vx, -change, change);
        if (direction !== 0) this.facing = direction > 0 ? 1 : -1;

        this.sinceGround = this.grounded ? 0 : this.sinceGround + dt;
        this.jumpBuffer = Math.max(0, this.jumpBuffer - dt);
        if (this.jumpBuffer > 0 && this.sinceGround < COYOTE_TIME) {
            this.vy = -JUMP_SPEED;
            this.jumpBuffer = 0;
            this.sinceGround = COYOTE_TIME;
        }
        if (!this.jumpHeld && this.vy < -SHORT_HOP && this.sinceGround > 0) this.vy = Math.min(this.vy + GRAVITY * 3 * dt, -SHORT_HOP);
        this.vy = Math.min(this.vy + GRAVITY * dt, MAX_FALL);

        p.x = clamp(p.x + this.vx * dt, 0, this.level.width - p.w);
        for (const solid of this.solids()) {
            if (!overlaps(p, solid)) continue;
            p.x = this.vx > 0 ? solid.x - p.w : solid.x + solid.w;
            this.vx = 0;
        }

        p.y += this.vy * dt;
        this.grounded = false;
        for (const solid of this.solids()) {
            if (!overlaps(p, solid)) continue;
            if (this.vy > 0) {
                p.y = solid.y - p.h;
                this.grounded = true;
            } else {
                p.y = solid.y + solid.h;
                if (solid.box) this.hitBox(solid.box);
            }
            this.vy = 0;
        }

        if (p.y > HEIGHT + 16) this.loseLife(true);
    }

    /** Everything solid around the player. */
    private solids(): (Box & { box?: MysteryBox })[] {
        const { x, w } = this.player;
        const near = (o: { x: number }, width: number) => o.x < x + w + 4 && o.x + width > x - 4;
        return [
            ...this.level.columns.filter((c) => near(c, c.w)).map((c) => ({ x: c.x, y: c.top, w: c.w, h: HEIGHT * 2 })),
            ...this.level.boxes.filter((b) => near(b, BOX_SIZE)).map((b) => ({ x: b.x, y: b.y, w: BOX_SIZE, h: BOX_SIZE, box: b })),
        ];
    }

    private hitBox(box: MysteryBox): void {
        box.bump = 0.15;
        if (box.used) return;
        box.used = true;
        if (box.coffee && this.lives < START_LIVES) {
            this.lives++;
            this.popup('COFFEE +1 LIFE', box.x + BOX_SIZE / 2, box.y - 6);
            this.emitHud();
        } else this.addScore(BOX_POINTS, box.x + BOX_SIZE / 2, box.y - 6);
    }

    private collect(): void {
        const p = this.player;
        for (const coin of this.level.coins) {
            if (coin.taken || !overlaps(p, { x: coin.x, y: coin.y, w: COIN_SIZE, h: COIN_SIZE })) continue;
            coin.taken = true;
            this.coins++;
            this.addScore(LEVEL_POINTS[coin.level] ?? LEVEL_POINTS[1], coin.x + COIN_SIZE / 2, coin.y - 6);
        }

        for (const c of this.level.checkpoints) {
            if (c.reached || p.x + p.w / 2 < c.x) continue;
            c.reached = true;
            this.spawn = { x: c.x, y: c.y };
            this.popup('PROGRESS SAVED', c.x, c.y - 44);
        }

        for (const w of this.level.walkers) {
            if (!w.alive) continue;
            const box = this.walkerBox(w);
            if (!overlaps(p, box)) continue;
            if (this.vy > 0 && p.y + p.h - box.y < STOMP_DEPTH) {
                w.alive = false;
                this.vy = this.jumpHeld ? -JUMP_SPEED * 0.85 : -STOMP_BOUNCE;
                // A bounce is not a jump: skip the short-hop cut on the next step.
                this.sinceGround = this.jumpHeld ? COYOTE_TIME : 0;
                this.addScore(STOMP_POINTS, w.x + box.w / 2, box.y - 6);
            } else if (this.invulnerable <= 0) {
                this.loseLife(false);
                return;
            }
        }

        if (p.x + p.w >= this.level.flagX) this.touchFlag();
    }

    private walkerBox(w: Walker): Box {
        const size = spriteSize(w.kind);
        return { x: w.x, y: w.ground - size.h, w: size.w, h: size.h };
    }

    private loseLife(fell: boolean): void {
        this.lives--;
        this.emitHud();
        if (this.lives <= 0) {
            this.endGame('lost');
            return;
        }
        if (fell) this.respawn();
        else {
            this.invulnerable = INVULNERABLE_TIME;
            this.vx = -this.facing * RUN_SPEED;
            this.vy = -160;
        }
    }

    private touchFlag(): void {
        const height = clamp((BASE_Y - this.player.y - this.player.h) / (POLE_H - PLAYER_H), 0, 1);
        this.finish = 0;
        this.vx = 0;
        this.player.x = this.level.flagX - this.player.w;
        this.releaseInput();
        this.addScore(50 + Math.round((height * (POLE_POINTS - 50)) / 10) * 10, this.level.flagX, this.player.y - 6);
    }

    /** Slide down the pole, then walk into the server castle. */
    private updateFinish(dt: number): void {
        this.finish += dt;
        const p = this.player;
        const floor = BASE_Y - p.h;
        if (p.y < floor) p.y = Math.min(floor, p.y + 110 * dt);
        else {
            this.grounded = true;
            this.facing = 1;
            this.vx = 60;
            p.x = Math.min(p.x + this.vx * dt, this.level.flagX + CASTLE_AT + 24);
        }
        if (this.finish < FINISH_TIME) return;
        this.score += Math.ceil(this.time) * TIME_POINTS + this.lives * LIFE_POINTS;
        if (this.coins === this.level.coins.length) this.score += PERFECT_POINTS;
        this.endGame('won');
    }

    private updateCamera(): void {
        this.camera = clamp(this.player.x - CAMERA_LEAD, 0, this.level.width - WIDTH);
    }

    private popup(text: string, x = this.player.x, y = this.player.y - 12): void {
        this.popups.push({ text, x, y, life: POPUP_TIME });
    }

    private addScore(points: number, x: number, y: number): void {
        this.score += points;
        // Points earned in quick succession add up in one label instead of piling up.
        const last = this.popups.at(-1);
        const chain = last?.points && last.life > POPUP_TIME - CHAIN_TIME ? last.points : 0;
        if (chain) this.popups.pop();
        const total = chain + points;
        this.popups.push({ text: `+${total}`, x, y, life: POPUP_TIME, points: total });
        this.emitHud();
    }

    private endGame(result: 'won' | 'lost'): void {
        if (this.score > this.hiAtStart) saveHighScore(HI_KEY, this.score);
        this.releaseInput();
        this.emitHud();
        this.setState(result);
    }

    private emitHud(): void {
        this.hi = Math.max(this.hi, this.score);
        this.callbacks.onHud({
            score: this.score,
            hi: this.hi,
            coins: this.coins,
            total: this.level.coins.length,
            time: Math.ceil(this.time),
            lives: this.lives,
        });
    }

    private setState(state: GameState): void {
        this.state = state;
        this.callbacks.onStateChange(state, {
            score: this.score,
            hi: this.hi,
            newHi: this.score > this.hiAtStart,
            coins: this.coins,
            total: this.level.coins.length,
        });
    }

    // --- Drawing ---------------------------------------------------------------------------

    private rect(x: number, y: number, w: number, h: number, color: string): void {
        this.ctx.fillStyle = color;
        this.ctx.fillRect(Math.round(x), Math.round(y), w, h);
    }

    private text(text: string, x: number, y: number, size: number, color: string, align: CanvasTextAlign = 'center'): void {
        const { ctx } = this;
        ctx.font = `${size}px ${PIXEL_FONT}`;
        ctx.textAlign = align;
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#000000';
        ctx.fillText(text, x + 1, y + 1);
        ctx.fillStyle = color;
        ctx.fillText(text, x, y);
    }

    private render(): void {
        const { ctx } = this;
        const cam = Math.round(this.camera);
        this.rect(0, 0, WIDTH, HEIGHT, COLORS.sky);
        this.renderBackdrop(cam);

        ctx.save();
        ctx.translate(-cam, 0);
        const visible = (x: number, w: number) => x < cam + WIDTH && x + w > cam;
        for (const c of this.level.columns) if (visible(c.x, c.w)) this.renderColumn(c);
        for (const m of this.level.months) if (visible(m.x, 48)) this.text(m.label, m.x + 4, HEIGHT - 8, 8, COLORS.muted, 'left');
        for (const c of this.level.checkpoints) {
            this.rect(c.x, c.y - 30, 2, 30, COLORS.text);
            this.rect(c.x + 2, c.y - 30, 12, 8, c.reached ? COLORS.accent : COLORS.muted);
        }
        this.renderCastle();

        if (this.state !== 'title') {
            this.renderCoins(visible);
            for (const b of this.level.boxes) this.renderBox(b);
            const step = Math.floor(this.clock * 5) % 2;
            for (const w of this.level.walkers) {
                const { x, y } = this.walkerBox(w);
                if (w.alive) ctx.drawImage(getSprite(w.kind, step), Math.round(x), y);
            }
            this.renderPlayer();
            for (const p of this.popups) this.text(p.text, clamp(p.x, cam + 60, cam + WIDTH - 60), Math.max(10, p.y - (POPUP_TIME - p.life) * 14), 8, COLORS.gold);
        }
        ctx.restore();

        if (this.state === 'title') this.renderTitle();
        else if (this.state !== 'playing') this.rect(0, 0, WIDTH, HEIGHT, 'rgba(0, 0, 0, 0.72)');
    }

    private renderBackdrop(cam: number): void {
        for (let i = 0; i < 40; i++) this.rect((((i * 97 - cam * 0.1) % WIDTH) + WIDTH) % WIDTH, (i * 53) % 130, 1, 1, COLORS.star);
        const spacing = 90;
        const shift = cam * 0.35;
        for (let i = Math.floor(shift / spacing) - 1; i * spacing - shift < WIDTH + spacing; i++) {
            const height = 32 + ((((i * 37) % 40) + 40) % 40);
            for (let y = 0; y < height; y += 8) {
                const w = 16 + y * 2;
                this.rect(i * spacing - shift - w / 2, BASE_Y - height + y, w, 8, COLORS.hills);
            }
        }
    }

    private renderColumn(c: Column): void {
        this.rect(c.x, c.top, c.w, HEIGHT - c.top, COLORS.brick);
        for (let y = c.top + 8, row = 0; y < HEIGHT; y += 8, row++) {
            this.rect(c.x, y, c.w, 1, COLORS.mortar);
            for (let x = c.x + (row % 2) * 8; x < c.x + c.w; x += 16) this.rect(x, y, 1, 8, COLORS.mortar);
        }
        const active = c.days?.some((level) => level > 0) ?? true;
        this.rect(c.x, c.top, c.w, 3, active ? COLORS.grass : COLORS.quietGrass);
        // The real week, as it looks on GitHub.
        if (c.days && active) c.days.forEach((level, day) => this.rect(c.x + 4 + day * 6, c.top + 7, 5, 5, LEVEL_COLORS[level]));
    }

    private renderCoins(visible: (x: number, w: number) => boolean): void {
        for (const coin of this.level.coins) {
            if (coin.taken || !visible(coin.x, COIN_SIZE)) continue;
            const w = [8, 6, 2, 6][Math.floor(this.clock * 7 + coin.x / 12) % 4];
            const x = coin.x + (COIN_SIZE - w) / 2;
            this.rect(x, coin.y + 1, w, COIN_SIZE - 2, COLORS.gold);
            if (w > 2) {
                this.rect(x + 1, coin.y, w - 2, COIN_SIZE, COLORS.gold);
                this.rect(x + 2, coin.y + 2, w - 4, COIN_SIZE - 4, LEVEL_COLORS[coin.level]);
            }
        }
    }

    private renderBox(b: MysteryBox): void {
        const y = b.y - (b.bump > 0 ? 3 : 0);
        this.rect(b.x, y, BOX_SIZE, BOX_SIZE, COLORS.goldDark);
        if (b.used) return;
        this.rect(b.x + 1, y + 1, BOX_SIZE - 2, BOX_SIZE - 3, COLORS.gold);
        this.text('?', b.x + 9, y + 8, 8, '#5a4300');
    }

    private renderPlayer(): void {
        // Gone through the castle door.
        if (this.player.x > this.level.flagX + CASTLE_AT + 20) return;
        if (this.invulnerable > 0 && this.finish < 0 && Math.floor(this.clock * 14) % 2) return;
        let frame: FrameName = 'idle';
        if (!this.grounded) frame = this.vy < 60 ? 'jump' : 'fall';
        else if (Math.abs(this.vx) > 12) frame = Math.floor(this.clock * 9) % 2 ? 'run1' : 'run2';
        drawFrame(this.sprite, frame, this.facing);
        const { x, y, w, h } = this.player;
        this.ctx.drawImage(this.sprite.canvas, Math.round(x + w / 2 - SPRITE_W / 2), Math.round(y + h - SPRITE_H + 1));
    }

    private renderCastle(): void {
        const x = this.level.flagX;
        this.rect(x, BASE_Y - POLE_H, 2, POLE_H, COLORS.text);
        this.rect(x - 1, BASE_Y - POLE_H - 4, 4, 4, COLORS.gold);
        const drop = this.finish >= 0 ? Math.min(this.finish * 90, POLE_H - 22) : 0;
        this.rect(x - 16, BASE_Y - POLE_H + 4 + drop, 16, 10, COLORS.accent);
        this.rect(x - 12, BASE_Y - POLE_H + 7 + drop, 8, 4, COLORS.sky);

        const left = x + CASTLE_AT;
        this.rect(left, BASE_Y - 48, 60, 48, COLORS.brick);
        for (let i = 0; i < 4; i++) this.rect(left + i * 16, BASE_Y - 56, 12, 8, COLORS.brick);
        for (let i = 0; i < 3; i++) this.rect(left + 6, BASE_Y - 42 + i * 5, 48 - i * 12, 2, COLORS.accent);
        this.rect(left + 22, BASE_Y - 22, 16, 22, COLORS.pit);
        this.text('PROD', left + 30, BASE_Y - 64, 8, COLORS.accent);
    }

    private renderTitle(): void {
        this.rect(0, 0, WIDTH, HEIGHT, 'rgba(5, 13, 26, 0.72)');
        this.text('COMMIT WORLD', WIDTH / 2, 44, 20, COLORS.accent);
        this.text('RUN THROUGH A YEAR OF COMMITS', WIDTH / 2, 68, 8, COLORS.muted);
        const rows: [string, string][] = [
            ['1 COLUMN', '1 WEEK'],
            ['1 COIN', '1 COMMIT DAY'],
            ['HIGH GROUND', 'BUSY WEEK'],
            ['PIT', 'WEEK OFF'],
            ['BUG', 'STOMP IT'],
        ];
        rows.forEach(([name, meaning], i) => {
            const y = 96 + i * 17;
            this.text(name, 58, y, 8, COLORS.text, 'left');
            this.text(meaning, 262, y, 8, i === 4 ? COLORS.danger : COLORS.gold, 'right');
        });
    }
}
