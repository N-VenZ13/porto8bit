import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { SectionHeading } from '../../components/ui/SectionHeading';

// The game lives in its own chunk and is only downloaded when the section gets close.
const BugHunter = lazy(() => import('./BugHunter'));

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
    // Without IntersectionObserver support, just load the game straight away.
    const [shouldLoad, setShouldLoad] = useState(() => !('IntersectionObserver' in window));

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
                subtitle="Coffee break? Squash the bugs before they reach production."
                statusLabel="INSERT COIN"
            />
            {shouldLoad ? (
                <Suspense fallback={<CartridgeLoading />}>
                    <BugHunter />
                </Suspense>
            ) : (
                <CartridgeLoading />
            )}
        </section>
    );
}
