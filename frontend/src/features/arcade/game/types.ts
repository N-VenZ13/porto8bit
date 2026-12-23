import type { GameCallbacks, GameSummary } from '../shared/types';

export type GameMode = 'story' | 'invaders';

/** day1-day4 are contribution days, from quiet to busiest. */
export type EnemyKind = 'bug' | '404' | 'leak' | 'boss' | 'day1' | 'day2' | 'day3' | 'day4';

export interface Rect {
    x: number;
    y: number;
    w: number;
    h: number;
}

export interface Enemy extends Rect {
    kind: EnemyKind;
    hp: number;
    maxHp: number;
    points: number;
    /** Formation members move together; others move on their own. */
    formation: boolean;
    homeX: number;
    homeY: number;
    vx: number;
    vy: number;
    /** Seconds left of the white "hit" flash. */
    flash: number;
    /** Per-enemy clock, used by the boss movement pattern. */
    timer: number;
    /** Seconds until this enemy may fire again (boss only). */
    cooldown: number;
}

export interface Bullet extends Rect {
    vx: number;
    vy: number;
    from: 'player' | 'enemy';
}

export interface Particle {
    x: number;
    y: number;
    vx: number;
    vy: number;
    life: number;
    color: string;
}

export interface InputState {
    left: boolean;
    right: boolean;
    fire: boolean;
}

export interface HudState {
    score: number;
    hi: number;
    wave: number;
    waves: number;
    lives: number;
}

export interface BugHunterSummary extends GameSummary {
    wave: number;
}

export type BugHunterCallbacks = GameCallbacks<HudState, BugHunterSummary>;
