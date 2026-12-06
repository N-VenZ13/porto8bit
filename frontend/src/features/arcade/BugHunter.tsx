import { useEffect, useRef, useState } from 'react';
import { BugHunterGame } from './game/engine';
import { bindKeyboard } from './game/input';
import { loadHighScore } from './game/storage';
import { HEIGHT, PIXEL_FONT, START_LIVES, WIDTH } from './game/constants';
import { WAVES } from './game/waves';
import type { GameState, GameSummary, HudState, InputState } from './game/types';

const pad = (n: number) => String(n).padStart(6, '0');

function PixelHeart({ filled }: { filled: boolean }) {
    return (
        <svg viewBox="0 0 7 6" className="w-4 h-4 md:w-5 md:h-5" shapeRendering="crispEdges" aria-hidden="true">
            <path
                d="M1 0h2v1h1V0h2v1h1v2H6v1H5v1H4v1H3V5H2V4H1V3H0V1h1z"
                fill={filled ? '#ff4d4d' : 'transparent'}
                stroke={filled ? 'none' : '#4b5563'}
                strokeWidth={filled ? 0 : 0.6}
            />
        </svg>
    );
}

interface HoldButtonProps {
    label: string;
    ariaLabel: string;
    onHold: (pressed: boolean) => void;
    className?: string;
}

/** Touch button that stays "pressed" while a finger is down on it. */
function HoldButton({ label, ariaLabel, onHold: set, className = '' }: HoldButtonProps) {
    return (
        <button
            type="button"
            aria-label={ariaLabel}
            onPointerDown={(e) => {
                e.preventDefault();
                try {
                    e.currentTarget.setPointerCapture(e.pointerId);
                } catch {
                    // Pointer already gone; the button still works without capture.
                }
                set(true);
            }}
            onPointerUp={() => set(false)}
            onPointerCancel={() => set(false)}
            onLostPointerCapture={() => set(false)}
            onContextMenu={(e) => e.preventDefault()}
            className={`touch-none select-none font-pixel text-sm py-5 border-2 pixel-corners active:translate-y-0.5 ${className}`}
        >
            {label}
        </button>
    );
}

export default function BugHunter() {
    const containerRef = useRef<HTMLDivElement>(null);
    const screenRef = useRef<HTMLDivElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const gameRef = useRef<BugHunterGame | null>(null);

    const [state, setState] = useState<GameState>('title');
    const [summary, setSummary] = useState<GameSummary | null>(null);
    const [hud, setHud] = useState<HudState>(() => ({ score: 0, hi: loadHighScore(), wave: 1, lives: START_LIVES }));
    const [touchControls] = useState(
        () => window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 768,
    );

    // Create the game once the canvas exists.
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const game = new BugHunterGame(canvas, {
            onHud: setHud,
            onStateChange: (next, result) => {
                setState(next);
                setSummary(result);
            },
        });
        gameRef.current = game;
        // Canvas text needs the pixel font loaded before it draws correctly.
        document.fonts?.load(`8px ${PIXEL_FONT}`).then(() => game.redraw()).catch(() => undefined);

        const unbindKeys = bindKeyboard(() => gameRef.current);
        const onVisibility = () => document.hidden && game.pause();
        const onBlur = () => game.pause();
        document.addEventListener('visibilitychange', onVisibility);
        window.addEventListener('blur', onBlur);

        return () => {
            unbindKeys();
            document.removeEventListener('visibilitychange', onVisibility);
            window.removeEventListener('blur', onBlur);
            game.destroy();
            gameRef.current = null;
        };
    }, []);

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

    const setControl = (control: keyof InputState) => (pressed: boolean) => {
        const game = gameRef.current;
        if (game) game.input[control] = pressed;
    };

    const start = () => {
        containerRef.current?.scrollIntoView({ block: 'center', behavior: 'smooth' });
        gameRef.current?.start();
    };

    const announcement =
        state === 'lost'
            ? `Build failed. Score ${summary?.score ?? 0}.`
            : state === 'won'
              ? `Build passed. Score ${summary?.score ?? 0}.`
              : state === 'paused'
                ? 'Game paused.'
                : '';

    return (
        <div ref={containerRef} className="max-w-2xl mx-auto">
            {/* HUD */}
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 mb-3 font-pixel text-[10px] md:text-xs">
                <div>
                    <span className="text-gray-400">SCORE </span>
                    <span className="text-white">{pad(hud.score)}</span>
                </div>
                <div>
                    <span className="text-gray-400">WAVE </span>
                    <span className="text-neon-green">
                        {hud.wave}/{WAVES.length}
                    </span>
                </div>
                <div>
                    <span className="text-gray-400">HI </span>
                    <span className="text-yellow-400">{pad(hud.hi)}</span>
                </div>
                <div className="flex gap-1" role="img" aria-label={`${hud.lives} of ${START_LIVES} lives left`}>
                    {Array.from({ length: START_LIVES }, (_, i) => (
                        <PixelHeart key={i} filled={i < hud.lives} />
                    ))}
                </div>
            </div>

            {/* Screen */}
            <div ref={screenRef} className="relative border-4 border-neon-green bg-black shadow-[0_0_24px_rgba(0,255,0,0.25)]">
                <canvas
                    ref={canvasRef}
                    width={WIDTH}
                    height={HEIGHT}
                    role="img"
                    aria-label="Bug Hunter game screen"
                    className="block w-full h-auto touch-none select-none"
                    style={{ imageRendering: 'pixelated' }}
                />

                {state === 'title' && (
                    <div className="absolute inset-x-0 bottom-[8%] flex justify-center">
                        <button
                            type="button"
                            onClick={start}
                            className="font-pixel text-xs md:text-sm bg-neon-green text-black px-5 py-3 pixel-corners hover:bg-white animate-blink motion-reduce:animate-none"
                        >
                            PRESS START
                        </button>
                    </div>
                )}

                {state === 'paused' && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-5">
                        <p className="font-pixel text-lg md:text-2xl text-white">PAUSED</p>
                        <button
                            type="button"
                            onClick={() => gameRef.current?.resume()}
                            className="font-pixel text-xs bg-neon-green text-black px-5 py-3 pixel-corners hover:bg-white"
                        >
                            RESUME
                        </button>
                    </div>
                )}

                {(state === 'lost' || state === 'won') && summary && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 md:gap-4 px-4 text-center">
                        <p className={`font-pixel text-lg md:text-3xl ${state === 'won' ? 'text-neon-green' : 'text-red-500'}`}>
                            {state === 'won' ? 'BUILD PASSED' : 'BUILD FAILED'}
                        </p>
                        <p className="font-vt323 text-xl md:text-2xl text-gray-300">
                            {state === 'won' ? 'All bugs squashed. Ship it!' : `Crashed on wave ${summary.wave}.`}
                        </p>
                        <p className="font-pixel text-xs md:text-sm text-white">SCORE {pad(summary.score)}</p>
                        {summary.newHi && <p className="font-pixel text-[10px] md:text-xs text-yellow-400">NEW HIGH SCORE!</p>}
                        <button
                            type="button"
                            onClick={start}
                            className="mt-2 font-pixel text-xs bg-neon-green text-black px-5 py-3 pixel-corners hover:bg-white"
                        >
                            PLAY AGAIN
                        </button>
                    </div>
                )}
            </div>

            <p className="sr-only" aria-live="polite">
                {announcement}
            </p>

            {touchControls ? (
                <div className="grid grid-cols-3 gap-3 mt-4">
                    <HoldButton label="◀" ariaLabel="Move left" onHold={setControl('left')} className="border-gray-500 text-white bg-gray-900" />
                    <HoldButton label="FIRE" ariaLabel="Fire" onHold={setControl('fire')} className="border-neon-green text-black bg-neon-green" />
                    <HoldButton label="▶" ariaLabel="Move right" onHold={setControl('right')} className="border-gray-500 text-white bg-gray-900" />
                </div>
            ) : (
                <p className="mt-4 font-vt323 text-lg md:text-xl text-gray-400 text-center">
                    ← → move · SPACE fire · P pause
                </p>
            )}
        </div>
    );
}
