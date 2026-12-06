import type { EnemyKind } from './types';

export interface WaveDef {
    /** Formation rows, top to bottom. */
    rows: EnemyKind[];
    cols: number;
    /** Top of the formation in px. */
    top: number;
    /** Formation speed in px/s; it speeds up as members die. */
    speed: number;
    /** Seconds between enemy shots. */
    fireInterval: number;
    /** "404" enemies present at the start. */
    zippers: number;
    /** Spawn an extra "404" every N seconds (0 = never). */
    zipperSpawnEvery: number;
    boss: boolean;
}

export const WAVES: WaveDef[] = [
    { rows: ['bug', 'bug', 'bug'], cols: 7, top: 34, speed: 14, fireInterval: 1.5, zippers: 0, zipperSpawnEvery: 0, boss: false },
    { rows: ['leak', 'bug', 'bug'], cols: 6, top: 34, speed: 19, fireInterval: 1.1, zippers: 2, zipperSpawnEvery: 0, boss: false },
    { rows: ['bug', 'bug'], cols: 6, top: 74, speed: 24, fireInterval: 0.95, zippers: 1, zipperSpawnEvery: 5, boss: true },
];

export interface EnemyStats {
    hp: number;
    points: number;
}

export const ENEMY_STATS: Record<EnemyKind, EnemyStats> = {
    bug: { hp: 1, points: 10 },
    '404': { hp: 1, points: 25 },
    leak: { hp: 3, points: 30 },
    boss: { hp: 40, points: 500 },
};
