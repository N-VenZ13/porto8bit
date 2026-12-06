import { useCallback, useEffect, useRef, useState } from 'react';
import { quests } from '../../data/quests';
import { profile } from '../../data/profile';
import { markBooted } from './bootSession';

const LINE_DELAY_MS = 450;

const BOOT_LINES = [
    'VENZ13 BIOS v1.3',
    'Checking memory ... OK',
    `Loading skills ... ${profile.equipped.slice(0, 3).join(', ')}`,
    `Loading quests ... ${quests.length} found`,
];

export function BootScreen({ onDone }: { onDone: () => void }) {
    const [visibleLines, setVisibleLines] = useState(0);
    const [leaving, setLeaving] = useState(false);
    const skipRef = useRef<HTMLButtonElement>(null);
    const ready = visibleLines > BOOT_LINES.length;

    const enter = useCallback(() => {
        if (leaving) return;
        setLeaving(true);
        markBooted();
        window.setTimeout(onDone, 200);
    }, [leaving, onDone]);

    // Print one line at a time; the extra step reveals PRESS START.
    useEffect(() => {
        if (visibleLines > BOOT_LINES.length) return;
        const id = window.setTimeout(() => setVisibleLines((n) => n + 1), LINE_DELAY_MS);
        return () => window.clearTimeout(id);
    }, [visibleLines]);

    // Any key or tap enters the site, so visitors are never blocked.
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Tab') return; // let keyboard users reach the SKIP button
            e.preventDefault();
            enter();
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [enter]);

    // Lock page scroll while the overlay is up.
    useEffect(() => {
        const previous = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        skipRef.current?.focus();
        return () => {
            document.body.style.overflow = previous;
        };
    }, []);

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-label="Boot screen. Press any key to enter."
            onClick={enter}
            className={`fixed inset-0 z-[100] bg-black cursor-pointer select-none transition-opacity duration-200 ${leaving ? 'opacity-0' : 'opacity-100'}`}
        >
            <button
                ref={skipRef}
                type="button"
                onClick={(e) => {
                    e.stopPropagation();
                    enter();
                }}
                className="absolute top-4 right-4 font-pixel text-[10px] text-gray-300 border-2 border-gray-600 px-3 py-2 hover:border-neon-green hover:text-neon-green"
            >
                SKIP »
            </button>

            <div className="h-full flex items-center justify-center px-6">
                <div className="w-full max-w-xl font-vt323 text-xl md:text-3xl text-neon-green leading-relaxed text-shadow-neon">
                    {BOOT_LINES.slice(0, visibleLines).map((line, i) => (
                        <p key={line} className={i === 0 ? 'text-white mb-4' : undefined}>
                            {line}
                        </p>
                    ))}
                    {visibleLines < BOOT_LINES.length && <span className="inline-block w-3 h-6 bg-neon-green animate-blink align-middle" aria-hidden="true" />}
                    {ready && (
                        <p className="font-pixel text-sm md:text-lg text-white mt-10 animate-blink">&gt; PRESS START</p>
                    )}
                    <p className="font-vt323 text-base md:text-lg text-gray-400 mt-6" aria-hidden={!ready}>
                        {ready ? 'Press any key or tap to continue' : ' '}
                    </p>
                </div>
            </div>
        </div>
    );
}
