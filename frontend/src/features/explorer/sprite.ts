/** The player character: 14x17 pixel grids assembled from a shared head/torso plus leg poses. */

const COLORS: Record<string, string> = {
    k: '#241c20', // hair
    h: '#5a4448', // hair shine
    s: '#f2c49b', // skin
    e: '#101018', // eyes
    g: '#3a4f8c', // uniform shirt
    d: '#263463', // uniform shade
    c: '#a3adc9', // collar
    p: '#b9d3f0', // name tag and badge
    w: '#ffffff', // shoes
    b: '#2b2f3d', // trousers
};
const OUTLINE = '#eafff0';

const HEAD = [
    '....kkkkkk....',
    '...kkhkkhkkk..',
    '..kkkkkkhkkk..',
    '..kkhkkkkkkk..',
    '..kkkskskksk..',
    '..kksssesses..',
    '..ksssssssss..',
    '....sssssss...',
];
const HEAD_BLINK = HEAD.map((row, i) => (i === 5 ? '..kkssssssss..' : row));
const TORSO = [
    '...dgcscgd....',
    '..ggggcgggg...',
    '..gppgggpgg...',
    '..gdggggggd...',
    '..sdggggggs...',
];
const TORSO_ARMS_UP = [
    '.s.dgcscgd.s..',
    '.gggggcggggg..',
    '...ppgggpg....',
    '...dggggggd...',
    '...dggggggd...',
];
const TORSO_ATTACK = [
    '...dgcscgd....',
    '..ggggcggggggs',
    '..gppgggpgg...',
    '..gdgggggg....',
    '..sdgggggg....',
];
const TORSO_GUARD = [
    '...dgcscgd....',
    '..ggggcggggg..',
    '..gppgggpggs..',
    '...dggggggds..',
    '...dgggggg....',
];
const LEGS_STAND = ['...bbbbbbb....', '...bbb.bbb....', '...bbb.bbb....', '...www.www....'];
const LEGS_STRIDE = ['...bbbbbbb....', '..bbbb.bbbb...', '..bb.....bbb..', '..ww.....www..'];
const LEGS_PASS = ['...bbbbbbb....', '....bbbbb.....', '....bbbb......', '....wwww......'];
const LEGS_JUMP = ['...bbbbbbb....', '..bbbb.bbbb...', '..ww...bbb....', '........www...'];

const FRAMES = {
    idle: [...HEAD, ...TORSO, ...LEGS_STAND],
    blink: [...HEAD_BLINK, ...TORSO, ...LEGS_STAND],
    run1: [...HEAD, ...TORSO, ...LEGS_STRIDE],
    run2: [...HEAD, ...TORSO, ...LEGS_PASS],
    jump: [...HEAD, ...TORSO, ...LEGS_JUMP],
    attack: [...HEAD, ...TORSO_ATTACK, ...LEGS_STRIDE],
    guard: [...HEAD, ...TORSO_GUARD, ...LEGS_STAND],
    fall: [...HEAD, ...TORSO_ARMS_UP, ...LEGS_JUMP],
};

export type FrameName = keyof typeof FRAMES;

const GRID_W = 14;
const GRID_H = 17;
/** Canvas size includes a 1px outline so the character reads on any background. */
export const SPRITE_W = GRID_W + 2;
export const SPRITE_H = GRID_H + 2;

export function drawFrame(ctx: CanvasRenderingContext2D, name: FrameName, facing: 1 | -1): void {
    const grid = FRAMES[name];
    const px = (x: number) => (facing === 1 ? x + 1 : SPRITE_W - 2 - x);

    ctx.clearRect(0, 0, SPRITE_W, SPRITE_H);
    const paint = (dx: number, dy: number, outline: boolean) => {
        for (let y = 0; y < GRID_H; y++) {
            for (let x = 0; x < GRID_W; x++) {
                const color = COLORS[grid[y][x]];
                if (!color) continue;
                ctx.fillStyle = outline ? OUTLINE : color;
                ctx.fillRect(px(x) + dx, y + 1 + dy, 1, 1);
            }
        }
    };
    paint(1, 0, true);
    paint(-1, 0, true);
    paint(0, 1, true);
    paint(0, -1, true);
    paint(0, 0, false);
}
