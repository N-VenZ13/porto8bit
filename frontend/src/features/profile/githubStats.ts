/** GitHub numbers for the character sheet, read from a picture the profile repo redraws every day. */

export interface GithubStats {
    contributions: number;
    commits: number;
    longestStreak: number;
    languages: { name: string; percent: number }[];
}

const STATS_URL = 'https://raw.githubusercontent.com/N-VenZ13/N-VenZ13/output/stats.svg';

/** Shown first, and kept when GitHub cannot be reached. Taken on 2026-12-23. */
export const snapshotStats: GithubStats = {
    contributions: 281,
    commits: 253,
    longestStreak: 7,
    languages: [
        { name: 'PHP', percent: 33.1 },
        { name: 'Blade', percent: 28.1 },
        { name: 'Kotlin', percent: 8.7 },
        { name: 'C++', percent: 7.5 },
    ],
};

/** The picture describes itself in its title: "281 contributions in the last year, 253 commits, ..." */
export function parseStats(svg: string): GithubStats | null {
    const title = /<title>([^<]*)<\/title>/.exec(svg)?.[1] ?? '';
    const find = (pattern: RegExp) => Number(pattern.exec(title)?.[1] ?? NaN);
    const stats: GithubStats = {
        contributions: find(/(\d+) contributions/),
        commits: find(/(\d+) commits/),
        longestStreak: find(/longest (\d+)/),
        languages: [...(title.split('Top languages:')[1] ?? '').matchAll(/([^,%]+?) ([\d.]+)%/g)].map((m) => ({
            name: m[1].trim(),
            percent: Number(m[2]),
        })),
    };
    const complete = [stats.contributions, stats.commits, stats.longestStreak].every(Number.isFinite) && stats.languages.length > 0;
    return complete ? stats : null;
}

export async function loadStats(): Promise<GithubStats> {
    try {
        const response = await fetch(STATS_URL);
        return (response.ok && parseStats(await response.text())) || snapshotStats;
    } catch {
        return snapshotStats;
    }
}

/** Same rule as the GitHub profile: level n starts at 5 × n² contributions. */
export function levelFor(contributions: number) {
    const level = Math.max(1, Math.floor(Math.sqrt(contributions / 5)));
    const start = 5 * level ** 2;
    const next = 5 * (level + 1) ** 2;
    return { level, next, progress: Math.min(1, Math.max(0, (contributions - start) / (next - start))) };
}
