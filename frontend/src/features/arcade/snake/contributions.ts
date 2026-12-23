/** Contribution level (0-4) of each day, as weeks of 7 days starting on Sunday. */
export type ContributionWeeks = number[][];

/** Drawn daily by the workflow in the N-VenZ13/N-VenZ13 profile repo. */
const SNAKE_SVG_URL = 'https://raw.githubusercontent.com/N-VenZ13/N-VenZ13/output/snake.svg';
const TIMEOUT_MS = 4000;
/** Pixels between two cells in that image, and the offset of the first one. */
const SVG_PITCH = 16;
const SVG_OFFSET = 2;

/** Real data saved on this day, used when GitHub cannot be reached. */
const SNAPSHOT_DATE = '2026-12-23T00:00:00Z';
const SNAPSHOT = [
    '0100000 0000000 1121110 0010000 0000100 0000000 0000000 0000000 0000000',
    '0000000 0000000 0000210 0001000 0000000 0000000 0000000 0000000 0021101',
    '1100000 0000000 0100000 0100000 0000022 0010000 0000000 0000000 0000000',
    '0000000 0000000 0000000 0000100 0000020 0000000 0000000 0000000 0000000',
    '0000000 0000000 0000000 0000000 0000000 0000000 0000000 0000000 0000000',
    '0001000 0000000 0000000 0000004 2301414 4024422 0121142 2003000',
].join(' ');

export const snapshotWeeks: ContributionWeeks = SNAPSHOT.split(' ').map((week) => [...week].map(Number));

/** Reads the contribution grid back out of the profile's snake image. */
export function parseSnakeSvg(svg: string): ContributionWeeks {
    const levels = new Map([...svg.matchAll(/\.c\.(c[0-9a-z]+)\{fill:var\(--c([0-4])\)/g)].map((m) => [m[1], Number(m[2])]));
    const weeks: ContributionWeeks = [];
    for (const [, id, x, y] of svg.matchAll(/<rect class="c(?: (c[0-9a-z]+))?" x="(\d+)" y="(\d+)"/g)) {
        const week = (Number(x) - SVG_OFFSET) / SVG_PITCH;
        const day = (Number(y) - SVG_OFFSET) / SVG_PITCH;
        weeks[week] ??= Array<number>(7).fill(0);
        weeks[week][day] = levels.get(id) ?? 0;
    }
    return weeks;
}

const looksValid = (weeks: ContributionWeeks) =>
    weeks.length >= 50 &&
    weeks.length <= 54 &&
    Array.from(weeks).every((week) => week?.length === 7) &&
    weeks.flat().filter(Boolean).length >= 10;

async function fetchContributions(): Promise<ContributionWeeks> {
    try {
        const response = await fetch(SNAKE_SVG_URL, { signal: AbortSignal.timeout(TIMEOUT_MS) });
        if (!response.ok) return snapshotWeeks;
        const weeks = parseSnakeSvg(await response.text());
        return looksValid(weeks) ? weeks : snapshotWeeks;
    } catch {
        return snapshotWeeks;
    }
}

let latest: Promise<ContributionWeeks> | null = null;

/** Latest contribution grid (fetched once per visit), or the saved snapshot if anything goes wrong. */
export function loadContributions(): Promise<ContributionWeeks> {
    latest ??= fetchContributions();
    return latest;
}

/** The Sunday a week of the grid starts on; the last week is the current one. */
export function weekStart(weeks: ContributionWeeks, index: number): Date {
    const date = weeks === snapshotWeeks ? new Date(SNAPSHOT_DATE) : new Date();
    date.setUTCDate(date.getUTCDate() - date.getUTCDay() - (weeks.length - 1 - index) * 7);
    return date;
}

/** Short month name of a week, such as "JAN". */
export function weekMonth(weeks: ContributionWeeks, index: number): string {
    return weekStart(weeks, index).toLocaleString('en', { month: 'short', timeZone: 'UTC' }).toUpperCase();
}
