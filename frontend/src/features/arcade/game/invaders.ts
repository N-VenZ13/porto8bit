import { weekMonth } from '../snake/contributions';
import type { ContributionWeeks } from '../snake/contributions';
import type { EnemyKind } from './types';
import type { GridCell, WaveDef } from './waves';

/** Contribution Invaders: the real contribution graph attacks, one quarter of the year per wave. */

const QUARTERS = 4;
const SPEED = [13, 17, 20, 22];
const FIRE_INTERVAL = [1.5, 1.25, 1.05, 0.9];
/** Quarters with fewer commit days than this get "404" enemies to make up for it. */
const QUIET_QUARTER = 8;
const DAY_KINDS: EnemyKind[] = ['day1', 'day2', 'day3', 'day4'];

export function buildInvaderWaves(weeks: ContributionWeeks): WaveDef[] {
    return Array.from({ length: QUARTERS }, (_, quarter) => {
        const first = Math.round((weeks.length * quarter) / QUARTERS);
        const last = Math.round((weeks.length * (quarter + 1)) / QUARTERS) - 1;
        const cells: GridCell[] = [];
        for (let week = first; week <= last; week++) {
            weeks[week].forEach((level, day) => cells.push({ col: week - first, row: day, kind: level > 0 ? DAY_KINDS[level - 1] : null }));
        }
        const active = cells.filter((cell) => cell.kind).length;
        const from = weekMonth(weeks, first);
        const to = weekMonth(weeks, last);
        return {
            rows: [],
            cells,
            cols: last - first + 1,
            top: 24,
            speed: SPEED[quarter],
            fireInterval: FIRE_INTERVAL[quarter],
            zippers: active < QUIET_QUARTER ? Math.ceil((QUIET_QUARTER - active) / 2) : 0,
            zipperSpawnEvery: 0,
            boss: false,
            banner: `${from}-${to}: ${active} COMMIT DAYS`,
        };
    });
}
