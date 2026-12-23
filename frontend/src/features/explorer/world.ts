/**
 * Turns the real page into a level: every heading line, card, badge and button becomes a
 * one-way platform. All coordinates are in document pixels.
 */

export interface Platform {
    left: number;
    right: number;
    y: number;
    /** Floating block added by the game because the page itself has nothing to climb on. */
    step?: boolean;
}

export interface Target {
    el: HTMLElement;
    left: number;
    right: number;
    top: number;
    bottom: number;
    label: string;
    /** Large region (project card, arcade screen) that triggers the main action inside it. */
    area: boolean;
}

export interface World {
    left: number;
    right: number;
    bottom: number;
    platforms: Platform[];
    targets: Target[];
}

/** Tallest climb and widest sideways gap we rely on a visitor making (double jump reaches ~250px). */
const MAX_RISE = 180;
const MAX_SIDE = 90;
const STEP_RISE = 125;
const STEP_WIDTH = 72;
const STEP_SHIFT = 80;
const MAX_STEPS = 80;
const PARAGRAPH_LINES = 4;

const HEADING_SELECTOR = 'h1, h2, h3, h4';
const BOX_SELECTOR = '[data-platform], a[href], button, input, textarea';
const TARGET_SELECTOR = 'a[href], button:not(:disabled), input, textarea';
const AREA_SELECTOR = '[data-explore-area]';

const isVisible = (r: DOMRect) => r.width >= 24 && r.height >= 8;

/** One platform per rendered line of text, as wide as the text itself. */
function textLines(el: Element): DOMRect[] {
    const range = document.createRange();
    range.selectNodeContents(el);
    const lines: DOMRect[] = [];
    for (const r of range.getClientRects()) {
        if (!isVisible(r)) continue;
        const i = lines.findIndex((l) => Math.abs(l.top - r.top) < 6);
        if (i < 0) {
            lines.push(r);
            continue;
        }
        const left = Math.min(lines[i].left, r.left);
        lines[i] = new DOMRect(left, lines[i].top, Math.max(lines[i].right, r.right) - left, lines[i].height);
    }
    return lines;
}

function labelFor(el: HTMLElement): string {
    if (el.dataset.exploreLabel) return el.dataset.exploreLabel;
    const field = el as HTMLInputElement;
    const text = el.getAttribute('aria-label') ?? field.labels?.[0]?.textContent ?? el.textContent ?? '';
    return text.replace(/\s+/g, ' ').trim();
}

const sideGap = (a: Platform, b: Platform) => Math.max(0, b.left - a.right, a.left - b.right);

const canClimb = (from: Platform, to: Platform) => {
    const rise = from.y - to.y;
    return rise > 8 && rise <= MAX_RISE && sideGap(from, to) <= MAX_SIDE;
};

/** Platforms side by side at the same height (a row of badges) that one can simply hop along. */
function rowOf(start: Platform, all: Platform[]): Platform[] {
    const row = [start];
    for (const member of row) {
        for (const p of all) {
            if (!row.includes(p) && Math.abs(p.y - member.y) <= 8 && sideGap(p, member) <= MAX_SIDE) row.push(p);
        }
    }
    return row;
}

interface Box {
    left: number;
    right: number;
    top: number;
    bottom: number;
}

/**
 * Makes sure every platform has something reachable above it, adding floating steps where
 * the layout leaves a gap that is too tall or too wide to jump. Steps go around the
 * `keepClear` boxes when there is room beside them.
 */
export function addSteps(platforms: Platform[], left: number, right: number, keepClear: Box[] = []): Platform[] {
    const all = [...platforms].sort((a, b) => b.y - a.y);
    let added = 0;
    for (let i = 0; i < all.length && added < MAX_STEPS; i++) {
        const from = all[i];
        const above = all.filter((p) => from.y - p.y > 8);
        if (above.length === 0) continue;
        if (rowOf(from, all).some((member) => above.some((p) => canClimb(member, p)))) continue;

        const cost = (p: Platform) => from.y - p.y + sideGap(from, p) * 0.5;
        const goal = above.reduce((best, p) => (cost(p) < cost(best) ? p : best));
        const rise = from.y - goal.y;
        const stepRise = Math.max(40, rise / Math.ceil(rise / STEP_RISE + 0.01));

        // Head towards the goal; zigzag when it is straight above.
        const goalX = Math.min(Math.max((from.left + from.right) / 2, goal.left), goal.right);
        const startX = Math.min(Math.max(goalX, from.left), from.right);
        const direction = Math.abs(goalX - startX) > 20 ? Math.sign(goalX - startX) : added % 2 ? 1 : -1;
        const half = STEP_WIDTH / 2;
        const y = from.y - stepRise;
        let x = Math.min(Math.max(startX + direction * STEP_SHIFT, left + half), right - half);
        // Already step aside just below a box, otherwise the next step has no way around it.
        const box = keepClear.find((b) => y > b.top + 4 && y < b.bottom + STEP_RISE && x + half > b.left && x - half < b.right);
        if (box) {
            const beside = [box.left - half - 12, box.right + half + 12]
                .filter((c) => c - half >= left && c + half <= right)
                .filter((c) => sideGap(from, { left: c - half, right: c + half, y }) <= MAX_SIDE)
                .sort((a, b) => Math.abs(a - x) - Math.abs(b - x));
            x = beside[0] ?? x;
        }

        const step: Platform = { left: x - half, right: x + half, y, step: true };
        const at = all.findIndex((p, j) => j > i && p.y < step.y);
        all.splice(at < 0 ? all.length : at, 0, step);
        added++;
    }
    return all;
}

export function measureWorld(main: HTMLElement, groundOffset: number): World {
    const sx = window.scrollX;
    const sy = window.scrollY;
    const bounds = main.getBoundingClientRect();
    const left = bounds.left + sx;
    const right = bounds.right + sx;
    const bottom = bounds.bottom + sy - groundOffset;

    const platforms: Platform[] = [{ left, right, y: bottom }];
    const addPlatform = (r: DOMRect) => {
        const platform = { left: Math.max(left, r.left + sx), right: Math.min(right, r.right + sx), y: r.top + sy };
        if (platform.right - platform.left >= 24 && platform.y < bottom - 8) platforms.push(platform);
    };

    // Things drawn on top of the arcade screen come and go, so they are not solid ground.
    const insideArea = (el: Element) => el.parentElement?.closest('[data-explore-area="screen"]') != null;

    main.querySelectorAll(HEADING_SELECTOR).forEach((el) => textLines(el).forEach(addPlatform));
    // In paragraphs only every few lines are solid, so one jump clears a chunk of text.
    main.querySelectorAll('p:not([data-no-platform])').forEach((el) => {
        if (insideArea(el)) return;
        textLines(el)
            .filter((_, line) => line % PARAGRAPH_LINES === 0)
            .forEach(addPlatform);
    });
    main.querySelectorAll(BOX_SELECTOR).forEach((el) => {
        const r = el.getBoundingClientRect();
        if (isVisible(r) && !insideArea(el)) addPlatform(r);
    });

    const targets: Target[] = [];
    const addTarget = (el: HTMLElement, area: boolean) => {
        const r = el.getBoundingClientRect();
        if (!isVisible(r)) return;
        targets.push({
            el,
            area,
            label: labelFor(el),
            left: r.left + sx,
            right: r.right + sx,
            top: r.top + sy,
            bottom: r.bottom + sy,
        });
    };
    main.querySelectorAll<HTMLElement>(TARGET_SELECTOR).forEach((el) => !insideArea(el) && addTarget(el, false));
    main.querySelectorAll<HTMLElement>(AREA_SELECTOR).forEach((el) => addTarget(el, true));

    const screens = targets.filter((t) => t.el.dataset.exploreArea === 'screen');
    return { left, right, bottom, platforms: addSteps(platforms, left, right, screens), targets };
}
