import { useEffect } from 'react';
import { HoldButton } from '../../components/ui/HoldButton';
import { ArcadeShell, Hearts, HudItem, KeyHint } from './shared/ArcadeShell';
import { formatScore } from './shared/format';
import { loadHighScore } from './shared/highScore';
import { useArcadeGame } from './shared/useArcadeGame';
import { CommitSnakeGame, DOWN, HI_KEY, LEFT, RIGHT, ROUNDS, START_LIVES, UP } from './snake/engine';
import type { Direction, SnakeCallbacks, SnakeHud } from './snake/engine';
import { handleKey } from './snake/input';

const SWIPE_PX = 18;

const createGame = (canvas: HTMLCanvasElement, callbacks: SnakeCallbacks) => new CommitSnakeGame(canvas, callbacks);
const initialHud = (): SnakeHud => ({ score: 0, hi: loadHighScore(HI_KEY), eaten: 0, total: 0, round: 1, lives: START_LIVES });

const padButton = 'border-gray-500 text-white bg-gray-900';

export default function CommitSnake() {
    const { containerRef, screenRef, canvasRef, gameRef, state, summary, hud, touch, start, resume } = useArcadeGame(
        createGame,
        handleKey,
        initialHud,
    );

    // Swipe on the screen to steer; one long swipe can make several turns.
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        let from: { x: number; y: number } | null = null;
        const onDown = (e: PointerEvent) => {
            from = { x: e.clientX, y: e.clientY };
        };
        const onMove = (e: PointerEvent) => {
            if (!from) return;
            const dx = e.clientX - from.x;
            const dy = e.clientY - from.y;
            if (Math.max(Math.abs(dx), Math.abs(dy)) < SWIPE_PX) return;
            const horizontal = Math.abs(dx) > Math.abs(dy);
            gameRef.current?.turn(horizontal ? (dx > 0 ? RIGHT : LEFT) : dy > 0 ? DOWN : UP);
            from = { x: e.clientX, y: e.clientY };
        };
        const onEnd = () => {
            from = null;
        };
        canvas.addEventListener('pointerdown', onDown);
        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onEnd);
        window.addEventListener('pointercancel', onEnd);
        return () => {
            canvas.removeEventListener('pointerdown', onDown);
            window.removeEventListener('pointermove', onMove);
            window.removeEventListener('pointerup', onEnd);
            window.removeEventListener('pointercancel', onEnd);
        };
    }, [canvasRef, gameRef]);

    const steer = (direction: Direction) => (pressed: boolean) => {
        if (pressed) gameRef.current?.turn(direction);
    };

    return (
        <ArcadeShell
            name="Commit Snake"
            containerRef={containerRef}
            screenRef={screenRef}
            canvasRef={canvasRef}
            state={state}
            summary={summary}
            won={{ title: 'YEAR CLEARED', text: `All ${ROUNDS.length} rounds done. Nothing left to commit!` }}
            lost={{ title: 'MERGE FAILED', text: `Round ${summary?.round ?? 1}: ${summary?.eaten ?? 0} of ${summary?.total ?? 0} days eaten.` }}
            onStart={start}
            onResume={resume}
            hud={
                <>
                    <HudItem label="SCORE">{formatScore(hud.score)}</HudItem>
                    <HudItem label="ROUND" className="text-neon-green">
                        {hud.round}/{ROUNDS.length}
                    </HudItem>
                    <HudItem label="DAYS" className="text-neon-green">
                        {hud.eaten}/{hud.total}
                    </HudItem>
                    <HudItem label="HI" className="text-yellow-400">
                        {formatScore(hud.hi)}
                    </HudItem>
                    <Hearts lives={hud.lives} max={START_LIVES} />
                </>
            }
            controls={
                touch ? (
                    <div className="grid grid-cols-3 gap-2 mt-4">
                        <HoldButton label="▲" ariaLabel="Turn up" onHold={steer(UP)} className={`${padButton} col-start-2`} />
                        <HoldButton label="◀" ariaLabel="Turn left" onHold={steer(LEFT)} className={`${padButton} col-start-1`} />
                        <HoldButton label="▼" ariaLabel="Turn down" onHold={steer(DOWN)} className={padButton} />
                        <HoldButton label="▶" ariaLabel="Turn right" onHold={steer(RIGHT)} className={padButton} />
                    </div>
                ) : (
                    <KeyHint>← ↑ ↓ → steer · edges wrap around · P pause</KeyHint>
                )
            }
        />
    );
}
