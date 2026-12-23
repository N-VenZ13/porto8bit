/**
 * Pixel-art sprites defined as character grids. Each character maps to a color in the
 * palette; '.' is transparent. Sprites are rendered once into offscreen canvases and cached.
 */

import { LEVEL_COLORS } from '../shared/levels';
import type { EnemyKind } from './types';

type Palette = Record<string, string>;

interface SpriteDef {
    frames: string[][];
    palette: Palette;
    /** Integer scale applied when rasterizing (keeps pixels square). */
    scale?: number;
}

export type SpriteName = 'player' | EnemyKind;

const GREEN: Palette = { g: '#00ff00', d: '#0b8f0b', w: '#ffffff' };
const RED: Palette = { r: '#ff4d4d', o: '#ff9f1c', w: '#ffffff', k: '#1a0000', y: '#ffd60a' };
const PURPLE: Palette = { p: '#b15cff', l: '#e0b3ff', w: '#ffffff', k: '#1a0026' };
const YELLOW: Palette = { y: '#ffd60a', k: '#2b2400' };

/** "404" built from 3x5 digits inside a 1px frame. */
function build404(): string[] {
    const four = ['y.y', 'y.y', 'yyy', '..y', '..y'];
    const zero = ['yyy', 'y.y', 'y.y', 'y.y', 'yyy'];
    const digits = [four, zero, four];
    const inner = Array.from({ length: 5 }, (_, row) =>
        'yk' + digits.map((d) => d[row].replace(/\./g, 'k')).join('k') + 'ky',
    );
    const edge = 'y'.repeat(inner[0].length);
    return [edge, ...inner, edge];
}

const dayPalette = (level: number): Palette => ({ g: LEVEL_COLORS[level], w: '#ffffff' });

const SPRITES: Record<SpriteName, SpriteDef> = {
    day1: {
        palette: { g: '#2f9a50', w: '#ffffff' },
        frames: [
            ['....ggg....', '..ggggggg..', '.ggwgggwgg.', '.ggggggggg.', '...g...g...', '..g.....g..', '.g.......g.'],
            ['....ggg....', '..ggggggg..', '.ggwgggwgg.', '.ggggggggg.', '...g...g...', '...g...g...', '..g.....g..'],
        ],
    },
    day2: {
        palette: dayPalette(2),
        frames: [
            ['.g.......g.', '..ggggggg..', '.ggwgggwgg.', 'ggggggggggg', 'g.ggggggg.g', 'g.g.....g.g', '...gg.gg...'],
            ['.g.......g.', 'g.ggggggg.g', 'gggwgggwggg', 'ggggggggggg', '..ggggggg..', '..g.....g..', '.g.......g.'],
        ],
    },
    day3: {
        palette: dayPalette(3),
        frames: [
            ['g...ggg...g', '.g.ggggg.g.', '..ggggggg..', '.ggwgggwgg.', 'ggggggggggg', '.gg.ggg.gg.', 'gg.......gg'],
            ['....ggg....', 'gg.ggggg.gg', '..ggggggg..', '.ggwgggwgg.', 'ggggggggggg', '.gg.ggg.gg.', '..gg...gg..'],
        ],
    },
    day4: {
        palette: dayPalette(4),
        frames: [
            ['g.g.g.g.g.g', '.ggggggggg.', 'ggwwgggwwgg', 'ggwwgggwwgg', 'ggggggggggg', '.g.ggggg.g.', 'g...g.g...g'],
            ['.g.g.g.g.g.', '.ggggggggg.', 'ggwwgggwwgg', 'ggwwgggwwgg', 'ggggggggggg', '.g.ggggg.g.', '.g.g...g.g.'],
        ],
    },
    player: {
        palette: GREEN,
        frames: [
            [
                '.....g.....',
                '....ggg....',
                '....gwg....',
                '.ggggggggg.',
                'ggdgggggdgg',
                'ggggggggggg',
                'g.g.....g.g',
                'g.........g',
            ],
        ],
    },
    bug: {
        palette: RED,
        frames: [
            [
                '..r.....r..',
                '...r...r...',
                '..rrrrrrr..',
                '.rrwrrrwrr.',
                'rrrrrrrrrrr',
                'r.rrrrrrr.r',
                'r.r.....r.r',
                '...rr.rr...',
            ],
            [
                '..r.....r..',
                'r..r...r..r',
                'r.rrrrrrr.r',
                'rrrwrrrwrrr',
                'rrrrrrrrrrr',
                '.rrrrrrrrr.',
                '..r.....r..',
                '.r.......r.',
            ],
        ],
    },
    '404': {
        palette: YELLOW,
        frames: [build404()],
    },
    leak: {
        palette: PURPLE,
        frames: [
            [
                '....ppp....',
                '..ppppppp..',
                '.pplpppppp.',
                'pplpwppwppp',
                'ppppppppppp',
                'ppppkkkpppp',
                '.ppppppppp.',
                '..ppp.ppp..',
                '..p.....p..',
                '..p........',
            ],
            [
                '....ppp....',
                '..ppppppp..',
                '.pplpppppp.',
                'pplpwppwppp',
                'ppppppppppp',
                'ppppkkkpppp',
                '.ppppppppp.',
                '..ppp.ppp..',
                '......p..p.',
                '......p....',
            ],
        ],
    },
    boss: {
        palette: RED,
        scale: 2,
        frames: [
            [
                '...r................r...',
                '....r..............r....',
                '.....rrrrrrrrrrrrrr.....',
                '....rrrrrrrrrrrrrrrr....',
                '...rrrwwrrrrrrrrwwrrr...',
                '..rrrrwkrrrrrrrrwkrrrr..',
                '.rrrrrrrrrrrrrrrrrrrrrr.',
                'rrrooorrrrrrrrrrrrooorrr',
                'rrrrrrrryyyyyyyyrrrrrrrr',
                'r.rrrrrrrrrrrrrrrrrrrr.r',
                'r..rrr.rrrrrrrrrr.rrr..r',
                'r...r..r........r..r...r',
                '...r..r..........r..r...',
                '..r..r............r..r..',
            ],
            [
                '..r..................r..',
                '...r................r...',
                '.....rrrrrrrrrrrrrr.....',
                '....rrrrrrrrrrrrrrrr....',
                '...rrrwwrrrrrrrrwwrrr...',
                '..rrrrkwrrrrrrrrkwrrrr..',
                '.rrrrrrrrrrrrrrrrrrrrrr.',
                'rrrooorrrrrrrrrrrrooorrr',
                'rrrrrrrryyyyyyyyrrrrrrrr',
                '.rrrrrrrrrrrrrrrrrrrrrr.',
                'r.rrrr.rrrrrrrrrr.rrrr.r',
                '.r..r...r......r...r..r.',
                'r...r...r......r...r...r',
                '...r....r......r....r...',
            ],
        ],
    },
};

const cache = new Map<string, HTMLCanvasElement>();

function rasterize(rows: string[], palette: Palette, scale: number, flash: boolean): HTMLCanvasElement {
    const w = Math.max(...rows.map((r) => r.length));
    const canvas = document.createElement('canvas');
    canvas.width = w * scale;
    canvas.height = rows.length * scale;
    const ctx = canvas.getContext('2d');
    if (!ctx) return canvas;
    rows.forEach((row, y) => {
        [...row].forEach((ch, x) => {
            const color = palette[ch];
            if (!color) return;
            ctx.fillStyle = flash ? '#ffffff' : color;
            ctx.fillRect(x * scale, y * scale, scale, scale);
        });
    });
    return canvas;
}

/** Returns a cached canvas for the sprite frame; `flash` renders it solid white. */
export function getSprite(name: SpriteName, frame = 0, flash = false): HTMLCanvasElement {
    const def = SPRITES[name];
    const index = frame % def.frames.length;
    const key = `${name}:${index}:${flash ? 1 : 0}`;
    let sprite = cache.get(key);
    if (!sprite) {
        sprite = rasterize(def.frames[index], def.palette, def.scale ?? 1, flash);
        cache.set(key, sprite);
    }
    return sprite;
}

/** Size in game pixels, used for hitboxes. */
export function spriteSize(name: SpriteName): { w: number; h: number } {
    const def = SPRITES[name];
    const rows = def.frames[0];
    const scale = def.scale ?? 1;
    return { w: Math.max(...rows.map((r) => r.length)) * scale, h: rows.length * scale };
}
