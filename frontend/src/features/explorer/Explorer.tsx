import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { HoldButton } from '../../components/ui/HoldButton';
import { onArcadeChange } from './arcadeEvent';
import { ExplorerGame } from './engine';

const LEFT = new Set(['ArrowLeft', 'KeyA']);
const RIGHT = new Set(['ArrowRight', 'KeyD']);
const JUMP = new Set(['Space', 'ArrowUp', 'KeyW']);
const DROP = new Set(['ArrowDown', 'KeyS']);

const padButton = 'border-gray-500 text-white bg-gray-900/90 px-5';

/** Explore mode: a small character that runs and jumps across the live page. */
export default function Explorer({ onExit }: { onExit: () => void }) {
    const layerRef = useRef<HTMLDivElement>(null);
    const gameRef = useRef<ExplorerGame | null>(null);
    const [prompt, setPrompt] = useState<string | null>(null);
    const [suspended, setSuspended] = useState(false);
    const [touch] = useState(() => window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 768);

    useEffect(() => {
        const main = document.getElementById('main');
        const layer = layerRef.current;
        if (!main || !layer) return;

        // Room below the page so the floor stays clear of the touch buttons.
        const previousPadding = document.body.style.paddingBottom;
        if (touch) document.body.style.paddingBottom = '136px';

        const game = new ExplorerGame({ main, layer, touch, onPrompt: setPrompt });
        gameRef.current = game;
        // Otherwise Space would press the START GAME button again.
        if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
        game.start();

        const onKey = (e: KeyboardEvent) => {
            // Bug Hunter owns the keyboard while it runs. Both checks are needed because either
            // listener may have been registered first.
            if (game.isSuspended() || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
            const down = e.type === 'keydown';
            if (e.target instanceof HTMLElement && e.target.matches('input, textarea, select')) {
                if (down && e.code === 'Escape') e.target.blur();
                return;
            }
            const first = down && !e.repeat;
            if (first && e.code === 'Escape') {
                onExit();
                return;
            }
            if (LEFT.has(e.code)) game.input.left = down;
            else if (RIGHT.has(e.code)) game.input.right = down;
            else if (JUMP.has(e.code)) {
                if (first) game.jump();
                else if (!down) game.releaseJump();
            } else if (DROP.has(e.code)) {
                if (first) game.drop();
            } else if (e.code === 'KeyE') {
                if (first) game.interact();
            } else return;
            e.preventDefault();
        };
        const onBlur = () => game.clearInput();
        const onLook = (e: Event) => {
            // A finger sliding on the game buttons is not a scroll.
            if (e.target instanceof Element && e.target.closest('[data-explore-controls]')) return;
            game.lookAround();
        };
        const visit = (hash: string) => {
            const section = hash.length > 1 && document.getElementById(decodeURIComponent(hash.slice(1)));
            if (section) game.visit(section);
        };
        const onClick = (e: MouseEvent) => {
            const link = e.target instanceof Element && e.target.closest('a[href^="#"]');
            if (link) visit(link.getAttribute('href') ?? '');
        };
        const onHash = () => visit(window.location.hash);

        window.addEventListener('keydown', onKey);
        window.addEventListener('keyup', onKey);
        window.addEventListener('blur', onBlur);
        window.addEventListener('wheel', onLook, { passive: true });
        window.addEventListener('touchmove', onLook, { passive: true });
        window.addEventListener('hashchange', onHash);
        document.addEventListener('click', onClick);
        const offArcade = onArcadeChange((playing) => {
            game.setSuspended(playing);
            setSuspended(playing);
        });

        return () => {
            window.removeEventListener('keydown', onKey);
            window.removeEventListener('keyup', onKey);
            window.removeEventListener('blur', onBlur);
            window.removeEventListener('wheel', onLook);
            window.removeEventListener('touchmove', onLook);
            window.removeEventListener('hashchange', onHash);
            document.removeEventListener('click', onClick);
            offArcade();
            game.destroy();
            gameRef.current = null;
            document.body.style.paddingBottom = previousPadding;
        };
    }, [onExit, touch]);

    const hold = (side: 'left' | 'right') => (pressed: boolean) => {
        const game = gameRef.current;
        if (game) game.input[side] = pressed;
    };

    // The layer sits inside the page (below the fixed header and footer); the controls sit on top.
    const page = document.getElementById('main')?.closest('.scanlines') ?? document.body;

    return (
        <>
            {createPortal(<div ref={layerRef} className="explorer-layer" aria-hidden="true" />, page)}
            {createPortal(
                <>
                    <p className="sr-only" role="status">
                        Explore mode on. Press Escape to leave.
                    </p>

                    {!suspended && (
                        <div className="fixed top-24 right-4 z-[46] flex items-center gap-3">
                            {!touch && (
                                <p className="font-vt323 text-lg text-gray-300 bg-black/80 border border-dark-emerald px-3 py-1">
                                    ← → move · SPACE jump ×2 · ↓ drop · E use
                                </p>
                            )}
                            <button
                                type="button"
                                onClick={onExit}
                                className="font-pixel text-[10px] text-white bg-black/90 border-2 border-gray-500 px-3 py-3 hover:border-neon-green hover:text-neon-green"
                            >
                                {touch ? '✕ EXIT' : '[ESC] EXIT'}
                            </button>
                        </div>
                    )}

                    {touch && !suspended && (
                        <div data-explore-controls className="fixed bottom-14 inset-x-0 z-[46] px-3 flex items-end justify-between pointer-events-none">
                            <div className="flex gap-2 pointer-events-auto">
                                <HoldButton label="◀" ariaLabel="Move left" onHold={hold('left')} className={padButton} />
                                <HoldButton label="▶" ariaLabel="Move right" onHold={hold('right')} className={padButton} />
                            </div>
                            <div className="flex gap-2 pointer-events-auto">
                                <HoldButton label="▼" ariaLabel="Drop down" onHold={(on) => on && gameRef.current?.drop()} className={padButton} />
                                {/* A real click (not pointerdown) so opening a link counts as a user action. */}
                                <button
                                    type="button"
                                    aria-label={prompt ?? 'Use'}
                                    disabled={!prompt}
                                    onClick={() => gameRef.current?.interact()}
                                    className={`touch-manipulation select-none font-pixel text-sm py-5 px-5 border-2 pixel-corners ${prompt ? 'border-yellow-400 bg-yellow-400 text-black' : 'border-gray-700 bg-gray-900/90 text-gray-600'}`}
                                >
                                    E
                                </button>
                                <HoldButton
                                    label="▲"
                                    ariaLabel="Jump"
                                    onHold={(on) => (on ? gameRef.current?.jump() : gameRef.current?.releaseJump())}
                                    className="border-neon-green text-black bg-neon-green px-6"
                                />
                            </div>
                        </div>
                    )}
                </>,
                document.body,
            )}
        </>
    );
}
