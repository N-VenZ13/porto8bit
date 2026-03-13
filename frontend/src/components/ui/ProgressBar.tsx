import React from 'react';
import { cn } from '../../utils/cn';

interface ProgressBarProps extends React.HTMLAttributes<HTMLDivElement> {
    value: number; // 0 to 100
    max?: number;
    color?: 'green' | 'red' | 'blue' | 'yellow';
    label?: string;
    showValue?: boolean;
}

export function ProgressBar({
    value,
    max = 100,
    color = 'green',
    label,
    showValue = true,
    className,
    ...props
}: ProgressBarProps) {

    const percentage = Math.min(100, Math.max(0, (value / max) * 100));

    const colors = {
        green: "bg-neon-green",
        red: "bg-red-500",
        blue: "bg-blue-500",
        yellow: "bg-yellow-400"
    };

    return (
        <div className={cn("flex flex-col gap-1 w-full", className)} {...props}>
            <div className="flex justify-between items-end mb-1">
                {label && <span className="font-pixel text-[10px] md:text-xs text-white uppercase">{label}</span>}
                {showValue && <span className="font-pixel text-[8px] md:text-[10px] text-gray-400">{value}/{max}</span>}
            </div>
            <div className="h-4 md:h-6 w-full bg-black border-[3px] border-gray-800 p-0.5 pixel-corners relative overflow-hidden">
                <div
                    className={cn("h-full transition-all duration-1000 ease-out", colors[color])}
                    style={{ width: `${percentage}%` }}
                />
                {/* Adds grid pattern over the bar for texture */}
                <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0IiBoZWlnaHQ9IjQiPjxyZWN0IHdpZHRoPSI0IiBoZWlnaHQ9IjQiIGZpbGw9InRyYW5zcGFyZW50Ii8+PGxpbmUgeDE9IjAiIHkxPSIzIiB4Mj0iNCIgeTI9IjMiIHN0cm9rZT0icmdiYSgwLDAsMCwwLjI1KSIgc3Ryb2tlLXdpZHRoPSIxIi8+PC9zdmc+')] opacity-50 pointer-events-none"></div>
            </div>
        </div>
    );
}
