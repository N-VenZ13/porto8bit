import React from 'react';
import { cn } from '../../utils/cn';

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
    children: React.ReactNode;
    icon?: React.ReactNode;
    variant?: 'equipped' | 'inventory' | 'locked';
}

export function Badge({ children, icon, variant = 'equipped', className, ...props }: BadgeProps) {

    const variants = {
        equipped: "border-neon-green text-neon-green bg-green-900 bg-opacity-30 border-[2px]",
        inventory: "border-gray-600 text-gray-300 bg-black border-[2px]",
        locked: "border-gray-800 text-gray-600 bg-gray-900 border-[2px] opacity-70 cursor-not-allowed",
    };

    return (
        <span
            data-platform
            className={cn(
                "inline-flex items-center gap-2 px-3 py-1.5 font-pixel text-[8px] md:text-[10px] uppercase shadow-sm pixel-corners",
                variants[variant],
                className
            )}
            {...props}
        >
            {icon && <span className="w-3 h-3 flex items-center justify-center">{icon}</span>}
            {children}
        </span>
    );
}
