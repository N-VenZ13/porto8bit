import type { CommitWorldGame } from './engine';

const LEFT = new Set(['ArrowLeft', 'KeyA']);
const RIGHT = new Set(['ArrowRight', 'KeyD']);
const JUMP = new Set(['Space', 'ArrowUp', 'KeyW']);

export function handleKey(game: CommitWorldGame, code: string, down: boolean): boolean {
    if (LEFT.has(code)) game.input.left = down;
    else if (RIGHT.has(code)) game.input.right = down;
    else if (JUMP.has(code)) game.setJump(down);
    else return false;
    return true;
}
