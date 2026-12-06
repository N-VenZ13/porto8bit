const SESSION_KEY = 'venz13:booted';

/** Show the boot screen once per session, never when the visitor prefers reduced motion. */
export function shouldShowBootScreen(): boolean {
    if (typeof window === 'undefined') return false;
    try {
        if (sessionStorage.getItem(SESSION_KEY)) return false;
    } catch {
        // Storage blocked (private mode): just show it.
    }
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function markBooted(): void {
    try {
        sessionStorage.setItem(SESSION_KEY, '1');
    } catch {
        // ignore
    }
}
