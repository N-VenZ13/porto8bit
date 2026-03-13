import React from 'react';
import { cn } from './PixelButton'; // Assuming `cn` is exported from PixelButton or a utils file

interface PixelCardProps extends React.HTMLAttributes<HTMLDivElement> {
    children: React.ReactNode;
    variant?: 'default' | 'solid' | 'highlight';
}

export function PixelCard({ children, variant = 'default', className, ...props }: PixelCardProps) {

    const variants = {
        default: "bg-dark-emerald bg-opacity-40 border-2 border-gray-800 text-white",
        solid: "bg-black border-2 border-neon-green text-white",
        highlight: "bg-dark-emerald border-2 border-neon-green text-neon-green pixel-borders",
    };

    return (
        <div
            className={cn(
                "relative rounded-sm p-4 md:p-6 shadow-lg backdrop-blur-sm transition-colors duration-300",
                variants[variant],
                className
            )}
            {...props}
        >
            {/* Decorative corner pixels (simulated with absolute elements if needed, or rely on border image/clip-path) */}
            <div className="absolute top-0 left-0 w-2 h-2 border-t-2 border-l-2 border-current opacity-50"></div>
            <div className="absolute top-0 right-0 w-2 h-2 border-t-2 border-r-2 border-current opacity-50"></div>
            <div className="absolute bottom-0 left-0 w-2 h-2 border-b-2 border-l-2 border-current opacity-50"></div>
            <div className="absolute bottom-0 right-0 w-2 h-2 border-b-2 border-r-2 border-current opacity-50"></div>

            {children}
        </div>
    );
}
