import type { Fighter } from './battle';
import type { Platform, World } from './world';

/** Coins hidden in every section of the page. Collecting all of a section clears its quest. */

export const QUEST_KEY = 'venz13:explore-quest:coins';
export const COINS_PER_SECTION = 5;

const SECTIONS = [
    { id: 'top', label: 'START' },
    { id: 'profile', label: 'PROFILE' },
    { id: 'quests', label: 'QUESTS' },
    { id: 'skills', label: 'SKILLS' },
    { id: 'arcade', label: 'ARCADE' },
    { id: 'contact', label: 'CONTACT' },
];
export const TOTAL_COINS = SECTIONS.length * COINS_PER_SECTION;

const SLOT_SPACING = 110;
const MESSAGE_TIME = 2.2;
/** The last coin gets a moment of cheering before the panel covers the page. */
const PANEL_DELAY = 1.6;

export interface QuestStatus {
    collected: number;
    sections: { label: string; found: number }[];
    /** Section the character is in. */
    current: number;
    message: string | null;
    /** QUEST COMPLETE panel is waiting to be closed. */
    panel: boolean;
}

interface QuestOptions {
    fighter: Fighter;
    main: HTMLElement;
    layer: HTMLElement;
    scale: number;
    onStatus: (status: QuestStatus) => void;
    onCollect: (x: number, y: number) => void;
    onComplete: () => void;
}

interface Spot {
    x: number;
    /** Platform the coin floats above. */
    y: number;
}

interface Coin extends Spot {
    id: string;
    section: number;
    el: HTMLElement;
}

interface Area {
    top: number;
    bottom: number;
}

function loadCoins(): Set<string> {
    try {
        const saved: unknown = JSON.parse(localStorage.getItem(QUEST_KEY) ?? '[]');
        if (!Array.isArray(saved)) return new Set();
        const valid = new Set(SECTIONS.flatMap((s) => Array.from({ length: COINS_PER_SECTION }, (_, i) => `${s.id}:${i}`)));
        return new Set(saved.filter((id): id is string => typeof id === 'string' && valid.has(id)));
    } catch {
        return new Set();
    }
}

function saveCoins(coins: Set<string>): void {
    try {
        localStorage.setItem(QUEST_KEY, JSON.stringify([...coins]));
    } catch {
        // Storage blocked: the coins just come back next time.
    }
}

/** Places along the platforms where a coin fits. */
function slotsOn(platforms: Platform[]): Spot[] {
    return platforms.flatMap((p) => {
        const width = p.right - p.left;
        const count = Math.max(1, Math.floor(width / SLOT_SPACING));
        return Array.from({ length: count }, (_, i) => ({ x: p.left + (width * (i + 0.5)) / count, y: p.y }));
    });
}

/** Picks spots that are as far apart as possible. Same page, same coins. */
export function spreadSpots(slots: Spot[], count: number): Spot[] {
    if (slots.length === 0) return [];
    const distance = (a: Spot, b: Spot) => Math.hypot(a.x - b.x, a.y - b.y);
    const picked = [slots[Math.floor(slots.length / 2)]];
    while (picked.length < Math.min(count, slots.length)) {
        const gap = (s: Spot) => Math.min(...picked.map((p) => distance(s, p)));
        picked.push(slots.reduce((best, s) => (gap(s) > gap(best) ? s : best)));
    }
    // Tiny section: stack the rest within jumping height.
    for (let i = 0; picked.length < count; i++) picked.push({ x: picked[i].x, y: picked[i].y - 60 });
    return picked;
}

export class CoinQuest {
    private readonly options: QuestOptions;
    private readonly radius: number;
    private readonly lift: number;
    private collected = loadCoins();
    private coins: Coin[] = [];
    private areas: Area[] = [];
    private width = 0;
    private current = 0;
    private message: string | null = null;
    private messageTimer = 0;
    private panelTimer = 0;
    private panel = false;
    private dirty = true;

    constructor(options: QuestOptions) {
        this.options = options;
        this.radius = 4 * options.scale;
        this.lift = 10 * options.scale;
        this.announce();
    }

    get panelOpen(): boolean {
        return this.panel;
    }

    closePanel(): void {
        this.panel = false;
        this.dirty = true;
    }

    reset(world: World): void {
        this.collected.clear();
        saveCoins(this.collected);
        this.panel = false;
        this.panelTimer = 0;
        this.announce();
        this.layout(world);
    }

    /** Puts the coins on the freshly measured page, moving only those whose platform is gone. */
    layout(world: World): void {
        const resized = Math.abs(world.right - world.left - this.width) > 1;
        this.width = world.right - world.left;
        const before = this.areas;
        const coins: Coin[] = [];

        this.areas = SECTIONS.map(({ id }) => {
            const r = this.options.main.querySelector(`#${id}`)?.getBoundingClientRect();
            return r ? { top: r.top + window.scrollY, bottom: r.bottom + window.scrollY } : { top: 0, bottom: 0 };
        });

        SECTIONS.forEach(({ id }, section) => {
            const area = this.areas[section];
            const inside = world.platforms.filter((p) => !p.step && p.y >= area.top && p.y <= area.bottom && p.y < world.bottom);
            const old = this.coins.filter((c) => c.section === section);
            const moved = area.top - (before[section]?.top ?? 0);
            const kept = old.flatMap((c) => {
                const p = inside.find((q) => Math.abs(q.y - c.y - moved) < 12 && c.x > q.left && c.x < q.right);
                return p ? [{ ...c, y: p.y }] : [];
            });
            const missing = Array.from({ length: COINS_PER_SECTION }, (_, i) => `${id}:${i}`).filter((c) => !this.collected.has(c));
            if (!resized && kept.length === missing.length) {
                coins.push(...kept);
                return;
            }
            old.forEach((c) => c.el.remove());
            const spots = spreadSpots(slotsOn(inside), COINS_PER_SECTION);
            spots.forEach((spot, i) => {
                const coin = `${id}:${i}`;
                if (missing.includes(coin)) coins.push({ ...spot, id: coin, section, el: this.createCoin() });
            });
        });

        this.coins = coins;
        coins.forEach((c) => {
            c.el.style.transform = `translate(${Math.round(c.x - this.radius)}px, ${Math.round(c.y - this.lift - this.radius)}px)`;
        });
    }

    step(dt: number): void {
        const { x, y, halfWidth, height } = this.options.fighter;
        const reach = this.radius;
        const hit = this.coins.filter((c) => {
            const cy = c.y - this.lift;
            return Math.abs(c.x - x) < halfWidth + reach && cy > y - height - reach && cy < y + reach;
        });
        hit.forEach((c) => this.collect(c));

        const section = this.areas.findIndex((a) => y >= a.top && y <= a.bottom);
        if (section >= 0 && section !== this.current) {
            this.current = section;
            this.dirty = true;
        }
        if (this.message && (this.messageTimer -= dt) <= 0) {
            this.message = null;
            this.dirty = true;
        }
        if (this.panelTimer > 0 && (this.panelTimer -= dt) <= 0) {
            this.panel = true;
            this.dirty = true;
        }
        if (this.dirty) this.publish();
    }

    private collect(coin: Coin): void {
        coin.el.remove();
        this.coins = this.coins.filter((c) => c !== coin);
        this.collected.add(coin.id);
        saveCoins(this.collected);
        this.dirty = true;
        this.options.onCollect(coin.x, coin.y - this.lift);

        if (this.collected.size === TOTAL_COINS) {
            this.message = null;
            this.panelTimer = PANEL_DELAY;
            this.options.onComplete();
        } else if (this.found(coin.section) === COINS_PER_SECTION) this.say(`${SECTIONS[coin.section].label} CLEAR!`);
    }

    private found(section: number): number {
        const prefix = `${SECTIONS[section].id}:`;
        return [...this.collected].filter((id) => id.startsWith(prefix)).length;
    }

    private announce(): void {
        const left = TOTAL_COINS - this.collected.size;
        if (left === TOTAL_COINS) this.say(`FIND ${TOTAL_COINS} COINS!`);
        else if (left > 0) this.say(`${left} ${left === 1 ? 'COIN' : 'COINS'} LEFT`);
        this.dirty = true;
    }

    private say(text: string): void {
        this.message = text;
        this.messageTimer = MESSAGE_TIME;
        this.dirty = true;
    }

    private createCoin(): HTMLElement {
        const el = document.createElement('div');
        el.className = 'explorer-coin';
        el.style.width = `${this.radius * 2}px`;
        el.style.height = `${this.radius * 2}px`;
        this.options.layer.append(el);
        return el;
    }

    private publish(): void {
        this.dirty = false;
        this.options.onStatus({
            collected: this.collected.size,
            sections: SECTIONS.map(({ label }, i) => ({ label, found: this.found(i) })),
            current: this.current,
            message: this.message,
            panel: this.panel,
        });
    }
}
