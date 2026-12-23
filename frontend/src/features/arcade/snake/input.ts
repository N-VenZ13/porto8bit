import { DOWN, LEFT, RIGHT, UP } from './engine';
import type { CommitSnakeGame, Direction } from './engine';

const DIRECTIONS: Record<string, Direction> = {
    ArrowUp: UP,
    KeyW: UP,
    ArrowDown: DOWN,
    KeyS: DOWN,
    ArrowLeft: LEFT,
    KeyA: LEFT,
    ArrowRight: RIGHT,
    KeyD: RIGHT,
};

export function handleKey(game: CommitSnakeGame, code: string, down: boolean): boolean {
    const direction = DIRECTIONS[code];
    if (direction && down) game.turn(direction);
    // Space would scroll the page mid-game.
    return direction !== undefined || code === 'Space';
}
