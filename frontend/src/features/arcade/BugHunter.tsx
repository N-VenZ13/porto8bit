import { useState } from 'react';
import { HoldButton } from '../../components/ui/HoldButton';
import { BugHunterGame } from './game/engine';
import { handleKey } from './game/input';
import { HI_KEYS, START_LIVES } from './game/constants';
import { WAVES } from './game/waves';
import type { BugHunterCallbacks, GameMode, HudState, InputState } from './game/types';
import { ArcadeShell, Hearts, HudItem, KeyHint } from './shared/ArcadeShell';
import { formatScore } from './shared/format';
import { loadHighScore } from './shared/highScore';
import { useArcadeGame } from './shared/useArcadeGame';

const createGame = (canvas: HTMLCanvasElement, callbacks: BugHunterCallbacks) => new BugHunterGame(canvas, callbacks);
const initialHud = (): HudState => ({ score: 0, hi: loadHighScore(HI_KEYS.story), wave: 1, waves: WAVES.length, lives: START_LIVES });

const MODES: { id: GameMode; label: string }[] = [
    { id: 'story', label: 'Bug Hunt' },
    { id: 'invaders', label: 'Contribution Invaders' },
];

export default function BugHunter() {
    const [mode, setMode] = useState<GameMode>('story');
    const { containerRef, screenRef, canvasRef, gameRef, state, summary, hud, touch, start, resume } = useArcadeGame(
        createGame,
        handleKey,
        initialHud,
    );

    const story = mode === 'story';
    const chooseMode = (next: GameMode) => {
        setMode(next);
        gameRef.current?.setMode(next);
    };

    const setControl = (control: keyof InputState) => (pressed: boolean) => {
        const game = gameRef.current;
        if (game) game.input[control] = pressed;
    };

    return (
        <ArcadeShell
            name={story ? 'Bug Hunter' : 'Contribution Invaders'}
            containerRef={containerRef}
            screenRef={screenRef}
            canvasRef={canvasRef}
            state={state}
            summary={summary}
            won={story ? { title: 'BUILD PASSED', text: 'All bugs squashed. Ship it!' } : { title: 'YEAR DEFENDED', text: 'Every commit day of the year cleared!' }}
            lost={{ title: story ? 'BUILD FAILED' : 'GAME OVER', text: `Crashed on wave ${summary?.wave ?? 1}.` }}
            options={
                <div role="group" aria-label="Game mode" className="flex flex-wrap justify-center gap-2 mb-5">
                    {MODES.map(({ id, label }) => (
                        <button
                            key={id}
                            type="button"
                            aria-pressed={id === mode}
                            data-explore-label={id === mode ? label : `Mode: ${label}`}
                            onClick={() => chooseMode(id)}
                            className={`font-pixel text-[9px] md:text-[10px] px-3 py-2 border-2 transition-colors ${id === mode ? 'border-neon-green text-neon-green' : 'border-gray-700 text-gray-400 hover:border-white hover:text-white'}`}
                        >
                            {label}
                        </button>
                    ))}
                </div>
            }
            onStart={start}
            onResume={resume}
            hud={
                <>
                    <HudItem label="SCORE">{formatScore(hud.score)}</HudItem>
                    <HudItem label="WAVE" className="text-neon-green">
                        {hud.wave}/{hud.waves}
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
