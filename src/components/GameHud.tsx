import {Home, Pause, Play, Volume2, VolumeX} from 'lucide-react';
import {CAMPAIGN_TOTAL_OBSTACLES, HudSnapshot} from '../game/types';

interface GameHudProps {
  hud: HudSnapshot;
  onTogglePause: () => void;
  onToggleMute: () => void;
  onReturnToTitle: () => void;
}

export function GameHud({
  hud,
  onTogglePause,
  onToggleMute,
  onReturnToTitle,
}: GameHudProps) {
  const isDarkStage = hud.stageIndex === 3;
  const isTitle = hud.gameState === 'TITLE_MENU';

  if (isTitle) {
    return (
      <div className="pointer-events-none fixed inset-x-0 top-0 z-20 flex items-center justify-end p-4 sm:p-6">
        <button
          type="button"
          onClick={onToggleMute}
          aria-label={hud.records.muted ? 'Unmute audio' : 'Mute audio'}
          className="comic-btn pointer-events-auto flex h-11 items-center gap-2 rounded-lg bg-[#FFFDF7] px-4 text-sm font-semibold text-[#111827] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
        >
          {hud.records.muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          <span>{hud.records.muted ? 'Sound Off' : 'Sound On'}</span>
        </button>
      </div>
    );
  }

  const progressPct =
    hud.mode === 'WHOS_THE_BEST'
      ? Math.min(100, Math.round((hud.score / CAMPAIGN_TOTAL_OBSTACLES) * 100))
      : 0;

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-20 flex flex-col items-center px-4 pt-3 sm:px-6 sm:pt-4">
      <div className="flex w-full max-w-6xl items-center justify-between gap-4">
        {/* Left: Stage Metadata (clean unboxed text) */}
        <div
          className={`flex flex-col rounded-lg border-2 px-3.5 py-2 ${
            isDarkStage
              ? 'border-[#22C55E] bg-[#051109]/90 text-[#DCFCE7]'
              : 'border-[#111827] bg-[#FFFDF7]/95 text-[#111827]'
          }`}
        >
          <div className="flex items-center gap-2 text-xs font-semibold opacity-80">
            <span>{hud.mode === 'WHOS_THE_BEST' ? "Who's the Best" : 'Unlimited'}</span>
            <span aria-hidden="true">·</span>
            <span>Stage {hud.stageIndex + 1} of 4</span>
          </div>
          <div
            className="text-sm font-bold tracking-tight sm:text-base"
            style={{fontFamily: 'var(--font-display)'}}
          >
            {hud.stageName}
          </div>
        </div>

        {/* Center: Tabular Score & Campaign Progress */}
        <div
          className={`flex flex-col items-center rounded-lg border-2 px-5 py-1.5 ${
            isDarkStage
              ? 'border-[#22C55E] bg-[#051109]/90 text-[#4ADE80]'
              : 'border-[#111827] bg-[#FFFDF7]/95 text-[#111827]'
          }`}
        >
          <div className="flex items-baseline gap-1.5 font-mono tabular-nums">
            <span className="text-2xl font-bold leading-none sm:text-3xl">{hud.score}</span>
            {hud.mode === 'WHOS_THE_BEST' && (
              <span className="text-xs font-bold opacity-70 sm:text-sm">
                / {CAMPAIGN_TOTAL_OBSTACLES}
              </span>
            )}
          </div>
          {hud.mode === 'WHOS_THE_BEST' && (
            <div
              className={`mt-1.5 h-1.5 w-28 overflow-hidden rounded-full sm:w-36 ${
                isDarkStage ? 'bg-[#14532D]' : 'bg-slate-200'
              }`}
              role="progressbar"
              aria-valuenow={hud.score}
              aria-valuemin={0}
              aria-valuemax={CAMPAIGN_TOTAL_OBSTACLES}
              aria-label="Campaign progress toward Golden Toilet"
            >
              <div
                className={`h-full transition-transform duration-150 ${
                  isDarkStage ? 'bg-[#4ADE80]' : 'bg-[#F59E0B]'
                }`}
                style={{width: `${progressPct}%`}}
              />
            </div>
          )}
        </div>

        {/* Right: Single-Line Controls */}
        <div className="pointer-events-auto flex items-center gap-2 shrink-0">
          {(hud.gameState === 'PLAYING' || hud.gameState === 'PAUSED') && (
            <button
              type="button"
              onClick={onTogglePause}
              aria-label={hud.gameState === 'PAUSED' ? 'Resume game' : 'Pause game'}
              className={`comic-btn flex h-10 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold whitespace-nowrap shrink-0 sm:h-11 sm:px-3.5 sm:text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 ${
                isDarkStage
                  ? 'border-[#22C55E] bg-[#051109] text-[#DCFCE7]'
                  : 'bg-[#FFFDF7] text-[#111827]'
              }`}
            >
              {hud.gameState === 'PAUSED' ? (
                <Play className="h-4 w-4" />
              ) : (
                <Pause className="h-4 w-4" />
              )}
              <span className="hidden sm:inline">
                {hud.gameState === 'PAUSED' ? 'Resume' : 'Pause'}
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={hud.records.muted ? 'Unmute audio' : 'Mute audio'}
            className={`comic-btn flex h-10 w-10 items-center justify-center rounded-lg shrink-0 sm:h-11 sm:w-11 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 ${
              isDarkStage
                ? 'border-[#22C55E] bg-[#051109] text-[#DCFCE7]'
                : 'bg-[#FFFDF7] text-[#111827]'
            }`}
          >
            {hud.records.muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={onReturnToTitle}
            aria-label="Return to main menu"
            className={`comic-btn flex h-10 w-10 items-center justify-center rounded-lg shrink-0 sm:h-11 sm:w-11 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 ${
              isDarkStage
                ? 'border-[#22C55E] bg-[#051109] text-[#DCFCE7]'
                : 'bg-[#FFFDF7] text-[#111827]'
            }`}
          >
            <Home className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Non-blocking Stage Transition Announcement */}
      {hud.stageAnnouncement && hud.gameState === 'PLAYING' && (
        <div
          className={`animate-pop-in mt-4 rounded-lg border-2 px-5 py-2 text-center shadow-md ${
            isDarkStage
              ? 'border-[#22C55E] bg-[#030607]/95 text-[#4ADE80]'
              : 'border-[#111827] bg-[#FACC15] text-[#111827]'
          }`}
        >
          <p
            className="text-base font-extrabold tracking-tight sm:text-lg"
            style={{fontFamily: 'var(--font-display)'}}
          >
            {hud.stageAnnouncement}
          </p>
        </div>
      )}
    </header>
  );
}
