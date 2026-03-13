import React from 'react';
import { Header } from './Header';
import { Footer } from './Footer';
import { CRTWrapper } from './CRTWrapper';

export function Layout({ children }: { children: React.ReactNode }) {
    return (
        <CRTWrapper>
            <div className="max-w-7xl mx-auto min-h-screen flex flex-col relative px-4 md:px-8">
                <Header />

                <main className="flex-grow pt-24 pb-32">
                    {children}
                </main>

                <Footer />
            </div>
        </CRTWrapper>
    );
}
