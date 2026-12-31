import {Crown, Infinity as InfinityIcon, Play, RotateCcw} from 'lucide-react';
import {CAMPAIGN_TOTAL_OBSTACLES, GameMode, HudSnapshot} from '../game/types';

interface OverlaysProps {
  hud: HudSnapshot;
  onSelectMode: (mode: GameMode) => void;
  onResume: () => void;
  onRestart: () => void;
  onReturnToTitle: () => void;
}

export function Overlays({
  hud,
  onSelectMode,
  onResume,
  onRestart,
  onReturnToTitle,
}: OverlaysProps) {
  if (hud.gameState === 'TITLE_MENU') {
    return (
      <div className="pointer-events-none fixed inset-0 z-10 flex items-center justify-center p-4 sm:justify-end sm:pr-10 md:pr-16 lg:pr-24">
        <div className="comic-card animate-pop-in pointer-events-auto max-h-[90dvh] w-full max-w-xl overflow-y-auto rounded-2xl p-5 sm:p-8">
          <div className="mb-6">
            <p className="text-xs font-semibold text-slate-600">
              New York · White House · Silicon Valley · Cryptic AI World
            </p>
            <h1
              className="mt-1.5 text-3xl font-extrabold leading-tight tracking-tight text-[#111827] sm:text-4xl"
              style={{fontFamily: 'var(--font-display)', textWrap: 'balance'}}
            >
              Impeached
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-700 sm:text-base">
              Tap to fart-boost through towering stacks of Epstein Files across four animated
              worlds. Crash and it is instant nap time; clear all 48 stacks to claim the Golden
              Toilet.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* Playthrough Option 1: Who's the Best (48-obstacle hardcore campaign) */}
            <button
              type="button"
              onClick={() => onSelectMode('WHOS_THE_BEST')}
              className="comic-btn group flex flex-col justify-between rounded-xl bg-[#FACC15] p-4 text-left text-[#111827] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="text-lg font-extrabold tracking-tight"
                    style={{fontFamily: 'var(--font-display)'}}
                  >
                    Who&apos;s the Best
                  </span>
                  <Crown className="h-5 w-5 shrink-0" />
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-900/90 sm:text-sm">
                  Hardcore 48-stack run across all 4 stages to sit on the Golden Toilet.
                </p>
              </div>
              <div className="mt-4 flex items-center justify-between border-t-2 border-[#111827]/20 pt-3 font-mono text-xs font-bold tabular-nums">
                <span>Best: {hud.records.campaignBest} / {CAMPAIGN_TOTAL_OBSTACLES}</span>
                <span>{hud.records.campaignClears > 0 ? `${hud.records.campaignClears} Wins` : 'Start'}</span>
              </div>
            </button>

            {/* Playthrough Option 2: Unlimited */}
            <button
              type="button"
              onClick={() => onSelectMode('UNLIMITED')}
              className="comic-btn group flex flex-col justify-between rounded-xl bg-[#DC2626] p-4 text-left text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="text-lg font-extrabold tracking-tight"
                    style={{fontFamily: 'var(--font-display)'}}
                  >
                    Unlimited
                  </span>
                  <InfinityIcon className="h-5 w-5 shrink-0" />
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-red-50 sm:text-sm">
                  Endless arcade flight looping through all 4 worlds with rising speed.
                </p>
              </div>
              <div className="mt-4 flex items-center justify-between border-t-2 border-white/25 pt-3 font-mono text-xs font-bold tabular-nums">
                <span>High Score: {hud.records.unlimitedBest}</span>
                <span>Start</span>
              </div>
            </button>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-4 text-xs font-medium text-slate-600">
            <span>Controls: Space, Up Arrow, Click, or Tap to boost</span>
            <span>P to pause · M to mute</span>
          </div>
        </div>
      </div>
    );
  }

  if (hud.gameState === 'READY') {
    return (
      <div className="pointer-events-none fixed inset-x-0 bottom-24 z-10 flex justify-center px-4 sm:bottom-28">
        <div className="comic-card animate-float-gentle rounded-xl px-6 py-3.5 text-center">
          <p
            className="text-lg font-extrabold tracking-tight text-[#111827] sm:text-xl"
            style={{fontFamily: 'var(--font-display)'}}
          >
            Tap, Click, or Press Space to Boost
          </p>
          <p className="mt-0.5 text-xs font-medium text-slate-600 sm:text-sm">
            {hud.mode === 'WHOS_THE_BEST'
              ? 'Clear 12 Epstein Files stacks per stage (48 total) to reach the Golden Toilet'
              : 'Dodge Epstein Files stacks endlessly as worlds cycle every 12 points'}
          </p>
        </div>
      </div>
    );
  }

  if (hud.gameState === 'PAUSED') {
    return (
      <div className="fixed inset-0 z-20 flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-[2px]">
        <div className="comic-card animate-pop-in w-full max-w-sm rounded-2xl p-6 text-center">
          <h2
            className="text-2xl font-extrabold text-[#111827]"
            style={{fontFamily: 'var(--font-display)'}}
          >
            Game Paused
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            {hud.stageName} · Score {hud.score}
          </p>

          <div className="mt-6 flex flex-col gap-3">
            <button
              type="button"
              onClick={onResume}
              className="comic-btn flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#FACC15] px-4 text-sm font-bold text-[#111827] whitespace-nowrap"
            >
              <Play className="h-4 w-4" />
              <span>Resume</span>
            </button>
            <button
              type="button"
              onClick={onRestart}
              className="comic-btn flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-white px-4 text-sm font-bold text-[#111827] whitespace-nowrap"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Restart Run</span>
            </button>
            <button
              type="button"
              onClick={onReturnToTitle}
              className="comic-btn flex h-11 w-full items-center justify-center rounded-lg bg-slate-100 px-4 text-sm font-bold text-slate-800 whitespace-nowrap"
            >
              Main Menu
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (hud.gameState === 'GAME_OVER_SLEEP') {
    const isDarkStage = hud.stageIndex === 3;
    const modeBest =
      hud.mode === 'WHOS_THE_BEST' ? hud.records.campaignBest : hud.records.unlimitedBest;

    return (
      <div className="pointer-events-none fixed inset-0 z-10 flex items-start justify-center px-4 pt-16 sm:pt-24">
        <div
          className={`animate-pop-in pointer-events-auto max-h-[82dvh] w-full max-w-md overflow-y-auto rounded-2xl p-5 sm:p-6 ${
            isDarkStage ? 'comic-card-dark text-[#DCFCE7]' : 'comic-card text-[#111827]'
          }`}
        >
          <div className="flex items-baseline justify-between gap-4">
            <h2
              className="text-2xl font-extrabold tracking-tight sm:text-3xl"
              style={{fontFamily: 'var(--font-display)'}}
            >
              Fast Asleep!
            </h2>
            <span
              className={`font-mono text-xs font-bold ${
                isDarkStage ? 'text-[#4ADE80]' : 'text-red-600'
              }`}
            >
              {hud.isNewBest ? 'New Best' : 'Zzz...'}
            </span>
          </div>
          <p className={`mt-1 text-sm ${isDarkStage ? 'text-emerald-200/80' : 'text-slate-600'}`}>
            Crashed in {hud.stageName}. He is out cold and snoring.
          </p>

          <div
            className={`mt-5 grid grid-cols-2 gap-4 border-y py-4 font-mono tabular-nums ${
              isDarkStage ? 'border-emerald-900' : 'border-slate-200'
            }`}
          >
            <div>
              <div className={`text-xs ${isDarkStage ? 'text-emerald-300/70' : 'text-slate-500'}`}>
                Run Score
              </div>
              <div className="mt-0.5 text-2xl font-bold">
                {hud.score}
                {hud.mode === 'WHOS_THE_BEST' ? ` / ${CAMPAIGN_TOTAL_OBSTACLES}` : ''}
              </div>
            </div>
            <div>
              <div className={`text-xs ${isDarkStage ? 'text-emerald-300/70' : 'text-slate-500'}`}>
                Personal Best
              </div>
              <div className="mt-0.5 text-2xl font-bold">
                {modeBest}
                {hud.mode === 'WHOS_THE_BEST' ? ` / ${CAMPAIGN_TOTAL_OBSTACLES}` : ''}
              </div>
            </div>
          </div>

          <div className="mt-5 flex items-center gap-3">
            <button
              type="button"
              onClick={onRestart}
              className="comic-btn flex h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-[#FACC15] px-4 text-sm font-bold text-[#111827] whitespace-nowrap"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Play Again</span>
            </button>
            <button
              type="button"
              onClick={onReturnToTitle}
              className="comic-btn flex h-11 items-center justify-center rounded-lg bg-[#FFFDF7] px-4 text-sm font-bold text-[#111827] whitespace-nowrap"
            >
              Main Menu
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (hud.gameState === 'VICTORY_GOLDEN_TOILET') {
    return (
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-10 flex justify-center p-4 sm:pb-6">
        <div className="comic-card animate-pop-in pointer-events-auto flex w-full max-w-2xl flex-col items-center justify-between gap-4 rounded-2xl px-6 py-4 sm:flex-row">
          <div className="text-center sm:text-left">
            <div className="text-xs font-semibold text-amber-700">
              Who&apos;s the Best Complete · 48 / 48 Epstein Files Cleared
            </div>
            <h2
              className="mt-0.5 text-xl font-extrabold text-[#111827] sm:text-2xl"
              style={{fontFamily: 'var(--font-display)'}}
            >
              Champion of the Golden Toilet
            </h2>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onRestart}
              className="comic-btn flex h-11 items-center gap-2 rounded-lg bg-[#FACC15] px-4 text-sm font-bold text-[#111827] whitespace-nowrap"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Play Again</span>
            </button>
            <button
              type="button"
              onClick={() => onSelectMode('UNLIMITED')}
              className="comic-btn flex h-11 items-center gap-2 rounded-lg bg-[#DC2626] px-4 text-sm font-bold text-white whitespace-nowrap"
            >
              <InfinityIcon className="h-4 w-4" />
              <span>Try Unlimited</span>
            </button>
            <button
              type="button"
              onClick={onReturnToTitle}
              className="comic-btn flex h-11 items-center rounded-lg bg-slate-100 px-4 text-sm font-bold text-[#111827] whitespace-nowrap"
            >
              Main Menu
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
