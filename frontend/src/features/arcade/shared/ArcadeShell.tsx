import type { ReactNode, RefObject } from 'react';
import { HEIGHT, WIDTH } from './screen';
import { formatScore } from './format';
import type { GameState, GameSummary } from './types';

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

export function Hearts({ lives, max }: { lives: number; max: number }) {
    return (
        <div className="flex gap-1" role="img" aria-label={`${lives} of ${max} lives left`}>
            {Array.from({ length: max }, (_, i) => (
                <PixelHeart key={i} filled={i < lives} />
            ))}
        </div>
    );
}

export function HudItem({ label, children, className = 'text-white' }: { label: string; children: ReactNode; className?: string }) {
    return (
        <div>
            <span className="text-gray-400">{label} </span>
            <span className={className}>{children}</span>
        </div>
    );
}

interface Ending {
    title: string;
    text: string;
}

interface ArcadeShellProps {
    name: string;
    containerRef: RefObject<HTMLDivElement | null>;
    screenRef: RefObject<HTMLDivElement | null>;
    canvasRef: RefObject<HTMLCanvasElement | null>;
    state: GameState;
    summary: GameSummary | null;
    won: Ending;
    lost: Ending;
    /** Optional choices shown above the HUD, such as game modes. */
    options?: ReactNode;
    hud: ReactNode;
    /** Touch buttons or a keyboard hint shown under the screen. */
    controls: ReactNode;
    onStart: () => void;
    onResume: () => void;
}

const startButton = 'font-pixel text-xs bg-neon-green text-black px-5 py-3 pixel-corners hover:bg-white';

/** The cabinet around a game: HUD, screen, start/pause/game-over overlays and controls. */
export function ArcadeShell(props: ArcadeShellProps) {
    const { name, containerRef, screenRef, canvasRef, state, summary, won, lost, options, hud, controls, onStart, onResume } = props;
    const ending = state === 'won' ? won : state === 'lost' ? lost : null;
    const announcement = ending ? `${ending.title}. Score ${summary?.score ?? 0}.` : state === 'paused' ? 'Game paused.' : '';

    return (
        <div ref={containerRef} className="max-w-2xl mx-auto">
            {options}
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 mb-3 font-pixel text-[10px] md:text-xs">{hud}</div>

            <div
                ref={screenRef}
                data-platform
                data-explore-area="screen"
                data-explore-label={`Play ${name}`}
                className="relative border-4 border-neon-green bg-black shadow-[0_0_24px_rgba(0,255,0,0.25)]"
            >
                <canvas
                    ref={canvasRef}
                    width={WIDTH}
                    height={HEIGHT}
                    role="img"
                    aria-label={`${name} game screen`}
                    className="block w-full h-auto touch-none select-none"
                    style={{ imageRendering: 'pixelated' }}
                />

                {state === 'title' && (
                    <div className="absolute inset-x-0 bottom-[8%] flex justify-center">
                        <button
                            type="button"
                            onClick={onStart}
                            className={`${startButton} md:text-sm animate-blink motion-reduce:animate-none`}
                        >
                            PRESS START
                        </button>
                    </div>
                )}

                {state === 'paused' && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-5">
                        <p className="font-pixel text-lg md:text-2xl text-white">PAUSED</p>
                        <button type="button" onClick={onResume} className={startButton}>
                            RESUME
                        </button>
                    </div>
                )}

                {ending && summary && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 md:gap-4 px-4 text-center">
                        <p className={`font-pixel text-lg md:text-3xl ${state === 'won' ? 'text-neon-green' : 'text-red-500'}`}>
                            {ending.title}
                        </p>
                        <p className="font-vt323 text-xl md:text-2xl text-gray-300">{ending.text}</p>
                        <p className="font-pixel text-xs md:text-sm text-white">SCORE {formatScore(summary.score)}</p>
                        {summary.newHi && <p className="font-pixel text-[10px] md:text-xs text-yellow-400">NEW HIGH SCORE!</p>}
                        <button type="button" onClick={onStart} className={`mt-2 ${startButton}`}>
                            PLAY AGAIN
                        </button>
                    </div>
                )}
            </div>

            <p className="sr-only" aria-live="polite">
                {announcement}
            </p>

            {controls}
        </div>
    );
}

export function KeyHint({ children }: { children: ReactNode }) {
    return (
        <p data-no-platform className="mt-4 font-vt323 text-lg md:text-xl text-gray-400 text-center">
            {children}
        </p>
    );
}
