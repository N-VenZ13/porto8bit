interface HoldButtonProps {
    label: string;
    ariaLabel: string;
    onHold: (pressed: boolean) => void;
    className?: string;
}

/** Touch button that stays "pressed" while a finger is down on it. */
export function HoldButton({ label, ariaLabel, onHold: set, className = '' }: HoldButtonProps) {
    return (
        <button
            type="button"
            aria-label={ariaLabel}
            onPointerDown={(e) => {
                e.preventDefault();
                try {
                    e.currentTarget.setPointerCapture(e.pointerId);
                } catch {
                    // Pointer already gone; the button still works without capture.
                }
                set(true);
            }}
            onPointerUp={() => set(false)}
            onPointerCancel={() => set(false)}
            onLostPointerCapture={() => set(false)}
            onContextMenu={(e) => e.preventDefault()}
            className={`touch-none select-none font-pixel text-sm py-5 border-2 pixel-corners active:translate-y-0.5 ${className}`}
        >
            {label}
        </button>
    );
}
