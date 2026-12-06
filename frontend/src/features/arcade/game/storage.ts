const HI_KEY = 'venz13:bug-hunter:hi';

export function loadHighScore(): number {
    try {
        return Number(localStorage.getItem(HI_KEY)) || 0;
    } catch {
        return 0;
    }
}

export function saveHighScore(score: number): void {
    try {
        localStorage.setItem(HI_KEY, String(score));
    } catch {
        // Storage blocked: the high score just won't persist.
    }
}
