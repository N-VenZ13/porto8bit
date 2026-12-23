export type GameState = 'title' | 'playing' | 'paused' | 'lost' | 'won';

export interface GameSummary {
    score: number;
    hi: number;
    newHi: boolean;
}

export interface GameCallbacks<Hud, Summary extends GameSummary> {
    onHud: (hud: Hud) => void;
    onStateChange: (state: GameState, summary: Summary) => void;
}

/** What every arcade game offers to the shared cabinet UI. */
export interface ArcadeGame {
    getState(): GameState;
    start(): void;
    pause(): void;
    resume(): void;
    /** Redraw the current frame, e.g. once the pixel font has loaded. */
    redraw(): void;
    destroy(): void;
}
