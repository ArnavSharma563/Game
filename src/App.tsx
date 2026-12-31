import {useCallback, useEffect, useRef, useState} from 'react';
import {GameHud} from './components/GameHud';
import {Overlays} from './components/Overlays';
import {AirTrumpEngine} from './game/engine';
import {loadRecords} from './game/storage';
import {GameMode, HudSnapshot, STAGES} from './game/types';

function createInitialHud(): HudSnapshot {
  return {
    gameState: 'TITLE_MENU',
    mode: 'WHOS_THE_BEST',
    score: 0,
    stageIndex: 0,
    stageName: STAGES[0].name,
    stageSubtitle: STAGES[0].subtitle,
    stageAnnouncement: null,
    records: loadRecords(),
    isNewBest: false,
  };
}

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<AirTrumpEngine | null>(null);
  const [hud, setHud] = useState<HudSnapshot>(() => createInitialHud());

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const engine = new AirTrumpEngine(canvas, (snapshot) => {
      setHud(snapshot);
    });
    engineRef.current = engine;
    const syncSize = () => {
      const parent = canvas.parentElement;
      const w = parent?.clientWidth || window.innerWidth;
      const h = parent?.clientHeight || window.innerHeight;
      if (w > 0 && h > 0) {
        engine.resize(w, h);
      }
    };
    syncSize();
    engine.startLoop();

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => syncSize())
        : null;
    if (resizeObserver && canvas.parentElement) {
      resizeObserver.observe(canvas.parentElement);
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        const currentState = engine.getHudSnapshot().gameState;
        if (currentState === 'TITLE_MENU' || currentState === 'PAUSED') {
          return;
        }
        if (document.activeElement instanceof HTMLElement) {
          document.activeElement.blur();
        }
        e.preventDefault();
        engine.handlePrimaryAction();
      } else if (e.code === 'KeyP' || e.code === 'Escape') {
        e.preventDefault();
        engine.togglePause();
      } else if (e.code === 'KeyM') {
        e.preventDefault();
        engine.toggleMute();
      }
    };

    window.addEventListener('resize', syncSize);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      resizeObserver?.disconnect();
      window.removeEventListener('resize', syncSize);
      window.removeEventListener('keydown', handleKeyDown);
      engine.destroy();
      engineRef.current = null;
    };
  }, []);

  const handleCanvasPointerDown = useCallback(() => {
    engineRef.current?.handlePrimaryAction();
  }, []);

  const handleSelectMode = useCallback((mode: GameMode) => {
    engineRef.current?.selectModeAndReady(mode);
  }, []);

  const handleTogglePause = useCallback(() => {
    engineRef.current?.togglePause();
  }, []);

  const handleToggleMute = useCallback(() => {
    engineRef.current?.toggleMute();
  }, []);

  const handleRestart = useCallback(() => {
    engineRef.current?.restartCurrentMode();
  }, []);

  const handleReturnToTitle = useCallback(() => {
    engineRef.current?.returnToTitle();
  }, []);

  return (
    <main className="relative h-dvh w-screen overflow-hidden bg-[#0F172A]">
      <canvas
        ref={canvasRef}
        onPointerDown={handleCanvasPointerDown}
        aria-label="Impeached game canvas"
        className="block h-full w-full cursor-pointer touch-none"
      />

      <GameHud
        hud={hud}
        onTogglePause={handleTogglePause}
        onToggleMute={handleToggleMute}
        onReturnToTitle={handleReturnToTitle}
      />

      <Overlays
        hud={hud}
        onSelectMode={handleSelectMode}
        onResume={handleTogglePause}
        onRestart={handleRestart}
        onReturnToTitle={handleReturnToTitle}
      />
    </main>
  );
}
