import { useEffect, useRef } from 'react';
import { PixelButton } from '../../components/ui/PixelButton';
import { TOTAL_COINS } from './quest';

interface QuestPanelProps {
    sections: string[];
    onClose: () => void;
    onRestart: () => void;
}

/** Shown once every coin on the page has been found. */
export function QuestPanel({ sections, onClose, onRestart }: QuestPanelProps) {
    const panelRef = useRef<HTMLDivElement>(null);

    useEffect(() => panelRef.current?.focus({ preventScroll: true }), []);

    return (
        <div className="fixed inset-0 z-[47] flex items-center justify-center p-4 pointer-events-none">
            <div
                ref={panelRef}
                role="dialog"
                aria-labelledby="quest-complete-title"
                tabIndex={-1}
                data-explore-controls
                className="pointer-events-auto w-full max-w-md max-h-full overflow-y-auto bg-black/95 border-4 border-yellow-400 p-6 md:p-8 text-center outline-none"
            >
                <h2 id="quest-complete-title" className="font-pixel text-lg md:text-2xl leading-relaxed text-yellow-400">
                    QUEST COMPLETE!
                </h2>
                <p className="mt-3 font-vt323 text-xl text-gray-200">You found all {TOTAL_COINS} coins and explored every section. Thanks for playing!</p>
                <ul className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 font-pixel text-[10px] text-white text-left">
                    {sections.map((label) => (
                        <li key={label}>
                            <span className="text-neon-green" aria-hidden="true">
                                ■{' '}
                            </span>
                            {label}
                        </li>
                    ))}
                </ul>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                    <PixelButton type="button" onClick={onClose}>
                        Keep exploring
                    </PixelButton>
                    <PixelButton type="button" variant="outline" onClick={onRestart}>
                        Play again
                    </PixelButton>
                </div>
            </div>
        </div>
    );
}
