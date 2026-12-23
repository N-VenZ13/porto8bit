import { loadHighScore, saveHighScore } from '../shared/highScore';
import { HEIGHT, PIXEL_FONT, WIDTH } from '../shared/screen';
import type { ArcadeGame, GameCallbacks, GameState, GameSummary } from '../shared/types';
import { loadContributions, snapshotWeeks } from './contributions';
import type { ContributionWeeks } from './contributions';

export const HI_KEY = 'venz13:commit-snake:hi';
export const START_LIVES = 3;

export interface SnakeHud {
    score: number;
    hi: number;
    eaten: number;
    total: number;
    round: number;
    lives: number;
}

export interface SnakeSummary extends GameSummary {
    eaten: number;
    total: number;
    round: number;
}

export type SnakeCallbacks = GameCallbacks<SnakeHud, SnakeSummary>;

export interface Direction {
    x: -1 | 0 | 1;
    y: -1 | 0 | 1;
}

export const UP: Direction = { x: 0, y: -1 };
export const DOWN: Direction = { x: 0, y: 1 };
export const LEFT: Direction = { x: -1, y: 0 };
export const RIGHT: Direction = { x: 1, y: 0 };

interface Cell {
    x: number;
    y: number;
}

// The year is folded in two: 27 weeks on top, the rest below.
const COLS = 27;
const ROWS = 21;
const CELL = 11;
const OFFSET_X = Math.floor((WIDTH - COLS * CELL) / 2);
const OFFSET_Y = Math.floor((HEIGHT - ROWS * CELL) / 2);
const TOP_BAND = 2;
const BOTTOM_BAND = 12;
/** Free lane between the bands where the snake starts. */
const START_ROW = 10;
const START_LENGTH = 4;

const READY_TIME = 1;
const POINTS = [0, 10, 20, 30, 50];
const LIFE_BONUS = 100;
/** Speed in cells per second at the start and end of a round; a merge conflict block appears every few commit days. */
export const ROUNDS = [
    { startSpeed: 6, endSpeed: 9, conflictEvery: 12 },
    { startSpeed: 8, endSpeed: 11, conflictEvery: 8 },
    { startSpeed: 10, endSpeed: 13, conflictEvery: 5 },
];
const CONFLICT_CLEARANCE = 6;
const CONFLICT_WARNING = 1.2;

const LEVEL_COLORS = ['#0d1b2e', '#1c6b35', '#23a148', '#5fe07a', '#d8ff5c'];
const COLORS = {
    bg: '#050d1a',
    lane: '#071222',
    snake: '#00ff00',
    snakeDark: '#00c400',
    head: '#eafff0',
    eye: '#050d1a',
    conflict: '#ff4d4d',
    muted: '#9ca3af',
    accent: '#00ff00',
    text: '#ffffff',
    gold: '#ffd60a',
} as const;

const same = (a: Cell, b: Cell) => a.x === b.x && a.y === b.y;
const keyOf = (c: Cell) => c.y * COLS + c.x;

/**
 * Commit Snake: eat every active day of the real GitHub contribution graph. Busier days are
 * worth more. Edges wrap around; biting yourself or hitting a merge conflict costs a life.
 */
export class CommitSnakeGame implements ArcadeGame {
    private readonly ctx: CanvasRenderingContext2D;
    private readonly callbacks: SnakeCallbacks;

    private state: GameState = 'title';
    private raf = 0;
    private last = 0;
    private destroyed = false;

    private weeks: ContributionWeeks = snapshotWeeks;
    /** Cell index -> contribution level of the days still on the board. */
    private food = new Map<number, number>();
    private conflicts: (Cell & { age: number })[] = [];
    private total = 0;

    private snake: Cell[] = [];
    private direction: Direction = RIGHT;
    private turns: Direction[] = [];
    private grow = 0;
    private moveTimer = 0;
    private readyTimer = 0;
    private popup: { text: string; x: number; y: number; life: number } | null = null;

    private score = 0;
    private hi = loadHighScore(HI_KEY);
    private hiAtStart = this.hi;
    private lives = START_LIVES;
    private round = 0;

    constructor(canvas: HTMLCanvasElement, callbacks: SnakeCallbacks) {
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Canvas 2D is not supported');
        canvas.width = WIDTH;
        canvas.height = HEIGHT;
        this.ctx = ctx;
        this.callbacks = callbacks;
        this.resetBoard();
        this.emitHud();
        this.render();

        void loadContributions().then((weeks) => {
            this.weeks = weeks;
            // Never swap the board under a running game; the next run picks it up.
            if (this.destroyed || this.state !== 'title') return;
            this.resetBoard();
            this.emitHud();
            this.render();
        });
    }

    getState(): GameState {
        return this.state;
    }

    start(): void {
        this.score = 0;
        this.lives = START_LIVES;
        this.round = 0;
        this.hi = loadHighScore(HI_KEY);
        this.hiAtStart = this.hi;
        this.resetBoard();
        this.emitHud();
        this.setState('playing');
        this.runLoop();
    }

    pause(): void {
        if (this.state !== 'playing') return;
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

    /** Queue a turn. Two are remembered so quick corners are not lost. */
    turn(next: Direction): void {
        if (this.state !== 'playing' || this.turns.length >= 2) return;
        const current = this.turns.at(-1) ?? this.direction;
        // Same way, or straight back into the neck.
        if (next.x === current.x || next.y === current.y) return;
        this.turns.push(next);
    }

    // --- Board -----------------------------------------------------------------------------

    private resetBoard(): void {
        this.food.clear();
        this.weeks.forEach((week, w) => {
            week.forEach((level, day) => {
                if (level > 0) this.food.set(keyOf(this.cellFor(w, day)), level);
            });
        });
        this.total = this.food.size;
        this.conflicts = [];
        this.popup = null;
        this.resetSnake();
    }

    private cellFor(week: number, day: number): Cell {
        return week < COLS ? { x: week, y: TOP_BAND + day } : { x: week - COLS, y: BOTTOM_BAND + day };
    }

    private resetSnake(): void {
        this.snake = Array.from({ length: START_LENGTH }, (_, i) => ({ x: START_LENGTH + 1 - i, y: START_ROW }));
        this.direction = RIGHT;
        this.turns = [];
        this.grow = 0;
        this.moveTimer = 0;
        this.readyTimer = READY_TIME;
    }

    private get eaten(): number {
        return this.total - this.food.size;
    }

    private addConflict(): void {
        const head = this.snake[0];
        const free: Cell[] = [];
        for (let y = 0; y < ROWS; y++) {
            // Keep the start lane clear so a new life never begins with a crash.
            if (Math.abs(y - START_ROW) <= 1) continue;
            for (let x = 0; x < COLS; x++) {
                const cell = { x, y };
                if (Math.abs(x - head.x) + Math.abs(y - head.y) < CONFLICT_CLEARANCE) continue;
                if (this.food.has(keyOf(cell)) || this.snake.some((s) => same(s, cell)) || this.conflicts.some((c) => same(c, cell))) continue;
                free.push(cell);
            }
        }
        if (free.length > 0) this.conflicts.push({ ...free[Math.floor(Math.random() * free.length)], age: 0 });
    }

    // --- Simulation ------------------------------------------------------------------------

    private runLoop(): void {
        cancelAnimationFrame(this.raf);
        this.last = performance.now();
        this.raf = requestAnimationFrame(this.frame);
    }

    private readonly frame = (now: number): void => {
        if (this.state !== 'playing') return;
        const dt = Math.min((now - this.last) / 1000, 0.1);
        this.last = now;
        this.update(dt);
        this.render();
        if (this.state === 'playing') this.raf = requestAnimationFrame(this.frame);
    };

    private update(dt: number): void {
        for (const c of this.conflicts) c.age += dt;
        if (this.popup && (this.popup.life -= dt) <= 0) this.popup = null;
        if (this.readyTimer > 0) {
            this.readyTimer -= dt;
            return;
        }
        this.moveTimer += dt;
        const progress = this.total > 0 ? this.eaten / this.total : 0;
        const { startSpeed, endSpeed } = ROUNDS[this.round];
        const interval = 1 / (startSpeed + (endSpeed - startSpeed) * progress);
        while (this.moveTimer >= interval && this.state === 'playing' && this.readyTimer <= 0) {
            this.moveTimer -= interval;
            this.move();
        }
    }

    private move(): void {
        this.direction = this.turns.shift() ?? this.direction;
        const head = {
            x: (this.snake[0].x + this.direction.x + COLS) % COLS,
            y: (this.snake[0].y + this.direction.y + ROWS) % ROWS,
        };

        // The tail moves out of the way unless the snake is growing.
        const body = this.grow > 0 ? this.snake : this.snake.slice(0, -1);
        const crashed = body.some((s) => same(s, head)) || this.conflicts.some((c) => c.age > CONFLICT_WARNING && same(c, head));
        if (crashed) {
            this.loseLife();
            return;
        }

        this.snake = [head, ...body];
        if (this.grow > 0) this.grow--;
        this.eat(head);
    }

    private eat(head: Cell): void {
        const level = this.food.get(keyOf(head));
        if (!level) return;
        this.food.delete(keyOf(head));
        // Busy days are worth more, but they also make the snake longer.
        this.grow += level;
        const points = POINTS[level] ?? POINTS[1];
        this.score += points;
        this.popup = { text: `+${points}`, x: head.x, y: head.y, life: 0.6 };
        if (this.food.size === 0) {
            this.score += this.lives * LIFE_BONUS;
            if (this.round === ROUNDS.length - 1) {
                this.endGame('won');
                return;
            }
            this.round++;
            this.resetBoard();
        } else if (this.eaten % ROUNDS[this.round].conflictEvery === 0) this.addConflict();
        this.emitHud();
    }

    private loseLife(): void {
        this.lives--;
        if (this.lives <= 0) {
            this.endGame('lost');
            return;
        }
        this.resetSnake();
        this.emitHud();
    }

    private endGame(result: 'won' | 'lost'): void {
        if (this.score > this.hiAtStart) saveHighScore(HI_KEY, this.score);
        this.emitHud();
        this.setState(result);
    }

    private emitHud(): void {
        this.hi = Math.max(this.hi, this.score);
        this.callbacks.onHud({ score: this.score, hi: this.hi, eaten: this.eaten, total: this.total, round: this.round + 1, lives: this.lives });
    }

    private setState(state: GameState): void {
        this.state = state;
        this.callbacks.onStateChange(state, {
            score: this.score,
            hi: this.hi,
            newHi: this.score > this.hiAtStart,
            eaten: this.eaten,
            total: this.total,
            round: this.round + 1,
        });
    }

    // --- Drawing ---------------------------------------------------------------------------

    private block(cell: Cell, color: string, inset = 1): void {
        this.ctx.fillStyle = color;
        this.ctx.fillRect(OFFSET_X + cell.x * CELL + inset, OFFSET_Y + cell.y * CELL + inset, CELL - inset * 2, CELL - inset * 2);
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
        ctx.fillStyle = COLORS.bg;
        ctx.fillRect(0, 0, WIDTH, HEIGHT);
        ctx.fillStyle = COLORS.lane;
        ctx.fillRect(OFFSET_X, OFFSET_Y, COLS * CELL, ROWS * CELL);

        this.weeks.forEach((week, w) => {
            week.forEach((_, day) => {
                const cell = this.cellFor(w, day);
                this.block(cell, LEVEL_COLORS[this.food.get(keyOf(cell)) ?? 0]);
            });
        });

        if (this.state === 'title') {
            this.renderTitle();
            return;
        }
        this.conflicts.forEach((c) => this.renderConflict(c));
        this.renderSnake();
        if (this.popup) {
            const { text, x, y, life } = this.popup;
            const px = Math.min(Math.max(OFFSET_X + (x + 0.5) * CELL, 16), WIDTH - 16);
            this.text(text, px, Math.max(8, OFFSET_Y + y * CELL - 6 - (0.6 - life) * 12), 8, COLORS.gold);
        }
        if (this.state === 'playing' && this.readyTimer > 0) this.text(`ROUND ${this.round + 1} - GET READY`, WIDTH / 2, OFFSET_Y + (START_ROW + 0.5) * CELL, 8, COLORS.gold);
        if (this.state !== 'playing') {
            ctx.fillStyle = 'rgba(0, 0, 0, 0.72)';
            ctx.fillRect(0, 0, WIDTH, HEIGHT);
        }
    }

    private renderConflict(c: Cell & { age: number }): void {
        // Blinks (and is harmless) until it settles.
        if (c.age < CONFLICT_WARNING && Math.floor(c.age * 10) % 2) return;
        this.block(c, COLORS.conflict, 0);
        const { ctx } = this;
        ctx.fillStyle = COLORS.bg;
        const x = OFFSET_X + c.x * CELL;
        const y = OFFSET_Y + c.y * CELL;
        for (let i = 2; i < CELL - 2; i++) {
            ctx.fillRect(x + i, y + i, 1, 1);
            ctx.fillRect(x + CELL - 1 - i, y + i, 1, 1);
        }
    }

    private renderSnake(): void {
        const { ctx } = this;
        this.snake.forEach((part, i) => {
            const color = i === 0 ? COLORS.head : i % 2 ? COLORS.snake : COLORS.snakeDark;
            this.block(part, color, 0);
        });
        // Eyes look where the snake is going.
        const x = OFFSET_X + this.snake[0].x * CELL;
        const y = OFFSET_Y + this.snake[0].y * CELL;
        const { x: dx, y: dy } = this.direction;
        const front = dx + dy > 0 ? 6 : 3;
        ctx.fillStyle = COLORS.eye;
        for (const side of [2, 7]) ctx.fillRect(x + (dx ? front : side), y + (dy ? front : side), 2, 2);
    }

    private renderTitle(): void {
        const { ctx } = this;
        ctx.fillStyle = 'rgba(5, 13, 26, 0.8)';
        ctx.fillRect(0, 0, WIDTH, HEIGHT);
        this.text('COMMIT SNAKE', WIDTH / 2, 48, 20, COLORS.accent);
        this.text('EAT A YEAR OF REAL COMMITS', WIDTH / 2, 72, 8, COLORS.muted);

        const rows: [string, string, string][] = [
            [LEVEL_COLORS[1], 'QUIET DAY', '10'],
            [LEVEL_COLORS[2], 'GOOD DAY', '20'],
            [LEVEL_COLORS[3], 'BUSY DAY', '30'],
            [LEVEL_COLORS[4], 'BEST DAY', '50'],
            [COLORS.conflict, 'MERGE CONFLICT', 'AVOID'],
        ];
        rows.forEach(([color, name, value], i) => {
            const y = 98 + i * 17;
            ctx.fillStyle = color;
            ctx.fillRect(66, y - 5, 10, 10);
            this.text(name, 88, y, 8, COLORS.text, 'left');
            this.text(value, 256, y, 8, i === 4 ? COLORS.conflict : COLORS.gold, 'right');
        });
    }
}
