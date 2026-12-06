import React, { useState, useEffect } from 'react';
import { cn } from '../../utils/cn';

interface TypewriterTextProps extends React.HTMLAttributes<HTMLParagraphElement> {
    text: string;
    speed?: number;
    cursor?: boolean;
    onComplete?: () => void;
}

export function TypewriterText({
    text,
    speed = 50,
    cursor = true,
    onComplete,
    className,
    ...props
}: TypewriterTextProps) {

    const [reduceMotion] = useState(
        () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    );
    const [displayedText, setDisplayedText] = useState(reduceMotion ? text : '');
    const [currentIndex, setCurrentIndex] = useState(reduceMotion ? text.length : 0);

    useEffect(() => {
        if (currentIndex < text.length) {
            const timeout = setTimeout(() => {
                setDisplayedText(prev => prev + text[currentIndex]);
                setCurrentIndex(prev => prev + 1);
            }, speed);

            return () => clearTimeout(timeout);
        } else if (onComplete) {
            onComplete();
        }
    }, [currentIndex, speed, text, onComplete]);

    return (
        <p className={cn("font-vt323 text-lg md:text-xl", className)} {...props}>
            <span className="sr-only">{text}</span>
            <span aria-hidden="true">{displayedText}</span>
            {cursor && (
                <span aria-hidden="true" className="animate-blink font-pixel overflow-hidden inline-block w-2 ml-1 align-bottom bg-current opacity-70">
                    &nbsp;
                </span>
            )}
        </p>
    );
}
