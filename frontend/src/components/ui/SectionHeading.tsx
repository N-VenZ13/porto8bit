import React from 'react';
import { cn } from '../../utils/cn';

interface SectionHeadingProps extends React.HTMLAttributes<HTMLHeadingElement> {
    title: string;
    subtitle?: string;
    statusLabel?: string;
}

export function SectionHeading({
    title,
    subtitle,
    statusLabel = "SYSTEM ONLINE",
    className,
    ...props
}: SectionHeadingProps) {
    return (
        <div className={cn("mb-8 md:mb-12", className)} {...props}>
            <div className="flex items-center gap-2 mb-4">
                <span className="w-2 h-2 rounded-full bg-neon-green animate-pulse"></span>
                <span className="font-pixel text-[8px] md:text-[10px] text-neon-green uppercase tracking-widest">{statusLabel}</span>
            </div>

            <h2 className="font-pixel text-3xl md:text-5xl lg:text-6xl text-white mb-4 uppercase drop-shadow-[0_4px_0_rgba(0,0,0,1)]">
                {title}
            </h2>

            {subtitle && (
                <p className="font-vt323 text-xl md:text-2xl text-gray-400 max-w-2xl text-shadow-neon">
                    {subtitle}
                </p>
            )}

            <div className="w-full h-px bg-gradient-to-r from-dark-emerald via-neon-green to-dark-emerald mt-6 opacity-30"></div>
        </div>
    );
}
