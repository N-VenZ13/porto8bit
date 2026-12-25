import { Battle } from './battle';
import type { BattleStatus, Fighter } from './battle';
import { CoinQuest } from './quest';
import type { QuestStatus } from './quest';
import { drawFrame, SPRITE_H, SPRITE_W } from './sprite';
import type { FrameName } from './sprite';
import { measureWorld } from './world';
import type { Platform, Target, World } from './world';

const GRAVITY = 2200;
const JUMP_SPEED = 800;
const AIR_JUMP_SPEED = 690;
const MAX_FALL = 950;
const RUN_ACCEL = 2600;
const COYOTE_TIME = 0.09;
const JUMP_BUFFER = 0.12;
const FIXED_STEP = 1 / 120;
const REMEASURE_DELAY_MS = 200;
const HARD_LANDING = 700;
const REACH = 18;
/** Walking speed behind the shield. */
const GUARD_PACE = 0.35;
const CHEER_TIME = 5;
const CHEER_HOP = 420;
const CONFETTI = ['#ffd60a', '#00ff00', '#ff4d4d', '#ffffff'];

export interface ExplorerInput {
    left: boolean;
    right: boolean;
}

interface ExplorerCallbacks {
    /** Label of the thing E would activate, or null. */
    onPrompt: (label: string | null) => void;
    /** Hearts, wave and messages of battle mode, or null when it is off. */
    onBattle: (status: BattleStatus | null) => void;
    /** Coins found per section. */
    onQuest: (status: QuestStatus) => void;
}

interface ExplorerOptions extends ExplorerCallbacks {
    main: HTMLElement;
    layer: HTMLElement;
    touch: boolean;
}

/** Runs the little character that walks on top of the real page. */
export class ExplorerGame implements Fighter {
    readonly input: ExplorerInput = { left: false, right: false };

    private readonly main: HTMLElement;
    private readonly layer: HTMLElement;
    private readonly options: ExplorerOptions;
    private readonly scale: number;
    private readonly runSpeed: number;
    private readonly reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    private readonly sprite = document.createElement('canvas');
    private readonly bubble = document.createElement('div');
    private readonly steps = document.createElement('div');
    private readonly ctx: CanvasRenderingContext2D | null;

    private readonly battle: Battle;
    private readonly quest: CoinQuest;

    world: World;
    x = 0;
    /** Feet position. */
    y = 0;
    private vx = 0;
    private vy = 0;
    facing: 1 | -1 = 1;
    private ground: Platform | null = null;
    private airJumpReady = true;
    private sinceGround = 1;
    private jumpBuffer = 0;
    private time = 0;
    private cheer = 0;
    private drawn = '';

    private target: Target | null = null;
    /** True while the visitor scrolls by hand; the camera lets go until they move again. */
    private freeLook = false;
    private suspended = false;
    private typing = false;
    private panelWasOpen = false;

    private raf = 0;
    private last = 0;
    private accumulator = 0;
    private measureTimer = 0;
    private readonly observers: { disconnect: () => void }[] = [];

    constructor(options: ExplorerOptions) {
        this.options = options;
        this.main = options.main;
        this.layer = options.layer;
        const small = window.innerWidth < 768;
        this.scale = small ? 2 : 3;
        this.runSpeed = small ? 230 : 330;

        this.sprite.width = SPRITE_W;
        this.sprite.height = SPRITE_H;
        this.sprite.className = 'explorer-sprite';
        this.sprite.style.width = `${SPRITE_W * this.scale}px`;
        this.sprite.style.height = `${SPRITE_H * this.scale}px`;
        this.ctx = this.sprite.getContext('2d');
        this.bubble.className = 'explorer-bubble';
        this.bubble.hidden = true;
        this.layer.append(this.steps, this.sprite, this.bubble);

        this.world = this.measure();
        this.battle = new Battle({
            fighter: this,
            layer: this.layer,
            scale: this.scale,
            reducedMotion: this.reducedMotion,
            onStatus: options.onBattle,
        });
        this.quest = new CoinQuest({
            fighter: this,
            main: this.main,
            layer: this.layer,
            scale: this.scale,
            onStatus: options.onQuest,
            onCollect: (x, y) => this.sparkle(x, y, 5, 40),
            onComplete: () => {
                this.cheer = CHEER_TIME;
                this.sparkle(this.x, this.y - this.height, 28, 190);
            },
        });
        this.quest.layout(this.world);
        this.observeLayout();
    }

    start(): void {
        this.dropIn();
        this.last = performance.now();
        this.raf = requestAnimationFrame(this.frame);
    }

    private dropIn(): void {
        window.scrollTo({ top: 0, behavior: 'instant' });
        const title = this.main.querySelector('h1')?.getBoundingClientRect();
        this.spawn(title ? title.left + window.scrollX + 90 : this.world.left + 60, -40);
    }

    destroy(): void {
        cancelAnimationFrame(this.raf);
        window.clearTimeout(this.measureTimer);
        this.observers.forEach((o) => o.disconnect());
        this.setTarget(null);
        this.layer.replaceChildren();
    }

    jump(): void {
        this.jumpBuffer = JUMP_BUFFER;
        this.freeLook = false;
    }

    releaseJump(): void {
        // Short press, short hop.
        if (this.vy < -300) this.vy = -300;
    }

    /** Fall through the current platform (everything but the page floor). */
    drop(): void {
        this.freeLook = false;
        if (!this.ground || this.ground.y >= this.world.bottom) return;
        this.y += 2;
        this.ground = null;
        this.sinceGround = 1;
        this.vy = 60;
    }

    attack(): void {
        this.freeLook = false;
        this.battle.attack();
    }

    setGuard(on: boolean): void {
        this.battle.setGuard(on);
    }

    toggleBattle(): void {
        this.freeLook = false;
        this.battle.toggle();
    }

    /** The QUEST COMPLETE panel is up and takes the keyboard. */
    isPanelOpen(): boolean {
        return this.quest.panelOpen && !this.battle.fighting && !this.suspended;
    }

    closePanel(): void {
        this.quest.closePanel();
    }

    /** Puts every coin back and starts again from the top. */
    restartQuest(): void {
        this.cheer = 0;
        this.freeLook = false;
        this.dropIn();
        this.quest.reset(this.world);
    }

    knockBack(vx: number, vy: number): void {
        this.vx = vx;
        if (vy >= 0) return;
        this.vy = vy;
        this.ground = null;
        this.sinceGround = 1;
    }

    interact(): void {
        const target = this.target;
        if (!target) return;
        const el = target.area ? target.el.querySelector<HTMLElement>('a[href], button') : target.el;
        if (!el) return;
        if (el.matches('input, textarea')) el.focus({ preventScroll: true });
        else el.click();
    }

    /** Drop the character onto a section, used when a nav link is clicked. */
    visit(section: Element): void {
        const r = section.getBoundingClientRect();
        this.freeLook = false;
        this.spawn(r.left + window.scrollX + 60, r.top + window.scrollY - 20);
    }

    lookAround(): void {
        if (!this.input.left && !this.input.right) this.freeLook = true;
    }

    clearInput(): void {
        this.input.left = false;
        this.input.right = false;
        this.jumpBuffer = 0;
        this.battle.setGuard(false);
    }

    /** Freeze while the arcade game has the controls. */
    setSuspended(suspended: boolean): void {
        this.suspended = suspended;
        this.layer.style.visibility = suspended ? 'hidden' : '';
        this.clearInput();
        if (suspended) this.setTarget(null);
        else this.freeLook = true;
    }

    isSuspended(): boolean {
        return this.suspended;
    }

    private spawn(x: number, y: number): void {
        this.x = this.clampX(x);
        this.y = y;
        this.vx = 0;
        this.vy = 0;
        this.ground = null;
        this.airJumpReady = true;
        this.sinceGround = 1;
    }

    get halfWidth(): number {
        return 5 * this.scale;
    }

    get height(): number {
        return 17 * this.scale;
    }

    private clampX(x: number): number {
        return Math.min(Math.max(x, this.world.left + this.halfWidth), this.world.right - this.halfWidth);
    }

    // --- Level -----------------------------------------------------------------------------

    private measure(): World {
        // Keep the floor above the fixed status bar (touch mode pads the page instead).
        const world = measureWorld(this.main, this.options.touch ? 8 : 60);
        this.layer.style.height = `${world.bottom}px`;
        this.steps.replaceChildren(
            ...world.platforms
                .filter((p) => p.step)
                .map((p) => {
                    const block = document.createElement('div');
                    block.className = 'explorer-step';
                    block.style.transform = `translate(${Math.round(p.left)}px, ${Math.round(p.y)}px)`;
                    block.style.width = `${p.right - p.left}px`;
                    return block;
                }),
        );
        return world;
    }

    private observeLayout(): void {
        const schedule = () => {
            if (this.measureTimer) return;
            this.measureTimer = window.setTimeout(() => {
                this.measureTimer = 0;
                // Wait out the landing shake, it shifts every measurement.
                if (this.main.getAnimations().length > 0) schedule();
                else this.remeasure();
            }, REMEASURE_DELAY_MS);
        };
        const mutations = new MutationObserver(schedule);
        mutations.observe(this.main, { childList: true, subtree: true, attributeFilter: ['data-explore-label'] });
        this.observers.push(mutations);
        if ('ResizeObserver' in window) {
            const resize = new ResizeObserver(schedule);
            resize.observe(this.main);
            this.observers.push(resize);
        }
    }

    private remeasure(): void {
        const standing = this.ground;
        this.world = this.measure();
        this.x = this.clampX(this.x);
        this.quest.layout(this.world);
        this.setTarget(this.world.targets.find((t) => t.el === this.target?.el) ?? null);
        if (!standing) return;
        // Stay put if the platform is still about where it was, otherwise fall naturally.
        this.ground = this.world.platforms.find((p) => Math.abs(p.y - standing.y) < 24 && this.isOver(p)) ?? null;
        if (this.ground) this.y = this.ground.y;
    }

    private isOver(p: Platform): boolean {
        return this.x + this.halfWidth * 0.8 > p.left && this.x - this.halfWidth * 0.8 < p.right;
    }

    // --- Simulation ------------------------------------------------------------------------

    private readonly frame = (now: number) => {
        this.raf = requestAnimationFrame(this.frame);
        const dt = Math.min((now - this.last) / 1000, 0.05);
        this.last = now;
        if (this.suspended) return;

        const panelOpen = this.isPanelOpen();
        if (panelOpen && !this.panelWasOpen) this.clearInput();
        this.panelWasOpen = panelOpen;

        // Nobody should be attacked while filling in the contact form.
        this.typing = document.activeElement?.matches('input, textarea, select') ?? false;
        this.accumulator += dt;
        while (this.accumulator >= FIXED_STEP) {
            this.step(FIXED_STEP);
            this.accumulator -= FIXED_STEP;
        }
        this.time += dt;
        this.updateTarget();
        this.updateCamera(dt);
        this.render();
    };

    private step(dt: number): void {
        this.movePlayer(dt);
        this.quest.step(dt);
        if (!this.typing) this.battle.step(dt);
    }

    private movePlayer(dt: number): void {
        const direction = Number(this.input.right) - Number(this.input.left);
        if (direction !== 0) {
            this.facing = direction > 0 ? 1 : -1;
            this.freeLook = false;
        }
        const goal = direction * this.runSpeed * (this.battle.pose === 'guard' ? GUARD_PACE : 1);
        const change = RUN_ACCEL * dt;
        this.vx += Math.min(Math.max(goal - this.vx, -change), change);
        this.x = this.clampX(this.x + this.vx * dt);

        this.sinceGround = this.ground ? 0 : this.sinceGround + dt;
        if (this.ground) this.airJumpReady = true;

        if (this.jumpBuffer > 0) {
            this.jumpBuffer -= dt;
            const grounded = this.sinceGround < COYOTE_TIME;
            if (grounded || this.airJumpReady) {
                this.vy = -(grounded ? JUMP_SPEED : AIR_JUMP_SPEED);
                if (!grounded) this.airJumpReady = false;
                this.ground = null;
                this.sinceGround = 1;
                this.jumpBuffer = 0;
                this.puff(3);
            }
        }

        if (this.cheer > 0) {
            this.cheer -= dt;
            if (this.ground && direction === 0 && !this.reducedMotion) {
                this.vy = -CHEER_HOP;
                this.ground = null;
            }
        }

        if (this.ground) {
            if (this.isOver(this.ground)) return;
            this.ground = null;
        }

        this.vy = Math.min(this.vy + GRAVITY * dt, MAX_FALL);
        const before = this.y;
        this.y += this.vy * dt;
        if (this.vy < 0) return;

        let landing: Platform | null = null;
        for (const p of this.world.platforms) {
            if (p.y < before || p.y > this.y || !this.isOver(p)) continue;
            if (!landing || p.y < landing.y) landing = p;
        }
        // Safety net: never leave the bottom of the page.
        if (!landing && this.y > this.world.bottom) landing = this.world.platforms.find((p) => p.y === this.world.bottom) ?? null;
        if (landing) this.land(landing);
    }

    private land(platform: Platform): void {
        const speed = this.vy;
        this.y = platform.y;
        this.vy = 0;
        this.ground = platform;
        if (speed < HARD_LANDING) return;
        this.puff(6);
        if (this.reducedMotion) return;
        this.main.animate(
            [
                { transform: 'translateY(0)' },
                { transform: 'translateY(6px)' },
                { transform: 'translateY(-3px)' },
                { transform: 'translateY(0)' },
            ],
            { duration: 200, easing: 'steps(6)' },
        );
    }

    private updateTarget(): void {
        const top = this.y - this.height;
        const distance = (t: Target) => Math.hypot((t.left + t.right) / 2 - this.x, (t.top + t.bottom) / 2 - (top + this.y) / 2);
        const near = this.world.targets.filter((t) => {
            const reach = t.area ? 4 : REACH;
            return this.x > t.left - reach && this.x < t.right + reach && this.y > t.top - reach && top < t.bottom + reach;
        });
        const exact = near.filter((t) => !t.area);
        // What the character stands on wins over things it merely touches.
        const under = this.ground ? near.filter((t) => Math.abs(t.top - this.y) <= 4) : [];
        const pool = [under, exact, near].find((list) => list.length > 0) ?? [];
        this.setTarget(pool.length > 0 ? pool.reduce((a, b) => (distance(b) < distance(a) ? b : a)) : null);
    }

    private setTarget(next: Target | null): void {
        if (next?.el === this.target?.el && next?.label === this.target?.label) return;
        this.target?.el.removeAttribute('data-explore-active');
        next?.el.setAttribute('data-explore-active', '');
        this.target = next;
        this.bubble.hidden = !next;
        this.bubble.textContent = next ? (this.options.touch ? next.label : `[E] ${next.label}`) : '';
        this.options.onPrompt(next?.label ?? null);
    }

    private updateCamera(dt: number): void {
        if (this.freeLook) return;
        const view = window.innerHeight;
        const middle = this.y - this.height / 2;
        const onScreen = middle - window.scrollY;
        let goal = window.scrollY;
        // Settle when standing; while airborne only move if the character nears an edge.
        if (this.ground) goal = middle - view * 0.52;
        else if (onScreen < view * 0.28) goal = middle - view * 0.28;
        else if (onScreen > view * 0.62) goal = middle - view * 0.62;

        const max = document.documentElement.scrollHeight - view;
        goal = Math.min(Math.max(goal, 0), max);
        const delta = goal - window.scrollY;
        if (Math.abs(delta) < 1) return;
        const eased = delta * (1 - Math.exp(-(this.ground ? 6 : 12) * dt));
        // Sub-pixel moves are rounded away by some browsers, so always advance at least 1px.
        const move = Math.abs(eased) < 1 ? Math.sign(delta) : eased;
        window.scrollTo({ top: window.scrollY + move, behavior: 'instant' });
    }

    // --- Drawing ---------------------------------------------------------------------------

    private currentFrame(): FrameName {
        const { pose } = this.battle;
        if (pose) return pose;
        if (this.cheer > 0) return 'fall';
        if (!this.ground) return this.vy < 120 ? 'jump' : 'fall';
        if (Math.abs(this.vx) > 40) return Math.floor(this.time * 10) % 2 ? 'run2' : 'run1';
        return this.time % 3 > 2.85 ? 'blink' : 'idle';
    }

    private render(): void {
        const frame = this.currentFrame();
        const key = `${frame}${this.facing}`;
        if (this.ctx && key !== this.drawn) {
            drawFrame(this.ctx, frame, this.facing);
            this.drawn = key;
        }
        const w = SPRITE_W * this.scale;
        const h = SPRITE_H * this.scale;
        // The outline adds one sprite pixel below the feet.
        const top = this.y - h + this.scale;
        this.sprite.style.transform = `translate(${Math.round(this.x - w / 2)}px, ${Math.round(top)}px)`;
        this.sprite.style.opacity = this.battle.blinking ? '0.25' : '';
        this.battle.render();

        if (!this.bubble.hidden) {
            const half = this.bubble.offsetWidth / 2;
            const x = Math.min(Math.max(this.x, half + 4), document.documentElement.clientWidth - half - 4);
            this.bubble.style.transform = `translate(${Math.round(x - half)}px, ${Math.round(top - this.bubble.offsetHeight - 8)}px)`;
        }
    }

    /** Coloured squares flying off in a circle. */
    private sparkle(x: number, y: number, count: number, distance: number): void {
        if (this.reducedMotion) return;
        for (let i = 0; i < count; i++) {
            const dot = document.createElement('div');
            dot.className = 'explorer-dust';
            dot.style.background = CONFETTI[count > 8 ? i % CONFETTI.length : 0];
            this.layer.append(dot);
            const angle = (i / count) * Math.PI * 2;
            const far = distance * (0.6 + Math.random() * 0.4);
            const from = `translate(${x}px, ${y}px)`;
            const to = `translate(${x + Math.cos(angle) * far}px, ${y + Math.sin(angle) * far}px)`;
            dot.animate([{ transform: from, opacity: 1 }, { transform: to, opacity: 0 }], { duration: 300 + distance * 4, easing: 'steps(14)' }).onfinish =
                () => dot.remove();
        }
    }

    /** Little burst of dust at the feet. */
    private puff(count: number): void {
        if (this.reducedMotion) return;
        for (let i = 0; i < count; i++) {
            const dot = document.createElement('div');
            dot.className = 'explorer-dust';
            this.layer.append(dot);
            const spread = (i / Math.max(1, count - 1) - 0.5) * 70;
            const from = `translate(${this.x}px, ${this.y - 6}px)`;
            const to = `translate(${this.x + spread}px, ${this.y - 12 - Math.random() * 16}px)`;
            dot.animate([{ transform: from, opacity: 1 }, { transform: to, opacity: 0 }], { duration: 320, easing: 'steps(6)' }).onfinish =
                () => dot.remove();
        }
    }
}
