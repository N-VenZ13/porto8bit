import { useEffect, useRef, useState } from 'react';
import { announceArcade } from '../../explorer/arcadeEvent';
import { PIXEL_FONT } from './screen';
import { bindKeyboard } from './keyboard';
import type { KeyHandler } from './keyboard';
import type { ArcadeGame, GameCallbacks, GameState, GameSummary } from './types';

/**
 * Runs a canvas game inside React: creates it, wires the keyboard, and pauses it when the
 * tab is hidden or the screen scrolls away. `create` and `handleKey` must be stable.
 */
export function useArcadeGame<G extends ArcadeGame, Hud, Summary extends GameSummary>(
    create: (canvas: HTMLCanvasElement, callbacks: GameCallbacks<Hud, Summary>) => G,
    handleKey: KeyHandler<G>,
    initialHud: () => Hud,
) {
    const containerRef = useRef<HTMLDivElement>(null);
    const screenRef = useRef<HTMLDivElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const gameRef = useRef<G | null>(null);

    const [state, setState] = useState<GameState>('title');
    const [summary, setSummary] = useState<Summary | null>(null);
    const [hud, setHud] = useState<Hud>(initialHud);
    const [touch] = useState(() => window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 768);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const game = create(canvas, {
            onHud: setHud,
            onStateChange: (next, result) => {
                setState(next);
                setSummary(result);
                announceArcade(next === 'playing');
            },
        });
        gameRef.current = game;
        // Canvas text needs the pixel font loaded before it draws correctly.
        document.fonts?.load(`8px ${PIXEL_FONT}`).then(() => game.redraw()).catch(() => undefined);

        const unbindKeys = bindKeyboard(() => gameRef.current, handleKey);
        const onVisibility = () => document.hidden && game.pause();
        const onBlur = () => game.pause();
        document.addEventListener('visibilitychange', onVisibility);
        window.addEventListener('blur', onBlur);

        return () => {
            unbindKeys();
            announceArcade(false);
            document.removeEventListener('visibilitychange', onVisibility);
            window.removeEventListener('blur', onBlur);
            game.destroy();
            gameRef.current = null;
        };
    }, [create, handleKey]);

    // Pause when the game screen scrolls (mostly) out of view.
    useEffect(() => {
        const el = screenRef.current;
        if (!el || !('IntersectionObserver' in window)) return;
        const io = new IntersectionObserver(
            ([entry]) => {
                if (entry.intersectionRatio < 0.4) gameRef.current?.pause();
            },
            { threshold: [0, 0.4] },
        );
        io.observe(el);
        return () => io.disconnect();
    }, []);

    const start = () => {
        containerRef.current?.scrollIntoView({ block: 'center', behavior: 'smooth' });
        gameRef.current?.start();
    };
    const resume = () => gameRef.current?.resume();

    return { containerRef, screenRef, canvasRef, gameRef, state, summary, hud, touch, start, resume };
}
