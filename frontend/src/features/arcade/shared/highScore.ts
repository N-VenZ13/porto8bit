export function loadHighScore(key: string): number {
    try {
        return Number(localStorage.getItem(key)) || 0;
    } catch {
        return 0;
    }
}

export function saveHighScore(key: string, score: number): void {
    try {
        localStorage.setItem(key, String(score));
    } catch {
        // Storage blocked: the high score just won't persist.
    }
}
