import React from 'react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

interface PixelButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
    icon?: React.ReactNode;
}

export function PixelButton({
    children,
    variant = 'primary',
    className,
    icon,
    ...props
}: PixelButtonProps) {

    const baseStyles = "relative inline-flex items-center justify-center gap-2 font-pixel text-[10px] md:text-xs uppercase px-4 py-3 md:px-6 md:py-4 transition-all duration-200 active:translate-y-1";

    const variants = {
        primary: "bg-neon-green text-black hover:bg-white pixel-corners",
        secondary: "bg-dark-emerald text-neon-green border-2 border-neon-green hover:bg-neon-green hover:text-black pixel-corners",
        outline: "bg-transparent text-white border-2 border-gray-600 hover:border-white hover:text-neon-green pixel-corners",
        ghost: "bg-transparent text-gray-400 hover:text-white"
    };

    return (
        <button
            className={cn(baseStyles, variants[variant], className)}
            {...props}
        >
            {icon && <span className="w-4 h-4">{icon}</span>}
            {children}
        </button>
    );
}
