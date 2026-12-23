import type { ArcadeGame } from './types';

/** Keys that would otherwise scroll the page while playing. */
const SCROLL_KEYS = new Set(['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End']);

/** Handles one key for a running game. Returns false when the game has no use for it. */
export type KeyHandler<G> = (game: G, code: string, down: boolean) => boolean;

/**
 * Keyboard controls. Keys are only captured (and page scrolling blocked) while a game is
 * actually running, so the rest of the portfolio stays fully keyboard-navigable.
 */
export function bindKeyboard<G extends ArcadeGame>(getGame: () => G | null, handleKey: KeyHandler<G>): () => void {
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

        if (down && (e.code === 'KeyP' || e.code === 'Escape')) game.pause();
        else if (!handleKey(game, e.code, down) && !SCROLL_KEYS.has(e.code)) return;

        e.preventDefault();
    };

    window.addEventListener('keydown', onKey);
    window.addEventListener('keyup', onKey);
    return () => {
        window.removeEventListener('keydown', onKey);
        window.removeEventListener('keyup', onKey);
    };
}
