import React from 'react';

export function CRTWrapper({ children }: { children: React.ReactNode }) {
    return (
        <div className="relative min-h-screen w-full bg-dark-bg text-white overflow-hidden selection:bg-neon-green selection:text-black">
            {/* Background Grid Pattern */}
            <div className="fixed inset-0 min-h-screen min-w-full z-0 pointer-events-none opacity-40 bg-grid-pattern"></div>

            {/* Main Content Area */}
            <div className="relative z-10 w-full min-h-screen scanlines">
                {/* Subtle Vignette overlay for old screen effect */}
                <div className="fixed inset-0 pointer-events-none z-[-1] bg-[radial-gradient(circle_at_center,transparent_0%,rgba(0,0,0,0.6)_100%)]"></div>
                {children}
            </div>
        </div>
    );
}
