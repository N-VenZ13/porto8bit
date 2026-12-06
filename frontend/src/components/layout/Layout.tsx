import React from 'react';
import { Header } from './Header';
import { Footer } from './Footer';
import { CRTWrapper } from './CRTWrapper';

export function Layout({ children }: { children: React.ReactNode }) {
    return (
        <CRTWrapper>
            <a
                href="#main"
                className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:bg-neon-green focus:text-black focus:px-4 focus:py-2 font-pixel text-xs"
            >
                Skip to content
            </a>
            <div className="max-w-7xl mx-auto min-h-screen flex flex-col relative px-4 md:px-8">
                <Header />

                <main id="main" className="flex-grow pt-24 pb-32">
                    {children}
                </main>

                <Footer />
            </div>
        </CRTWrapper>
    );
}
