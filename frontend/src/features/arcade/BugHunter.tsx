import { HoldButton } from '../../components/ui/HoldButton';
import { BugHunterGame } from './game/engine';
import { handleKey } from './game/input';
import { HI_KEY, START_LIVES } from './game/constants';
import { WAVES } from './game/waves';
import type { BugHunterCallbacks, HudState, InputState } from './game/types';
import { ArcadeShell, Hearts, HudItem, KeyHint } from './shared/ArcadeShell';
import { formatScore } from './shared/format';
import { loadHighScore } from './shared/highScore';
import { useArcadeGame } from './shared/useArcadeGame';

const createGame = (canvas: HTMLCanvasElement, callbacks: BugHunterCallbacks) => new BugHunterGame(canvas, callbacks);
const initialHud = (): HudState => ({ score: 0, hi: loadHighScore(HI_KEY), wave: 1, lives: START_LIVES });

export default function BugHunter() {
    const { containerRef, screenRef, canvasRef, gameRef, state, summary, hud, touch, start, resume } = useArcadeGame(
        createGame,
        handleKey,
        initialHud,
    );

    const setControl = (control: keyof InputState) => (pressed: boolean) => {
        const game = gameRef.current;
        if (game) game.input[control] = pressed;
    };

    return (
        <ArcadeShell
            name="Bug Hunter"
            containerRef={containerRef}
            screenRef={screenRef}
            canvasRef={canvasRef}
            state={state}
            summary={summary}
            won={{ title: 'BUILD PASSED', text: 'All bugs squashed. Ship it!' }}
            lost={{ title: 'BUILD FAILED', text: `Crashed on wave ${summary?.wave ?? 1}.` }}
            onStart={start}
            onResume={resume}
            hud={
                <>
                    <HudItem label="SCORE">{formatScore(hud.score)}</HudItem>
                    <HudItem label="WAVE" className="text-neon-green">
                        {hud.wave}/{WAVES.length}
                    </HudItem>
                    <HudItem label="HI" className="text-yellow-400">
                        {formatScore(hud.hi)}
                    </HudItem>
                    <Hearts lives={hud.lives} max={START_LIVES} />
                </>
            }
            controls={
                touch ? (
                    <div className="grid grid-cols-3 gap-3 mt-4">
                        <HoldButton label="◀" ariaLabel="Move left" onHold={setControl('left')} className="border-gray-500 text-white bg-gray-900" />
                        <HoldButton label="FIRE" ariaLabel="Fire" onHold={setControl('fire')} className="border-neon-green text-black bg-neon-green" />
                        <HoldButton label="▶" ariaLabel="Move right" onHold={setControl('right')} className="border-gray-500 text-white bg-gray-900" />
                    </div>
                ) : (
                    <KeyHint>← → move · SPACE fire · P pause</KeyHint>
                )
            }
        />
    );
}
