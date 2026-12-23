import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { SectionHeading } from '../../components/ui/SectionHeading';

type GameId = 'bug-hunter' | 'commit-snake' | 'commit-world';

// Each game lives in its own chunk and is only downloaded when it is about to be shown.
const GAMES = {
    'bug-hunter': lazy(() => import('./BugHunter')),
    'commit-snake': lazy(() => import('./CommitSnake')),
    'commit-world': lazy(() => import('./CommitWorld')),
};

/** 11x8 pixel icons drawn as SVG paths. */
const CABINETS: { id: GameId; name: string; genre: string; icon: ReactNode }[] = [
    {
        id: 'bug-hunter',
        name: 'Bug Hunter',
        genre: 'Shooter',
        icon: <path fill="#ff4d4d" d="M2 0h1v1H2zM8 0h1v1H8zM3 1h1v1H3zM7 1h1v1H7zM2 2h7v1H2zM1 3h2v1H1zM4 3h3v1H4zM8 3h2v1H8zM0 4h11v1H0zM0 5h1v2H0zM2 5h7v1H2zM10 5h1v2h-1zM2 6h1v1H2zM8 6h1v1H8zM3 7h2v1H3zM6 7h2v1H6z" />,
    },
    {
        id: 'commit-snake',
        name: 'Commit Snake',
        genre: 'Classic',
        icon: (
            <>
                <path fill="#00ff00" d="M0 6h5v2H0zM3 3h2v3H3zM5 3h4v1H5zM5 4h4v1H5zM7 1h2v2H7z" />
                <path fill="#eafff0" d="M7 0h3v2H7z" />
                <path fill="#ffd60a" d="M10 5h1v1h-1z" />
            </>
        ),
    },
    {
        id: 'commit-world',
        name: 'Commit World',
        genre: 'Platformer',
        icon: (
            <>
                <path fill="#00ff00" d="M0 6h3v1H0zM3 4h3v1H3zM8 6h3v1H8z" />
                <path fill="#1c6b35" d="M0 7h3v1H0zM3 5h3v3H3zM8 7h3v1H8z" />
                <path fill="#ffd60a" d="M4 1h1v2H4zM1 3h1v2H1z" />
                <path fill="#ffffff" d="M9 1h1v5H9z" />
                <path fill="#ff4d4d" d="M7 1h2v2H7z" />
            </>
        ),
    },
];

function CartridgeLoading() {
    return (
        <div className="max-w-2xl mx-auto">
            <div className="aspect-[4/3] border-4 border-dark-emerald bg-black flex items-center justify-center">
                <p className="font-pixel text-[10px] md:text-xs text-neon-green animate-blink motion-reduce:animate-none">
                    LOADING CARTRIDGE...
                </p>
            </div>
        </div>
    );
}

export function ArcadeSection() {
    const sectionRef = useRef<HTMLElement>(null);
    const [selected, setSelected] = useState<GameId>('bug-hunter');
    // Without IntersectionObserver support, just load the game straight away.
    const [shouldLoad, setShouldLoad] = useState(() => !('IntersectionObserver' in window));
    const Game = GAMES[selected];

    useEffect(() => {
        const el = sectionRef.current;
        if (!el || shouldLoad) return;
        const io = new IntersectionObserver(
            (entries) => {
                if (entries.some((entry) => entry.isIntersecting)) {
                    setShouldLoad(true);
                    io.disconnect();
                }
            },
            { rootMargin: '400px 0px' },
        );
        io.observe(el);
        return () => io.disconnect();
    }, [shouldLoad]);

    return (
        <section id="arcade" ref={sectionRef} className="py-20">
            <SectionHeading
                title="Arcade"
                subtitle="Coffee break? Pick a cabinet and insert a coin."
                statusLabel="INSERT COIN"
            />

            <div role="group" aria-label="Choose a game" className="max-w-2xl mx-auto grid grid-cols-3 gap-2 md:gap-4 mb-8">
                {CABINETS.map(({ id, name, genre, icon }) => {
                    const active = id === selected;
                    return (
                        <button
                            key={id}
                            type="button"
                            aria-pressed={active}
                            data-explore-label={active ? name : `Switch to ${name}`}
                            onClick={() => setSelected(id)}
                            className={`flex flex-col md:flex-row items-center gap-2 md:gap-3 p-2 py-3 md:p-3 border-2 text-center md:text-left transition-colors ${active ? 'border-neon-green bg-dark-emerald/60' : 'border-gray-700 bg-black/60 hover:border-white'}`}
                        >
                            <svg viewBox="0 0 11 8" className="w-8 md:w-11 shrink-0" shapeRendering="crispEdges" aria-hidden="true">
                                {icon}
                            </svg>
                            <span>
                                <span className={`block font-pixel text-[9px] md:text-xs leading-relaxed ${active ? 'text-neon-green' : 'text-white'}`}>{name}</span>
                                <span className="block font-vt323 text-base md:text-lg text-gray-400">{genre}</span>
                            </span>
                        </button>
                    );
                })}
            </div>

            {shouldLoad ? (
                <Suspense fallback={<CartridgeLoading />}>
                    <Game />
                </Suspense>
            ) : (
                <CartridgeLoading />
            )}
        </section>
    );
}
