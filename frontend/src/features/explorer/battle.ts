import { getSprite, spriteSize } from '../arcade/game/sprites';
import { loadHighScore, saveHighScore } from '../arcade/shared/highScore';
import type { Platform, World } from './world';

/** Sword, shield and the waves of bugs that attack while battle mode is on. */

export const HI_KEY = 'venz13:explore-battle:hi';
export const MAX_HP = 5;
export const MAX_GUARD = 3;

type FoeKind = 'bug' | '404' | 'leak' | 'boss';
type FoeState = 'move' | 'windup' | 'strike' | 'recover' | 'stunned';

interface FoeStats {
    hp: number;
    speed: number;
    points: number;
    flies: boolean;
    /** Seconds of warning before it attacks. */
    windup: number;
    recover: number;
}

const FOES: Record<FoeKind, FoeStats> = {
    bug: { hp: 2, speed: 125, points: 10, flies: false, windup: 0.5, recover: 0.8 },
    leak: { hp: 5, speed: 80, points: 40, flies: false, windup: 0.65, recover: 1.1 },
    '404': { hp: 2, speed: 190, points: 25, flies: true, windup: 0.55, recover: 1.9 },
    boss: { hp: 26, speed: 230, points: 300, flies: true, windup: 0.75, recover: 1.3 },
};

export const WAVES: FoeKind[][] = [
    ['bug', 'bug', 'bug'],
    ['bug', '404', 'bug', '404', 'bug'],
    ['leak', 'bug', 'bug', 'leak', 'bug'],
    ['404', 'leak', '404', 'bug', 'leak', '404'],
    ['boss', 'bug', 'bug'],
];

const GRAVITY = 2200;
const MAX_FALL = 900;
const MAX_JUMP = 980;
const SPAWN_EVERY = 1.1;
const BREAK_TIME = 3;
const END_MESSAGE_TIME = 4;

const SWING_TIME = 0.26;
const COMBO_TIME = 0.5;
/** Pressing guard this shortly before a hit parries it. */
const PARRY_WINDOW = 0.22;
/** Guarding again right after letting go does not open a new parry window. */
const PARRY_REARM = 0.35;
const GUARD_REFILL = 0.7;
const INVULNERABLE_TIME = 1.1;
const STUN_TIME = 1.5;
const STRIKE_TIME = 0.26;
const DIVE_TIME = 0.55;
const PARRY_POINTS = 15;
const REFLECT_DAMAGE = 3;

/** Weapon canvas, in sprite pixels. */
const GEAR_SIZE = 44;
const BLADE = 17;

interface Foe {
    kind: FoeKind;
    x: number;
    /** Bottom edge. */
    y: number;
    vx: number;
    vy: number;
    w: number;
    h: number;
    hp: number;
    ground: Platform | null;
    state: FoeState;
    timer: number;
    jumpCooldown: number;
    flash: number;
    /** Swing that last hurt it, so one swing hits once. */
    hurtBy: number;
    landed: boolean;
    /** Side of the player a flyer hovers on. */
    side: 1 | -1;
    attacks: number;
    summoned: boolean;
    el: HTMLCanvasElement;
    drawn: string;
}

interface Shot {
    x: number;
    y: number;
    vx: number;
    vy: number;
    life: number;
    reflected: boolean;
    from: Foe;
    el: HTMLElement;
}

export interface BattleStatus {
    active: boolean;
    wave: number;
    waves: number;
    hp: number;
    guard: number;
    score: number;
    hi: number;
    message: string | null;
}

/** What the battle needs to know about, and do to, the character. */
export interface Fighter {
    x: number;
    y: number;
    facing: 1 | -1;
    readonly halfWidth: number;
    readonly height: number;
    readonly world: World;
    knockBack(vx: number, vy: number): void;
}

interface BattleOptions {
    fighter: Fighter;
    layer: HTMLElement;
    scale: number;
    reducedMotion: boolean;
    onStatus: (status: BattleStatus | null) => void;
}

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

export class Battle {
    private readonly fighter: Fighter;
    private readonly options: BattleOptions;
    /** Distances and speeds shrink with the character on small screens. */
    private readonly k: number;
    private readonly gear = document.createElement('canvas');
    private readonly gearCtx: CanvasRenderingContext2D | null;

    private active = false;
    private foes: Foe[] = [];
    private shots: Shot[] = [];
    private queue: FoeKind[] = [];
    private spawnTimer = 0;
    private breakTimer = 0;
    private wave = 0;
    private hp = MAX_HP;
    private guard = MAX_GUARD;
    private score = 0;
    private hi = loadHighScore(HI_KEY);
    private message: string | null = null;
    private messageTimer = 0;
    private clock = 0;

    private swing = 0;
    private swingId = 0;
    private combo = 0;
    private sinceSwing = 1;
    private guarding = false;
    private guardTime = 0;
    private sinceGuard = 1;
    private canParry = false;
    private invulnerable = 0;
    private gearShown = false;

    constructor(options: BattleOptions) {
        this.options = options;
        this.fighter = options.fighter;
        this.k = options.scale / 3;
        this.gear.width = GEAR_SIZE;
        this.gear.height = GEAR_SIZE;
        this.gear.className = 'explorer-gear';
        this.gear.style.width = `${GEAR_SIZE * options.scale}px`;
        this.gear.style.height = `${GEAR_SIZE * options.scale}px`;
        this.gearCtx = this.gear.getContext('2d');
        options.layer.append(this.gear);
    }

    // --- Commands --------------------------------------------------------------------------

    toggle(): void {
        if (this.active) this.stop();
        else this.start();
    }

    private start(): void {
        this.clearField();
        this.active = true;
        this.hp = MAX_HP;
        this.guard = MAX_GUARD;
        this.score = 0;
        this.hi = loadHighScore(HI_KEY);
        this.invulnerable = 1;
        this.startWave(0);
    }

    private stop(): void {
        this.active = false;
        this.clearField();
        this.message = null;
        this.options.onStatus(null);
    }

    attack(): void {
        if (this.swing > 0 || this.guarding) return;
        this.combo = this.sinceSwing < COMBO_TIME ? (this.combo + 1) % 3 : 0;
        this.swing = SWING_TIME;
        this.swingId++;
    }

    setGuard(on: boolean): void {
        if (on === this.guarding) return;
        this.guarding = on;
        if (on) {
            this.canParry = this.sinceGuard > PARRY_REARM;
            this.guardTime = 0;
            this.swing = 0;
        } else this.sinceGuard = 0;
    }

    get pose(): 'attack' | 'guard' | null {
        if (this.swing > 0) return 'attack';
        return this.guarding ? 'guard' : null;
    }

    get fighting(): boolean {
        return this.active;
    }

    get blinking(): boolean {
        return this.invulnerable > 0 && this.active && Math.floor(this.clock * 14) % 2 === 0;
    }

    private get parrying(): boolean {
        return this.guarding && this.canParry && this.guardTime < PARRY_WINDOW;
    }

    // --- Waves -----------------------------------------------------------------------------

    private startWave(index: number): void {
        this.wave = index;
        this.queue = [...WAVES[index]];
        this.spawnTimer = 0.8;
        this.say(index === WAVES.length - 1 ? 'FINAL WAVE: PRODUCTION BUG!' : `WAVE ${index + 1}`, 1.8);
    }

    private updateWave(dt: number): void {
        if (this.breakTimer > 0) {
            this.breakTimer -= dt;
            if (this.breakTimer <= 0) this.startWave(this.wave + 1);
            return;
        }
        const crowd = this.k < 1 ? 3 : 4;
        this.spawnTimer -= dt;
        if (this.queue.length > 0 && this.spawnTimer <= 0 && this.foes.length < crowd) {
            const kind = this.queue.shift();
            if (kind) this.spawn(kind);
            this.spawnTimer = SPAWN_EVERY;
        }
        if (this.queue.length > 0 || this.foes.length > 0) return;
        if (this.wave === WAVES.length - 1) {
            this.score += this.hp * 20;
            this.end(`ALL BUGS FIXED! SCORE ${this.score}`);
            return;
        }
        this.hp = Math.min(MAX_HP, this.hp + 1);
        this.guard = MAX_GUARD;
        this.breakTimer = BREAK_TIME;
        this.say('WAVE CLEAR! +1 HP', BREAK_TIME - 0.4);
    }

    private end(text: string): void {
        if (this.score > loadHighScore(HI_KEY)) saveHighScore(HI_KEY, this.score);
        this.hi = Math.max(this.hi, this.score);
        this.active = false;
        this.clearField();
        this.say(text, END_MESSAGE_TIME);
    }

    private clearField(): void {
        this.foes.forEach((f) => f.el.remove());
        this.shots.forEach((s) => s.el.remove());
        this.foes = [];
        this.shots = [];
        this.queue = [];
        this.breakTimer = 0;
    }

    private spawn(kind: FoeKind, near?: Foe): void {
        const size = spriteSize(kind);
        const scale = kind === 'boss' ? this.options.scale : this.options.scale + 1;
        const el = document.createElement('canvas');
        el.width = size.w;
        el.height = size.h;
        el.className = 'explorer-foe';
        el.style.width = `${size.w * scale}px`;
        el.style.height = `${size.h * scale}px`;
        this.options.layer.append(el);
        const foe: Foe = {
            kind,
            x: near?.x ?? 0,
            y: near?.y ?? 0,
            vx: 0,
            vy: 0,
            w: size.w * scale,
            h: size.h * scale,
            hp: FOES[kind].hp,
            ground: null,
            state: 'move',
            timer: 1,
            jumpCooldown: 0.5,
            flash: 0,
            hurtBy: 0,
            landed: false,
            side: Math.random() < 0.5 ? -1 : 1,
            attacks: 0,
            summoned: false,
            el,
            drawn: '',
        };
        if (!near) this.place(foe);
        this.foes.push(foe);
    }

    /** Drops a foe in from above, a little to the side of the character. */
    private place(foe: Foe): void {
        const { x, y, world } = this.fighter;
        const distance = (240 + Math.random() * 140) * this.k;
        let side: number = Math.random() < 0.5 ? -1 : 1;
        if (x + side * distance < world.left || x + side * distance > world.right) side = -side;
        foe.x = clamp(x + side * distance, world.left + foe.w, world.right - foe.w);
        foe.y = Math.max(foe.h, y - 280 * this.k);
        foe.vx = 0;
        foe.vy = 0;
        foe.ground = null;
        foe.state = 'move';
        foe.timer = 1;
    }

    // --- Simulation ------------------------------------------------------------------------

    step(dt: number): void {
        this.clock += dt;
        this.sinceSwing += dt;
        this.sinceGuard += dt;
        this.guardTime += dt;
        this.invulnerable = Math.max(0, this.invulnerable - dt);
        if (this.message && (this.messageTimer -= dt) <= 0) {
            this.message = null;
            this.emit();
        }

        if (this.swing > 0) {
            this.swing -= dt;
            if (this.active) this.hitWithSword();
            if (this.swing <= 0) this.sinceSwing = 0;
        }
        if (!this.active) return;

        const pips = Math.floor(this.guard);
        this.guard = Math.min(MAX_GUARD, this.guard + GUARD_REFILL * dt * (this.guarding ? 0.3 : 1));
        if (Math.floor(this.guard) !== pips) this.emit();

        for (const foe of [...this.foes]) {
            this.updateFoe(foe, dt);
            if (!this.active) return;
        }
        this.updateShots(dt);
        if (this.active) this.updateWave(dt);
    }

    private updateFoe(foe: Foe, dt: number): void {
        const { fighter } = this;
        const stats = FOES[foe.kind];
        foe.flash = Math.max(0, foe.flash - dt);
        foe.timer -= dt;
        foe.jumpCooldown -= dt;

        // The visitor jumped to another part of the page: follow along.
        if (Math.abs(foe.y - fighter.y) > window.innerHeight * 1.1) this.place(foe);

        const dx = fighter.x - foe.x;
        const direction = dx >= 0 ? 1 : -1;
        const falling = !stats.flies || foe.state === 'stunned';

        switch (foe.state) {
            case 'move':
                if (stats.flies) this.hover(foe, dt);
                else this.chase(foe, direction, Math.abs(dx));
                if (foe.timer <= 0 && this.inRange(foe)) {
                    foe.state = 'windup';
                    foe.timer = stats.windup;
                    foe.vx = 0;
                    if (stats.flies) foe.vy = 0;
                }
                break;
            case 'windup':
                if (foe.timer <= 0) this.strike(foe);
                break;
            case 'strike':
                if (!foe.landed && this.touchesFighter(foe)) {
                    foe.landed = true;
                    if (this.struck(foe.x) === 'parried') this.stun(foe);
                }
                if (foe.state === 'strike' && foe.timer <= 0) this.rest(foe);
                break;
            case 'recover':
                foe.vx *= 1 - Math.min(1, dt * 8);
                if (stats.flies) this.hover(foe, dt);
                if (foe.timer <= 0) foe.state = 'move';
                break;
            case 'stunned':
                foe.vx *= 1 - Math.min(1, dt * 5);
                if (foe.timer <= 0) {
                    foe.state = 'move';
                    foe.timer = 0.6;
                }
                break;
        }

        const { left, right } = fighter.world;
        foe.x = clamp(foe.x + foe.vx * dt, left + foe.w / 2, right - foe.w / 2);
        if (falling) this.fall(foe, dt);
        else {
            foe.ground = null;
            foe.y = clamp(foe.y + foe.vy * dt, foe.h, fighter.world.bottom);
        }
    }

    private inRange(foe: Foe): boolean {
        const dx = Math.abs(this.fighter.x - foe.x);
        const dy = Math.abs(this.fighter.y - foe.y);
        if (FOES[foe.kind].flies) return dx < 420 * this.k && dy < 380 * this.k;
        return foe.ground !== null && dx < foe.w / 2 + 62 * this.k && dy < 34 * this.k;
    }

    private chase(foe: Foe, direction: number, distance: number): void {
        const { y, world } = this.fighter;
        const speed = FOES[foe.kind].speed * this.k;
        // Queue up behind the foe in front instead of overlapping it.
        const waiting = this.foes.some((other) => {
            const ahead = (other.x - foe.x) * direction;
            return other !== foe && !FOES[other.kind].flies && Math.abs(other.y - foe.y) < 20 && ahead > 0 && ahead < (other.w + foe.w) * 0.55;
        });
        foe.vx = !waiting && distance > foe.w / 2 + 20 * this.k ? direction * speed : 0;
        if (!foe.ground || foe.jumpCooldown > 0) return;
        const rise = foe.y - y;
        if (rise > 24 && distance < 260 * this.k) {
            // Just enough to land on the character's level.
            foe.vy = -Math.min(MAX_JUMP, Math.sqrt(2 * GRAVITY * (rise + 34)));
            foe.ground = null;
            foe.jumpCooldown = 0.9 + Math.random() * 0.5;
        } else if (rise < -24 && foe.ground.y < world.bottom) {
            foe.y += 2;
            foe.ground = null;
            foe.vy = 60;
            foe.jumpCooldown = 0.5;
        }
    }

    private hover(foe: Foe, dt: number): void {
        const { x, y, height, world } = this.fighter;
        const boss = foe.kind === 'boss';
        const reach = (boss ? 210 : 175) * this.k;
        if (x + foe.side * reach < world.left + foe.w / 2 || x + foe.side * reach > world.right - foe.w / 2) foe.side = foe.side === 1 ? -1 : 1;
        const goalX = x + foe.side * reach;
        const goalY = y - height * (boss ? 1.5 : 1.1) + Math.sin(this.clock * 2.4 + foe.w) * 14;
        const speed = FOES[foe.kind].speed * this.k;
        const ease = Math.min(1, dt * 5);
        foe.vx += (clamp((goalX - foe.x) * 2.5, -speed, speed) - foe.vx) * ease;
        foe.vy += (clamp((goalY - foe.y) * 2.5, -speed, speed) - foe.vy) * ease;
    }

    private fall(foe: Foe, dt: number): void {
        const over = (p: Platform) => foe.x + foe.w * 0.35 > p.left && foe.x - foe.w * 0.35 < p.right;
        if (foe.ground) {
            // The page may have been measured again since it landed.
            const { y } = foe.ground;
            foe.ground = this.fighter.world.platforms.find((p) => Math.abs(p.y - y) < 24 && over(p)) ?? null;
            if (foe.ground) {
                foe.y = foe.ground.y;
                return;
            }
        }
        foe.vy = Math.min(foe.vy + GRAVITY * dt, MAX_FALL);
        const before = foe.y;
        foe.y += foe.vy * dt;
        if (foe.vy < 0) return;
        const { platforms, bottom } = this.fighter.world;
        let landing: Platform | undefined;
        for (const p of platforms) {
            if (p.y >= before && p.y <= foe.y && over(p) && (!landing || p.y < landing.y)) landing = p;
        }
        if (!landing && foe.y > bottom) landing = platforms.find((p) => p.y === bottom);
        if (!landing) return;
        foe.y = landing.y;
        foe.vy = 0;
        foe.ground = landing;
    }

    private strike(foe: Foe): void {
        const { x, y, height } = this.fighter;
        const direction = x >= foe.x ? 1 : -1;
        foe.landed = false;
        foe.attacks++;
        if (foe.kind === '404') {
            this.shoot(foe, 0);
            this.rest(foe);
        } else if (foe.kind === 'boss' && foe.attacks % 2 === 1) {
            for (const angle of [-0.3, 0, 0.3]) this.shoot(foe, angle);
            this.rest(foe);
        } else if (foe.kind === 'boss') {
            const dx = x - foe.x;
            const dy = y - height / 2 - (foe.y - foe.h / 2);
            const length = Math.hypot(dx, dy) || 1;
            foe.vx = (dx / length) * 640 * this.k;
            foe.vy = (dy / length) * 640 * this.k;
            foe.state = 'strike';
            foe.timer = DIVE_TIME;
        } else {
            foe.vx = direction * (foe.kind === 'leak' ? 380 : 440) * this.k;
            foe.state = 'strike';
            foe.timer = STRIKE_TIME;
        }
    }

    private rest(foe: Foe): void {
        foe.state = 'recover';
        foe.timer = FOES[foe.kind].recover;
        foe.side = foe.x >= this.fighter.x ? 1 : -1;
    }

    private stun(foe: Foe): void {
        foe.state = 'stunned';
        foe.timer = STUN_TIME;
        foe.vx = (foe.x >= this.fighter.x ? 1 : -1) * 200 * this.k;
        foe.vy = Math.min(foe.vy, 0);
    }

    private touchesFighter(foe: Foe): boolean {
        const { x, y, halfWidth, height } = this.fighter;
        return Math.abs(foe.x - x) < foe.w * 0.42 + halfWidth && foe.y > y - height && foe.y - foe.h < y;
    }

    private shoot(foe: Foe, spread: number): void {
        const { x, y, height } = this.fighter;
        const fromY = foe.y - foe.h / 2;
        const angle = Math.atan2(y - height * 0.55 - fromY, x - foe.x) + spread;
        const speed = 290 * this.k;
        const el = document.createElement('div');
        el.className = 'explorer-shot';
        this.options.layer.append(el);
        this.shots.push({ x: foe.x, y: fromY, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life: 3, reflected: false, from: foe, el });
    }

    private updateShots(dt: number): void {
        const { x, y, halfWidth, height } = this.fighter;
        for (const shot of this.shots) {
            shot.x += shot.vx * dt;
            shot.y += shot.vy * dt;
            shot.life -= dt;
            if (shot.reflected) {
                const foe = this.foes.find((f) => Math.abs(f.x - shot.x) < f.w / 2 + 8 && shot.y > f.y - f.h - 8 && shot.y < f.y + 8);
                if (foe) {
                    shot.life = 0;
                    this.hurt(foe, REFLECT_DAMAGE, Math.sign(shot.vx));
                }
                continue;
            }
            const swatted = this.swing > 0 && this.inSwing(shot.x, shot.y, 8);
            if (swatted) {
                shot.life = 0;
                this.label('CUT', shot.x, shot.y, false);
            } else if (Math.abs(shot.x - x) < halfWidth + 6 && shot.y > y - height && shot.y < y) {
                if (this.invulnerable > 0 && !this.guarding) continue;
                if (this.struck(shot.x - shot.vx * 0.1) === 'parried') this.reflect(shot);
                else shot.life = 0;
                if (!this.active) return;
            }
        }
        this.shots = this.shots.filter((shot) => {
            if (shot.life <= 0) shot.el.remove();
            return shot.life > 0;
        });
    }

    /** Send a parried shot back to whoever fired it. */
    private reflect(shot: Shot): void {
        const goal = this.foes.includes(shot.from) ? shot.from : null;
        const speed = 620 * this.k;
        const angle = goal ? Math.atan2(goal.y - goal.h / 2 - shot.y, goal.x - shot.x) : Math.atan2(-shot.vy, -shot.vx);
        shot.vx = Math.cos(angle) * speed;
        shot.vy = Math.sin(angle) * speed;
        shot.life = 2;
        shot.reflected = true;
        shot.el.classList.add('explorer-shot-reflected');
    }

    /** Something hit the character from `fromX`. */
    private struck(fromX: number): 'parried' | 'blocked' | 'hurt' | 'missed' {
        const { fighter } = this;
        const side = fromX >= fighter.x ? 1 : -1;
        const facing = side === fighter.facing || Math.abs(fromX - fighter.x) < 18 * this.k;
        const top = fighter.y - fighter.height - 12;
        if (this.guarding && facing) {
            if (this.parrying) {
                this.score += PARRY_POINTS;
                this.guard = MAX_GUARD;
                this.label('PARRY!', fighter.x, top, true);
                this.emit();
                return 'parried';
            }
            if (this.guard >= 1) {
                this.guard -= 1;
                fighter.knockBack(-side * 180 * this.k, 0);
                this.label('BLOCK', fighter.x, top, false);
                this.emit();
                return 'blocked';
            }
            this.label('GUARD BROKEN', fighter.x, top, false);
        }
        if (this.invulnerable > 0) return 'missed';
        this.hp -= 1;
        this.invulnerable = INVULNERABLE_TIME;
        fighter.knockBack(-side * 340 * this.k, -300);
        this.label('-1 HP', fighter.x, top, false);
        if (this.hp <= 0) this.end(`DEFEATED ON WAVE ${this.wave + 1}`);
        else this.emit();
        return 'hurt';
    }

    private inSwing(x: number, y: number, radius: number): boolean {
        const f = this.fighter;
        const scale = this.options.scale;
        const ahead = (x - f.x) * f.facing;
        return ahead > -f.halfWidth - radius && ahead < f.halfWidth + BLADE * scale + radius && y > f.y - f.height - 9 * scale - radius && y < f.y + 3 * scale + radius;
    }

    private hitWithSword(): void {
        for (const foe of [...this.foes]) {
            if (foe.hurtBy === this.swingId || !this.inSwing(foe.x, foe.y - foe.h / 2, Math.min(foe.w, foe.h) / 2)) continue;
            foe.hurtBy = this.swingId;
            const heavy = this.combo === 2;
            this.hurt(foe, (heavy ? 2 : 1) * (foe.state === 'stunned' ? 2 : 1), this.fighter.facing, heavy);
            if (!this.active) return;
        }
    }

    private hurt(foe: Foe, damage: number, direction: number, heavy = false): void {
        foe.hp -= damage;
        foe.flash = 0.1;
        if (foe.hp <= 0) {
            const { points } = FOES[foe.kind];
            this.score += points;
            this.label(`+${points}`, foe.x, foe.y - foe.h, true);
            this.burst(foe);
            foe.el.remove();
            this.foes = this.foes.filter((f) => f !== foe);
            this.emit();
            return;
        }
        if (foe.kind === 'boss') {
            if (foe.hp <= FOES.boss.hp / 2 && !foe.summoned) {
                foe.summoned = true;
                this.queue.push('bug', '404');
                this.say('IT IS SPAWNING MORE BUGS!', 1.6);
            }
            return;
        }
        // Light hits do not cancel an attack that is already coming; heavy ones do.
        if (foe.state === 'windup' && !heavy) return;
        foe.vx = direction * (heavy ? 420 : 240) * this.k;
        if (foe.state !== 'stunned') {
            foe.state = 'recover';
            foe.timer = heavy ? 0.7 : 0.35;
        }
    }

    // --- Feedback --------------------------------------------------------------------------

    private say(text: string, seconds: number): void {
        this.message = text;
        this.messageTimer = seconds;
        this.emit();
    }

    private emit(): void {
        if (!this.active && !this.message) {
            this.options.onStatus(null);
            return;
        }
        this.hi = Math.max(this.hi, this.score);
        this.options.onStatus({
            active: this.active,
            wave: this.wave + 1,
            waves: WAVES.length,
            hp: Math.max(0, this.hp),
            guard: Math.floor(this.guard),
            score: this.score,
            hi: this.hi,
            message: this.message,
        });
    }

    private label(text: string, x: number, y: number, good: boolean): void {
        const el = document.createElement('div');
        el.className = `explorer-label${good ? ' explorer-label-good' : ''}`;
        el.textContent = text;
        this.options.layer.append(el);
        const left = clamp(x - el.offsetWidth / 2, 4, document.documentElement.clientWidth - el.offsetWidth - 4);
        const rise = this.options.reducedMotion ? 0 : 34;
        el.animate(
            [
                { transform: `translate(${left}px, ${y - 18}px)`, opacity: 1 },
                { transform: `translate(${left}px, ${y - 18 - rise}px)`, opacity: 1, offset: 0.7 },
                { transform: `translate(${left}px, ${y - 18 - rise}px)`, opacity: 0 },
            ],
            { duration: 750 },
        ).onfinish = () => el.remove();
    }

    private burst(foe: Foe): void {
        if (this.options.reducedMotion) return;
        for (let i = 0; i < 8; i++) {
            const dot = document.createElement('div');
            dot.className = 'explorer-dust';
            this.options.layer.append(dot);
            const angle = (i / 8) * Math.PI * 2;
            const cx = foe.x - 3;
            const cy = foe.y - foe.h / 2;
            dot.animate(
                [
                    { transform: `translate(${cx}px, ${cy}px)`, opacity: 1 },
                    { transform: `translate(${cx + Math.cos(angle) * 46}px, ${cy + Math.sin(angle) * 46}px)`, opacity: 0 },
                ],
                { duration: 380, easing: 'steps(7)' },
            ).onfinish = () => dot.remove();
        }
    }

    render(): void {
        const step = Math.floor(this.clock * 5) % 2;
        for (const foe of this.foes) {
            // White while hurt, blinking white as a warning before it attacks.
            const warn = foe.state === 'windup' && Math.floor(this.clock * 12) % 2 === 0;
            const key = `${step}${foe.flash > 0 || warn}`;
            if (key !== foe.drawn) {
                const ctx = foe.el.getContext('2d');
                ctx?.clearRect(0, 0, foe.el.width, foe.el.height);
                ctx?.drawImage(getSprite(foe.kind, step, foe.flash > 0 || warn), 0, 0);
                foe.drawn = key;
            }
            const shake = foe.state === 'windup' && !this.options.reducedMotion ? Math.sin(this.clock * 70) * 2 : 0;
            const tilt = foe.state === 'stunned' ? ' rotate(180deg)' : '';
            foe.el.style.transform = `translate(${Math.round(foe.x - foe.w / 2 + shake)}px, ${Math.round(foe.y - foe.h)}px)${tilt}`;
        }
        for (const shot of this.shots) shot.el.style.transform = `translate(${Math.round(shot.x - 7)}px, ${Math.round(shot.y - 7)}px)`;
        this.renderGear();
    }

    private renderGear(): void {
        const ctx = this.gearCtx;
        const show = this.swing > 0 || this.guarding;
        if (!ctx || (!show && !this.gearShown)) return;
        this.gearShown = show;
        ctx.clearRect(0, 0, GEAR_SIZE, GEAR_SIZE);
        if (!show) return;

        const { x, y, facing } = this.fighter;
        const { scale } = this.options;
        const middle = GEAR_SIZE / 2;
        this.gear.style.transform = `translate(${Math.round(x - middle * scale)}px, ${Math.round(y - (middle + 7) * scale)}px)`;
        const dot = (dx: number, dy: number, w: number, h: number, color: string) => {
            ctx.fillStyle = color;
            const left = facing === 1 ? middle + dx : middle - dx - w;
            ctx.fillRect(Math.round(left), Math.round(middle + dy), w, h);
        };

        if (this.swing > 0) {
            // Down, up, then a heavy down swing.
            const progress = 1 - this.swing / SWING_TIME;
            const from = this.combo === 1 ? 0.9 : -1.5;
            const to = this.combo === 1 ? -1.4 : 0.8;
            const color = this.combo === 2 ? '#ffd60a' : '#00ff00';
            for (let trail = 5; trail >= 0; trail--) {
                const p = progress - trail * 0.09;
                if (p < 0) continue;
                const angle = from + (to - from) * p;
                ctx.globalAlpha = trail === 0 ? 1 : 0.55 - trail * 0.09;
                for (let r = trail === 0 ? 3 : 8; r <= BLADE; r++) {
                    dot(4 + Math.cos(angle) * r, Math.sin(angle) * r, 2, 2, trail > 0 ? color : r < 6 ? '#a8861a' : '#eafff0');
                }
            }
            ctx.globalAlpha = 1;
            return;
        }
        const rim = this.parrying ? '#ffd60a' : '#eafff0';
        dot(8, -7, 4, 14, rim);
        dot(9, -8, 2, 16, rim);
        dot(9, -6, 2, 12, this.guard >= 1 || !this.active ? '#0b9f0b' : '#ff4d4d');
    }
}
