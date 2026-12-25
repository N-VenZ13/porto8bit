import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { HoldButton } from '../../components/ui/HoldButton';
import { Hearts } from '../arcade/shared/ArcadeShell';
import { onArcadeChange } from './arcadeEvent';
import { MAX_GUARD, MAX_HP } from './battle';
import type { BattleStatus } from './battle';
import { ExplorerGame } from './engine';
import { COINS_PER_SECTION, TOTAL_COINS } from './quest';
import type { QuestStatus } from './quest';
import { QuestPanel } from './QuestPanel';

const LEFT = new Set(['ArrowLeft', 'KeyA']);
const RIGHT = new Set(['ArrowRight', 'KeyD']);
const JUMP = new Set(['Space', 'ArrowUp', 'KeyW']);
const DROP = new Set(['ArrowDown', 'KeyS']);
const ATTACK = new Set(['KeyJ', 'KeyX']);
const GUARD = new Set(['KeyK', 'KeyC']);

const padButton = 'border-gray-500 text-white bg-gray-900/90 px-5';

/** Explore mode: a small character that runs and jumps across the live page. */
export default function Explorer({ onExit }: { onExit: () => void }) {
    const layerRef = useRef<HTMLDivElement>(null);
    const gameRef = useRef<ExplorerGame | null>(null);
    const [prompt, setPrompt] = useState<string | null>(null);
    const [battle, setBattle] = useState<BattleStatus | null>(null);
    const [quest, setQuest] = useState<QuestStatus | null>(null);
    const [suspended, setSuspended] = useState(false);
    const [touch] = useState(() => window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 768);

    useEffect(() => {
        const main = document.getElementById('main');
        const layer = layerRef.current;
        if (!main || !layer) return;

        // Room below the page so the floor stays clear of the touch buttons.
        const previousPadding = document.body.style.paddingBottom;
        if (touch) document.body.style.paddingBottom = '204px';

        const game = new ExplorerGame({ main, layer, touch, onPrompt: setPrompt, onBattle: setBattle, onQuest: setQuest });
        gameRef.current = game;
        // Otherwise Space would press the START GAME button again.
        if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
        game.start();

        const onKey = (e: KeyboardEvent) => {
            // Bug Hunter owns the keyboard while it runs. Both checks are needed because either
            // listener may have been registered first.
            if (game.isSuspended() || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
            const down = e.type === 'keydown';
            if (game.isPanelOpen()) {
                // The panel's buttons work as usual, but a key still held from playing must not press them.
                if (down && (e.repeat || e.code === 'Escape')) e.preventDefault();
                if (down && !e.repeat && e.code === 'Escape') game.closePanel();
                return;
            }
            if (e.target instanceof HTMLElement && e.target.matches('input, textarea, select')) {
                if (down && e.code === 'Escape') e.target.blur();
                return;
            }
            const first = down && !e.repeat;
            if (first && e.code === 'Escape') {
                onExit();
                return;
            }
            if (LEFT.has(e.code)) game.input.left = down;
            else if (RIGHT.has(e.code)) game.input.right = down;
            else if (JUMP.has(e.code)) {
                if (first) game.jump();
                else if (!down) game.releaseJump();
            } else if (DROP.has(e.code)) {
                if (first) game.drop();
            } else if (ATTACK.has(e.code)) {
                if (first) game.attack();
            } else if (GUARD.has(e.code)) {
                if (!e.repeat) game.setGuard(down);
            } else if (e.code === 'KeyB') {
                if (first) game.toggleBattle();
            } else if (e.code === 'KeyE') {
                if (first) game.interact();
            } else return;
            e.preventDefault();
        };
        const onBlur = () => game.clearInput();
        const onLook = (e: Event) => {
            // A finger sliding on the game buttons is not a scroll.
            if (e.target instanceof Element && e.target.closest('[data-explore-controls]')) return;
            game.lookAround();
        };
        const visit = (hash: string) => {
            const section = hash.length > 1 && document.getElementById(decodeURIComponent(hash.slice(1)));
            if (section) game.visit(section);
        };
        const onClick = (e: MouseEvent) => {
            const link = e.target instanceof Element && e.target.closest('a[href^="#"]');
            if (link) visit(link.getAttribute('href') ?? '');
        };
        const onHash = () => visit(window.location.hash);

        window.addEventListener('keydown', onKey);
        window.addEventListener('keyup', onKey);
        window.addEventListener('blur', onBlur);
        window.addEventListener('wheel', onLook, { passive: true });
        window.addEventListener('touchmove', onLook, { passive: true });
        window.addEventListener('hashchange', onHash);
        document.addEventListener('click', onClick);
        const offArcade = onArcadeChange((playing) => {
            game.setSuspended(playing);
            setSuspended(playing);
        });

        return () => {
            window.removeEventListener('keydown', onKey);
            window.removeEventListener('keyup', onKey);
            window.removeEventListener('blur', onBlur);
            window.removeEventListener('wheel', onLook);
            window.removeEventListener('touchmove', onLook);
            window.removeEventListener('hashchange', onHash);
            document.removeEventListener('click', onClick);
            offArcade();
            game.destroy();
            gameRef.current = null;
            document.body.style.paddingBottom = previousPadding;
        };
    }, [onExit, touch]);

    const hold = (side: 'left' | 'right') => (pressed: boolean) => {
        const game = gameRef.current;
        if (game) game.input[side] = pressed;
    };

    const fighting = battle?.active ?? false;
    const complete = quest?.collected === TOTAL_COINS;
    const message = battle?.message ?? (fighting ? null : quest?.message);
    const here = quest?.sections[quest.current];

    const closePanel = () => gameRef.current?.closePanel();
    const restart = () => gameRef.current?.restartQuest();

    // The layer sits inside the page (below the fixed header and footer); the controls sit on top.
    const page = document.getElementById('main')?.closest('.scanlines') ?? document.body;

    return (
        <>
            {createPortal(<div ref={layerRef} className="explorer-layer" aria-hidden="true" />, page)}
            {createPortal(
                <>
                    <p className="sr-only" role="status">
                        Explore mode on. Press Escape to leave.
                    </p>

                    {!suspended && (
                        <div className="fixed top-24 right-4 z-[46] flex items-center gap-3">
                            {!touch && (
                                <p className="font-vt323 text-lg text-gray-300 bg-black/80 border border-dark-emerald px-3 py-1">
                                    {fighting ? 'J attack · K guard (tap just before a hit to parry)' : '← → move · SPACE jump ×2 · ↓ drop · E use'}
                                </p>
                            )}
                            <button
                                type="button"
                                aria-pressed={fighting}
                                onClick={(e) => {
                                    // Otherwise Space would press this button again.
                                    e.currentTarget.blur();
                                    gameRef.current?.toggleBattle();
                                }}
                                className={`font-pixel text-[10px] border-2 px-3 py-3 ${fighting ? 'text-black bg-red-500 border-red-500 hover:bg-white' : 'text-red-400 bg-black/90 border-red-500 hover:bg-red-500 hover:text-black'}`}
                            >
                                {touch ? '' : '[B] '}
                                {fighting ? 'STOP' : 'BATTLE'}
                            </button>
                            <button
                                type="button"
                                onClick={onExit}
                                className="font-pixel text-[10px] text-white bg-black/90 border-2 border-gray-500 px-3 py-3 hover:border-neon-green hover:text-neon-green"
                            >
                                {touch ? '✕ EXIT' : '[ESC] EXIT'}
                            </button>
                        </div>
                    )}

                    {battle && !suspended && (
                        <>
                            {battle.active && (
                                <div
                                    className={`fixed z-[46] pointer-events-none flex items-center bg-black/85 border-2 border-red-500 font-pixel text-white whitespace-nowrap ${touch ? 'bottom-[8.25rem] left-3 w-[9rem] flex-wrap gap-x-3 gap-y-2 p-2 text-[8px]' : 'top-[9.25rem] right-4 gap-5 px-3 py-2 text-[10px]'}`}
                                >
                                    <Hearts lives={battle.hp} max={MAX_HP} />
                                    <div className="flex items-center gap-1" role="img" aria-label={`Guard ${battle.guard} of ${MAX_GUARD}`}>
                                        {Array.from({ length: MAX_GUARD }, (_, i) => (
                                            <span key={i} className={`block ${touch ? 'w-4' : 'w-5'} h-2 ${i < battle.guard ? 'bg-neon-green' : 'bg-gray-700'}`} />
                                        ))}
                                    </div>
                                    <span>
                                        WAVE <span className="text-neon-green">{battle.wave}/{battle.waves}</span>
                                    </span>
                                    <span>{battle.score}</span>
                                    {!touch && <span className="text-yellow-400">HI {battle.hi}</span>}
                                </div>
                            )}
                        </>
                    )}

                    {quest && !fighting && !suspended && (
                        <div
                            className={`fixed z-[46] pointer-events-none flex items-center bg-black/85 border-2 border-yellow-400 font-pixel text-white whitespace-nowrap ${touch ? 'bottom-[8.25rem] left-3 flex-wrap max-w-[10.5rem] gap-x-3 gap-y-2 p-2 text-[8px]' : 'top-[9.25rem] right-4 gap-4 px-3 py-2 text-[10px]'}`}
                        >
                            <span className="flex items-center gap-2">
                                <span className="explorer-coin relative inline-block w-4 h-4" aria-hidden="true" />
                                <span aria-label={`${quest.collected} of ${TOTAL_COINS} coins`}>
                                    {quest.collected}/{TOTAL_COINS}
                                </span>
                            </span>
                            <span className="flex items-center gap-1" role="img" aria-label={`${quest.sections.filter((s) => s.found === COINS_PER_SECTION).length} of ${quest.sections.length} quests complete`}>
                                {quest.sections.map((s, i) => (
                                    <span
                                        key={s.label}
                                        className={`block w-2.5 h-2.5 border ${i === quest.current ? 'border-white' : 'border-transparent'} ${s.found === COINS_PER_SECTION ? 'bg-neon-green' : s.found > 0 ? 'bg-yellow-600' : 'bg-gray-700'}`}
                                    />
                                ))}
                            </span>
                            {complete ? (
                                <button
                                    type="button"
                                    onClick={(e) => {
                                        e.currentTarget.blur();
                                        restart();
                                    }}
                                    className="pointer-events-auto text-yellow-400 hover:text-white py-1"
                                >
                                    PLAY AGAIN
                                </button>
                            ) : (
                                here && (
                                    <span className="text-yellow-400">
                                        {here.label} {here.found}/{COINS_PER_SECTION}
                                    </span>
                                )
                            )}
                        </div>
                    )}

                    {message && !suspended && (
                        <p role="status" className="fixed top-1/4 inset-x-4 z-[46] pointer-events-none text-center font-pixel text-sm md:text-2xl leading-relaxed text-yellow-400 [text-shadow:3px_3px_0_#000]">
                            {message}
                        </p>
                    )}

                    {quest?.panel && !fighting && !suspended && <QuestPanel sections={quest.sections.map((s) => s.label)} onClose={closePanel} onRestart={restart} />}

                    {touch && fighting && !suspended && (
                        <div data-explore-controls className="fixed bottom-[8.25rem] right-3 z-[46] flex gap-2">
                            <HoldButton
                                label="GUARD"
                                ariaLabel="Guard"
                                onHold={(on) => gameRef.current?.setGuard(on)}
                                className="border-white text-white bg-gray-900/90 px-3"
                            />
                            <HoldButton
                                label="HIT"
                                ariaLabel="Attack"
                                onHold={(on) => on && gameRef.current?.attack()}
                                className="border-red-500 text-black bg-red-500 px-6"
                            />
                        </div>
                    )}

                    {touch && !suspended && (
                        <div data-explore-controls className="fixed bottom-14 inset-x-0 z-[46] px-3 flex items-end justify-between pointer-events-none">
                            <div className="flex gap-2 pointer-events-auto">
                                <HoldButton label="◀" ariaLabel="Move left" onHold={hold('left')} className={padButton} />
                                <HoldButton label="▶" ariaLabel="Move right" onHold={hold('right')} className={padButton} />
                            </div>
                            <div className="flex gap-2 pointer-events-auto">
                                <HoldButton label="▼" ariaLabel="Drop down" onHold={(on) => on && gameRef.current?.drop()} className={padButton} />
                                {/* A real click (not pointerdown) so opening a link counts as a user action. */}
                                <button
                                    type="button"
                                    aria-label={prompt ?? 'Use'}
                                    disabled={!prompt}
                                    onClick={() => gameRef.current?.interact()}
                                    className={`touch-manipulation select-none font-pixel text-sm py-5 px-5 border-2 pixel-corners ${prompt ? 'border-yellow-400 bg-yellow-400 text-black' : 'border-gray-700 bg-gray-900/90 text-gray-600'}`}
                                >
                                    E
                                </button>
                                <HoldButton
                                    label="▲"
                                    ariaLabel="Jump"
                                    onHold={(on) => (on ? gameRef.current?.jump() : gameRef.current?.releaseJump())}
                                    className="border-neon-green text-black bg-neon-green px-6"
                                />
                            </div>
                        </div>
                    )}
                </>,
                document.body,
            )}
        </>
    );
}
