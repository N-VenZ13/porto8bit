import { Terminal } from 'lucide-react';

export function Footer() {
    return (
        <footer className="fixed bottom-0 left-0 right-0 z-40 bg-black/90 backdrop-blur-md border-t-2 border-dark-emerald h-10 md:h-12 flex items-center justify-between px-4 md:px-8">
            <div className="flex items-center gap-3 w-full">
                <span className="font-pixel text-[8px] md:text-[10px] text-neon-green font-bold uppercase whitespace-nowrap">
                    STATUS LOG:
                </span>

                <div className="flex-grow overflow-hidden relative h-full flex items-center">
                    {/* Scrolling Ticker Effect */}
                    <div className="animate-[scroll_20s_linear_infinite] whitespace-nowrap flex gap-8 items-center font-vt323 text-sm md:text-base text-gray-400">
                        <span>&gt; Exploring new frameworks...</span>
                        <span className="text-dark-emerald">|</span>
                        <span>&gt; Open to work</span>
                        <span className="text-dark-emerald">|</span>
                        <span>&gt; Coffee level: 85%</span>
                        <span className="text-dark-emerald">|</span>
                        <span>&gt; System running smoothly.</span>
                    </div>
                </div>

                <div className="hidden md:flex items-center gap-4 text-gray-500">
                    <Terminal className="w-4 h-4" />
                    <span className="font-vt323 text-sm tracking-widest">© 2026</span>
                </div>
            </div>
        </footer>
    );
}
