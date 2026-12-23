import { weekMonth } from '../snake/contributions';
import type { ContributionWeeks } from '../snake/contributions';

/** Turns the contribution graph into a level: one column of ground per week. */

export const WEEK_W = 48;
export const BASE_Y = 200;
const TILE = 16;
const LEAD = 160;
const TAIL = 260;
const FLAG_AT = 110;
const COINS_PER_ROW = 4;
const COIN_PITCH = 12;
export const COIN_SIZE = 8;
export const BOX_SIZE = 16;
/** Gap between a tall week and the "?" box above it. */
const BOX_GAP = 34;

export interface Column {
    x: number;
    w: number;
    top: number;
    /** Contribution levels of the week, or null for the ground before and after the year. */
    days: number[] | null;
}

export interface Coin {
    x: number;
    y: number;
    level: number;
    taken: boolean;
}

export interface MysteryBox {
    x: number;
    y: number;
    used: boolean;
    /** Seconds left of the bump animation. */
    bump: number;
    coffee: boolean;
}

export interface Walker {
    kind: 'bug' | '404';
    x: number;
    /** Y of the ground it walks on. */
    ground: number;
    from: number;
    to: number;
    vx: number;
    alive: boolean;
}

export interface Checkpoint {
    x: number;
    y: number;
    reached: boolean;
}

export interface Level {
    width: number;
    columns: Column[];
    coins: Coin[];
    boxes: MysteryBox[];
    walkers: Walker[];
    checkpoints: Checkpoint[];
    months: { x: number; label: string }[];
    flagX: number;
}

/** Tiles above the base: 0 for a week off, up to 4 for the busiest weeks. */
function weekHeight(days: number[]): number {
    const total = days.reduce((sum, level) => sum + level, 0);
    if (total === 0) return 0;
    if (total <= 2) return 1;
    if (total <= 5) return 2;
    return total <= 10 ? 3 : 4;
}

/** Splits the year into stretches of neighbouring weeks with the same height. */
function stretches(heights: number[]): { start: number; length: number; height: number }[] {
    const result: { start: number; length: number; height: number }[] = [];
    heights.forEach((height, i) => {
        const last = result.at(-1);
        if (last && last.height === height) last.length++;
        else result.push({ start: i, length: 1, height });
    });
    return result;
}

export function buildLevel(weeks: ContributionWeeks): Level {
    const heights = weeks.map(weekHeight);
    const weekX = (i: number) => LEAD + i * WEEK_W;
    const end = weekX(weeks.length);
    const pits = new Set<number>();
    const walkers: Walker[] = [];

    const addWalker = (first: number, last: number, height: number) => {
        const kind = walkers.length % 3 === 2 ? '404' : 'bug';
        const from = weekX(first) + 2;
        const to = weekX(last + 1) - 16;
        walkers.push({
            kind,
            from,
            to,
            x: (from + to) / 2,
            ground: BASE_Y - height * TILE,
            vx: kind === '404' ? -44 : -24,
            alive: true,
        });
    };

    for (const { start, length, height } of stretches(heights)) {
        if (height > 0) {
            if (length >= 2) addWalker(start, start + length - 1, height);
            continue;
        }
        // Weeks off: a pit every fourth week, with something patrolling the ground in between.
        let ground = start;
        for (let j = 0; j <= length; j++) {
            const week = start + j;
            // Keep the first steps and the finish safe.
            const between = week > 2 && week < weeks.length - 1;
            const pit = j < length && between && (length === 1 || j % 4 === 1);
            if (!pit && j < length) continue;
            if (pit) pits.add(week);
            if (week - ground >= 2) addWalker(ground, week - 1, 0);
            ground = week + 1;
        }
    }

    const columns: Column[] = [{ x: 0, w: LEAD, top: BASE_Y, days: null }];
    const coins: Coin[] = [];
    const boxes: MysteryBox[] = [];
    const months: Level['months'] = [];
    let month = '';

    weeks.forEach((days, i) => {
        const x = weekX(i);
        const top = BASE_Y - heights[i] * TILE;
        if (!pits.has(i)) columns.push({ x, w: WEEK_W, top, days });

        const tall = heights[i] === 4;
        if (tall) boxes.push({ x: x + (WEEK_W - BOX_SIZE) / 2, y: top - BOX_GAP - BOX_SIZE, used: false, bump: 0, coffee: boxes.length === 0 });

        // One coin per active day; every other week they hang high enough to need a hop.
        const active = days.filter((level) => level > 0);
        const lift = tall || i % 2 === 0 ? 14 : 34;
        active.forEach((level, n) => {
            const row = Math.floor(n / COINS_PER_ROW);
            const inRow = Math.min(COINS_PER_ROW, active.length - row * COINS_PER_ROW);
            const left = x + (WEEK_W - (inRow - 1) * COIN_PITCH - COIN_SIZE) / 2;
            coins.push({ x: left + (n % COINS_PER_ROW) * COIN_PITCH, y: top - lift - row * COIN_PITCH, level, taken: false });
        });

        const label = weekMonth(weeks, i);
        if (label !== month) months.push({ x, label });
        month = label;
    });
    columns.push({ x: end, w: TAIL, top: BASE_Y, days: null });

    const checkpoints = [1, 2, 3].map((quarter) => {
        let week = Math.round((weeks.length * quarter) / 4);
        while (pits.has(week)) week++;
        return { x: weekX(week) + WEEK_W / 2, y: BASE_Y - (heights[week] ?? 0) * TILE, reached: false };
    });

    return { width: end + TAIL, columns, coins, boxes, walkers, checkpoints, months, flagX: end + FLAG_AT };
}
