import type { BugHunterGame } from './engine';

const MOVE_LEFT = new Set(['ArrowLeft', 'KeyA']);
const MOVE_RIGHT = new Set(['ArrowRight', 'KeyD']);
const FIRE = new Set(['Space']);
/** Keys that would otherwise scroll the page while playing. */
const SCROLL_KEYS = new Set(['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End']);

/**
 * Keyboard controls. Keys are only captured (and page scrolling blocked) while a game is
 * actually running, so the rest of the portfolio stays fully keyboard-navigable.
 */
export function bindKeyboard(getGame: () => BugHunterGame | null): () => void {
    const onKey = (e: KeyboardEvent) => {
        const game = getGame();
        if (!game) return;
        const down = e.type === 'keydown';
        const state = game.getState();

        if (state === 'paused' && down && e.code === 'KeyP') {
            e.preventDefault();
            game.resume();
            return;
        }
        if (state !== 'playing') return;

        if (MOVE_LEFT.has(e.code)) game.input.left = down;
        else if (MOVE_RIGHT.has(e.code)) game.input.right = down;
        else if (FIRE.has(e.code)) game.input.fire = down;
        else if (down && (e.code === 'KeyP' || e.code === 'Escape')) game.pause();
        else if (!SCROLL_KEYS.has(e.code)) return;

        e.preventDefault();
    };

    window.addEventListener('keydown', onKey);
    window.addEventListener('keyup', onKey);
    return () => {
        window.removeEventListener('keydown', onKey);
        window.removeEventListener('keyup', onKey);
    };
}
