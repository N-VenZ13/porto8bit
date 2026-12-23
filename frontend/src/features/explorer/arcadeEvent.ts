const ARCADE_EVENT = 'venz13:arcade-playing';

/** Tells explore mode when Bug Hunter takes over (or releases) the keyboard. */
export function announceArcade(playing: boolean): void {
    window.dispatchEvent(new CustomEvent<boolean>(ARCADE_EVENT, { detail: playing }));
}

export function onArcadeChange(listener: (playing: boolean) => void): () => void {
    const handler = (e: Event) => listener((e as CustomEvent<boolean>).detail);
    window.addEventListener(ARCADE_EVENT, handler);
    return () => window.removeEventListener(ARCADE_EVENT, handler);
}
