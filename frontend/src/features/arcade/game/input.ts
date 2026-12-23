import type { BugHunterGame } from './engine';

const MOVE_LEFT = new Set(['ArrowLeft', 'KeyA']);
const MOVE_RIGHT = new Set(['ArrowRight', 'KeyD']);

export function handleKey(game: BugHunterGame, code: string, down: boolean): boolean {
    if (MOVE_LEFT.has(code)) game.input.left = down;
    else if (MOVE_RIGHT.has(code)) game.input.right = down;
    else if (code === 'Space') game.input.fire = down;
    else return false;
    return true;
}
