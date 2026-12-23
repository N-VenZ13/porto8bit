import { HoldButton } from '../../components/ui/HoldButton';
import { CommitWorldGame, HI_KEY, START_LIVES, START_TIME } from './platformer/engine';
import type { WorldCallbacks, WorldHud } from './platformer/engine';
import { handleKey } from './platformer/input';
import { ArcadeShell, Hearts, HudItem, KeyHint } from './shared/ArcadeShell';
import { formatScore } from './shared/format';
import { loadHighScore } from './shared/highScore';
import { useArcadeGame } from './shared/useArcadeGame';

const createGame = (canvas: HTMLCanvasElement, callbacks: WorldCallbacks) => new CommitWorldGame(canvas, callbacks);
const initialHud = (): WorldHud => ({
    score: 0,
    hi: loadHighScore(HI_KEY),
    coins: 0,
    total: 0,
    time: START_TIME,
    lives: START_LIVES,
});

const moveButton = 'border-gray-500 text-white bg-gray-900';

export default function CommitWorld() {
    const { containerRef, screenRef, canvasRef, gameRef, state, summary, hud, touch, start, resume } = useArcadeGame(
        createGame,
        handleKey,
        initialHud,
    );

    const move = (side: 'left' | 'right') => (pressed: boolean) => {
        const game = gameRef.current;
        if (game) game.input[side] = pressed;
    };

    const caught = `${summary?.coins ?? 0} of ${summary?.total ?? 0} commit days collected.`;
    const perfect = summary !== null && summary.coins === summary.total;

    return (
        <ArcadeShell
            name="Commit World"
            containerRef={containerRef}
            screenRef={screenRef}
            canvasRef={canvasRef}
            state={state}
            summary={summary}
            won={{ title: 'DEPLOYED!', text: perfect ? 'Perfect year! Every commit day collected.' : caught }}
            lost={{ title: 'ROLLED BACK', text: caught }}
            onStart={start}
            onResume={resume}
            hud={
                <>
                    <HudItem label="SCORE">{formatScore(hud.score)}</HudItem>
                    <HudItem label="DAYS" className="text-neon-green">
                        {hud.coins}/{hud.total}
                    </HudItem>
                    <HudItem label="TIME" className={hud.time <= 60 ? 'text-red-500' : 'text-white'}>
                        {hud.time}
                    </HudItem>
                    <HudItem label="HI" className="text-yellow-400">
                        {formatScore(hud.hi)}
                    </HudItem>
                    <Hearts lives={hud.lives} max={START_LIVES} />
                </>
            }
            controls={
                touch ? (
                    <div className="grid grid-cols-4 gap-3 mt-4">
                        <HoldButton label="◀" ariaLabel="Move left" onHold={move('left')} className={moveButton} />
                        <HoldButton label="▶" ariaLabel="Move right" onHold={move('right')} className={moveButton} />
                        <HoldButton
                            label="JUMP"
                            ariaLabel="Jump"
                            onHold={(pressed) => gameRef.current?.setJump(pressed)}
                            className="col-span-2 border-neon-green text-black bg-neon-green"
                        />
                    </div>
                ) : (
                    <KeyHint>← → run · SPACE jump (hold for higher) · P pause</KeyHint>
                )
            }
        />
    );
}
