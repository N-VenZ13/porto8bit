import { Terminal } from 'lucide-react';

const STATUS_LINES = ['Exploring new frameworks...', 'Open to work', 'Coffee level: 85%', 'System running smoothly.'];

export function Footer() {
    return (
        <footer className="fixed bottom-0 left-0 right-0 z-40 bg-black/90 backdrop-blur-md border-t-2 border-dark-emerald h-10 md:h-12 flex items-center justify-between px-4 md:px-8">
            <div className="flex items-center gap-3 w-full">
                <span className="font-pixel text-[8px] md:text-[10px] text-neon-green font-bold uppercase whitespace-nowrap">
                    STATUS LOG:
                </span>

                <div className="flex-grow overflow-hidden relative h-full flex items-center">
                    {/* Scrolling Ticker Effect */}
                    <div className="animate-ticker motion-reduce:animate-none w-max whitespace-nowrap flex items-center font-vt323 text-sm md:text-base text-gray-400">
                        {[0, 1].map((copy) => (
                            <div key={copy} className="flex gap-8 items-center pr-8" aria-hidden={copy === 1 ? true : undefined}>
                                {STATUS_LINES.map((line) => (
                                    <span key={line} className="flex gap-8">
                                        <span>&gt; {line}</span>
                                        <span className="text-gray-600" aria-hidden="true">|</span>
                                    </span>
                                ))}
                            </div>
                        ))}
                    </div>
                </div>

                <div className="hidden md:flex items-center gap-4 text-gray-400">
                    <Terminal className="w-4 h-4" aria-hidden="true" />
                    <span className="font-vt323 text-sm tracking-widest">© {new Date().getFullYear()} Novendri</span>
                </div>
            </div>
        </footer>
    );
}
