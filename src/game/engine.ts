import {gameAudio} from './audio';
import {
  drawDiaperTrump,
  drawFartParticles,
  drawGoldenToiletVictoryScene,
  drawPaperStackObstacle,
  drawSleepZParticles,
} from './drawEntities';
import {
  createInitialBirds,
  createInitialCodeMatrix,
  drawGroundStrip,
  drawScenery,
  SceneryState,
  updateAmbientScenery,
} from './drawScenery';
import {loadRecords, saveRecords} from './storage';
import {
  CAMPAIGN_TOTAL_OBSTACLES,
  ConfettiParticle,
  FartParticle,
  GameMode,
  GameState,
  HudSnapshot,
  OBSTACLES_PER_STAGE,
  PaperStackObstacle,
  PlayerEntity,
  SavedRecords,
  SleepZParticle,
  StageIndex,
  STAGES,
} from './types';

export class AirTrumpEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private onHudChange: (snapshot: HudSnapshot) => void;

  private width = 1280;
  private height = 720;
  private groundY = 650;

  private rafId: number | null = null;
  private lastTimestamp = 0;

  private gameState: GameState = 'TITLE_MENU';
  private mode: GameMode = 'WHOS_THE_BEST';
  private score = 0;
  private isNewBest = false;
  private records: SavedRecords;

  private stageIndex: StageIndex = 0;
  private prevStageIndex: StageIndex | null = null;
  private transitionAlpha = 1;
  private stageAnnouncement: string | null = null;
  private stageAnnouncementTimer = 0;

  private player: PlayerEntity;
  private obstacles: PaperStackObstacle[] = [];
  private nextObstacleId = 1;
  private spawnedCount = 0;
  private distanceSinceLastSpawn = 0;

  private fartParticles: FartParticle[] = [];
  private sleepZParticles: SleepZParticle[] = [];
  private confetti: ConfettiParticle[] = [];
  private sleepZTimer = 0;
  private titlePuffTimer = 0;
  private shakeTimer = 0;
  private victoryProgress = 0;
  private endStateGuardTimer = 0;

  private scenery: SceneryState;

  constructor(canvas: HTMLCanvasElement, onHudChange: (snapshot: HudSnapshot) => void) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('Could not initialize 2D canvas context');
    }
    this.ctx = context;
    this.onHudChange = onHudChange;

    this.records = loadRecords();
    gameAudio.setMuted(this.records.muted);

    this.scenery = {
      scrollX: 0,
      time: 0,
      birds: [],
      codeColumns: [],
      codeTickers: [],
    };

    this.player = this.createDefaultPlayer();
    this.resize(window.innerWidth, window.innerHeight);
    this.emitHud();
  }

  private createDefaultPlayer(): PlayerEntity {
    return {
      x: Math.round(this.width * 0.28),
      y: Math.round(this.groundY * 0.44),
      vy: 0,
      rotation: 0,
      radius: 17,
      boostTimer: 0,
      pose: 'fly',
      sleepProgress: 0,
      bobPhase: 0,
    };
  }

  public startLoop(): void {
    if (this.rafId !== null) return;
    this.lastTimestamp = performance.now();
    this.render();
    const tick = (now: number) => {
      this.rafId = window.requestAnimationFrame(tick);
      const rawDt = (now - this.lastTimestamp) / 1000;
      this.lastTimestamp = now;
      const dt = Math.max(0, Math.min(rawDt, 0.05)); // clamp negative first-frame or tab-switch dt
      this.update(dt);
      this.render();
    };
    this.rafId = window.requestAnimationFrame(tick);
  }

  public destroy(): void {
    if (this.rafId !== null) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    gameAudio.stopSnoring();
  }

  public resize(width: number, height: number): void {
    this.width = Math.max(320, width);
    this.height = Math.max(420, height);
    const groundH = Math.max(58, Math.min(82, Math.round(this.height * 0.1)));
    this.groundY = this.height - groundH;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(this.width * dpr);
    this.canvas.height = Math.round(this.height * dpr);
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Keep player horizontally framed cleanly
    this.player.x = Math.round(
      this.gameState === 'TITLE_MENU' ? this.width * 0.2 : Math.min(340, this.width * 0.27)
    );
    if (this.gameState === 'TITLE_MENU' || this.gameState === 'READY') {
      this.player.y = Math.round(this.groundY * 0.44);
    } else if (this.player.y > this.groundY - 22) {
      this.player.y = this.groundY - 22;
    }

    const matrix = createInitialCodeMatrix(this.width, this.height);
    this.scenery.codeColumns = matrix.columns;
    this.scenery.codeTickers = matrix.tickers;
    if (this.scenery.birds.length === 0) {
      this.scenery.birds = createInitialBirds(this.width, this.height);
    }
  }

  public getHudSnapshot(): HudSnapshot {
    const stageDef = STAGES[this.stageIndex];
    return {
      gameState: this.gameState,
      mode: this.mode,
      score: this.score,
      stageIndex: this.stageIndex,
      stageName: stageDef.name,
      stageSubtitle: stageDef.subtitle,
      stageAnnouncement: this.stageAnnouncement,
      records: {...this.records},
      isNewBest: this.isNewBest,
    };
  }

  private emitHud(): void {
    this.onHudChange(this.getHudSnapshot());
  }

  public toggleMute(): void {
    this.records = {
      ...this.records,
      muted: !this.records.muted,
    };
    gameAudio.setMuted(this.records.muted);
    saveRecords(this.records);
    this.emitHud();
  }

  public selectModeAndReady(mode: GameMode): void {
    gameAudio.unlock();
    gameAudio.stopSnoring();
    this.mode = mode;
    this.resetRunState();
    this.gameState = 'READY';
    this.emitHud();
  }

  public restartCurrentMode(): void {
    this.selectModeAndReady(this.mode);
  }

  public returnToTitle(): void {
    gameAudio.stopSnoring();
    this.resetRunState();
    this.gameState = 'TITLE_MENU';
    this.player.x = Math.round(this.width * 0.2);
    this.emitHud();
  }

  public togglePause(): void {
    if (this.gameState === 'PLAYING') {
      this.gameState = 'PAUSED';
      this.emitHud();
    } else if (this.gameState === 'PAUSED') {
      this.gameState = 'PLAYING';
      this.lastTimestamp = performance.now();
      this.emitHud();
    }
  }

  public handlePrimaryAction(): void {
    gameAudio.unlock();
    if (this.gameState === 'READY') {
      this.gameState = 'PLAYING';
      this.performFartBoost();
      this.emitHud();
    } else if (this.gameState === 'PLAYING') {
      this.performFartBoost();
    } else if (
      (this.gameState === 'GAME_OVER_SLEEP' || this.gameState === 'VICTORY_GOLDEN_TOILET') &&
      this.endStateGuardTimer <= 0
    ) {
      this.restartCurrentMode();
    }
  }

  private resetRunState(): void {
    this.score = 0;
    this.isNewBest = false;
    this.stageIndex = 0;
    this.prevStageIndex = null;
    this.transitionAlpha = 1;
    this.stageAnnouncement = null;
    this.stageAnnouncementTimer = 0;

    this.obstacles = [];
    this.nextObstacleId = 1;
    this.spawnedCount = 0;
    this.distanceSinceLastSpawn = 0;

    this.fartParticles = [];
    this.sleepZParticles = [];
    this.confetti = [];
    this.sleepZTimer = 0;
    this.shakeTimer = 0;
    this.victoryProgress = 0;
    this.endStateGuardTimer = 0;

    this.player = this.createDefaultPlayer();
    this.player.x = Math.round(Math.min(340, this.width * 0.27));
    this.player.y = Math.round(this.groundY * 0.44);
  }

  private performFartBoost(): void {
    const playH = this.groundY;
    this.player.vy = -playH * 0.63;
    this.player.boostTimer = 0.22;
    this.player.pose = 'boost';
    this.spawnFartBurst(this.player.x - 16, this.player.y + 18, 7);
    gameAudio.playFart();
  }

  private spawnFartBurst(originX: number, originY: number, count: number): void {
    const palette = ['#BEF264', '#A3E635', '#84CC16', '#D9F99D'];
    for (let i = 0; i < count; i++) {
      const angle = Math.PI * 0.72 + (Math.random() - 0.5) * 0.95;
      const speed = 75 + Math.random() * 145;
      const isStink = i === count - 1 && Math.random() > 0.35;
      const maxLife = 0.42 + Math.random() * 0.28;
      this.fartParticles.push({
        x: originX + (Math.random() - 0.5) * 8,
        y: originY + (Math.random() - 0.5) * 8,
        vx: Math.cos(angle) * speed - 40,
        vy: Math.sin(angle) * speed + 20,
        radius: 6 + Math.random() * 6,
        maxRadius: 17 + Math.random() * 14,
        life: maxLife,
        maxLife,
        color: palette[Math.floor(Math.random() * palette.length)],
        rotation: Math.random() * Math.PI * 2,
        isStinkLine: isStink,
      });
    }
  }

  private spawnSleepZ(): void {
    this.sleepZParticles.push({
      x: this.player.x - 18 + (Math.random() - 0.5) * 12,
      y: this.player.y - 18,
      vx: -8 + Math.random() * 16,
      vy: -36 - Math.random() * 20,
      size: 16 + Math.random() * 13,
      life: 1.9,
      maxLife: 1.9,
      wobbleOffset: Math.random() * Math.PI * 2,
    });
  }

  private spawnVictoryConfetti(): void {
    const colors = ['#FACC15', '#DC2626', '#FFFFFF', '#2563EB', '#F59E0B'];
    for (let i = 0; i < 90; i++) {
      this.confetti.push({
        x: Math.random() * this.width,
        y: -20 - Math.random() * this.height * 0.8,
        vx: (Math.random() - 0.5) * 90,
        vy: 90 + Math.random() * 150,
        size: 8 + Math.random() * 7,
        color: colors[i % colors.length],
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 8,
      });
    }
  }

  private getCurrentSpeed(): number {
    const baseSpeed = Math.max(215, Math.min(280, this.width * 0.205));
    const stageMul = STAGES[this.stageIndex].speedMultiplier;
    if (this.mode === 'UNLIMITED') {
      const loopTier = Math.floor(this.score / CAMPAIGN_TOTAL_OBSTACLES);
      const extraLoopBoost = Math.min(0.24, loopTier * 0.08);
      return baseSpeed * (stageMul + extraLoopBoost);
    }
    return baseSpeed * stageMul;
  }

  private spawnNextObstacle(): void {
    if (this.mode === 'WHOS_THE_BEST' && this.spawnedCount >= CAMPAIGN_TOTAL_OBSTACLES) {
      return;
    }

    this.spawnedCount++;
    const ordinal = this.spawnedCount;
    const obstacleStageIdx = (Math.floor((ordinal - 1) / OBSTACLES_PER_STAGE) % 4) as StageIndex;
    const stageDef = STAGES[obstacleStageIdx];

    const obsWidth = Math.max(76, Math.min(92, Math.round(this.width * 0.072)));
    const gapHeight = Math.max(152, Math.min(216, Math.round(this.groundY * stageDef.gapRatio)));

    const minCenterY = Math.max(105, gapHeight * 0.5 + 64);
    const maxCenterY = this.groundY - gapHeight * 0.5 - 64;
    let gapY = minCenterY + Math.random() * Math.max(20, maxCenterY - minCenterY);

    // Prevent impossible vertical jumps between consecutive stacks
    const prev = this.obstacles[this.obstacles.length - 1];
    if (prev) {
      const maxDelta = this.groundY * 0.34;
      gapY = Math.max(prev.gapY - maxDelta, Math.min(prev.gapY + maxDelta, gapY));
      gapY = Math.max(minCenterY, Math.min(maxCenterY, gapY));
    }

    this.obstacles.push({
      id: this.nextObstacleId++,
      x: this.width + obsWidth + 24,
      width: obsWidth,
      gapY,
      gapHeight,
      passed: false,
      seed: ordinal * 19.31 + Math.random() * 10,
      ordinal,
    });
  }

  private triggerCrash(): void {
    if (this.gameState !== 'PLAYING') return;
    this.gameState = 'GAME_OVER_SLEEP';
    this.player.pose = 'sleep';
    this.player.vy = -80;
    this.shakeTimer = 0.28;
    this.endStateGuardTimer = 0.55;
    this.sleepZTimer = 0.15;

    gameAudio.playCrash();
    gameAudio.startSnoring();

    // Update high score records
    let updated = false;
    if (this.mode === 'UNLIMITED') {
      if (this.score > this.records.unlimitedBest) {
        this.records = {...this.records, unlimitedBest: this.score};
        this.isNewBest = true;
        updated = true;
      }
    } else {
      if (this.score > this.records.campaignBest) {
        this.records = {...this.records, campaignBest: this.score};
        this.isNewBest = true;
        updated = true;
      }
    }
    if (updated) {
      saveRecords(this.records);
    }
    this.emitHud();
  }

  private triggerVictory(): void {
    if (this.gameState !== 'PLAYING') return;
    this.gameState = 'VICTORY_GOLDEN_TOILET';
    this.player.pose = 'throne';
    this.victoryProgress = 0;
    this.endStateGuardTimer = 0.8;
    this.obstacles = [];
    this.spawnVictoryConfetti();
    gameAudio.playVictoryFanfare();

    const wasNewBest = this.records.campaignBest < CAMPAIGN_TOTAL_OBSTACLES;
    this.isNewBest = wasNewBest;
    this.records = {
      ...this.records,
      campaignBest: CAMPAIGN_TOTAL_OBSTACLES,
      campaignClears: this.records.campaignClears + 1,
    };
    saveRecords(this.records);
    this.emitHud();
  }

  private checkStageProgression(): void {
    const newStageIndex = (Math.floor(this.score / OBSTACLES_PER_STAGE) % 4) as StageIndex;
    if (newStageIndex !== this.stageIndex) {
      this.prevStageIndex = this.stageIndex;
      this.stageIndex = newStageIndex;
      this.transitionAlpha = 0;
      const stage = STAGES[newStageIndex];
      this.stageAnnouncement = `Stage ${newStageIndex + 1}: ${stage.name}`;
      this.stageAnnouncementTimer = 2.6;
      gameAudio.playStageChange();
    }
  }

  private update(dt: number): void {
    if (this.gameState === 'PAUSED') return;

    this.scenery.time += dt;
    if (this.shakeTimer > 0) {
      this.shakeTimer = Math.max(0, this.shakeTimer - dt);
    }
    if (this.endStateGuardTimer > 0) {
      this.endStateGuardTimer = Math.max(0, this.endStateGuardTimer - dt);
    }

    // Smooth cross-fade between stages
    if (this.transitionAlpha < 1) {
      this.transitionAlpha = Math.min(1, this.transitionAlpha + dt * 0.85);
      if (this.transitionAlpha >= 1) {
        this.prevStageIndex = null;
      }
    }

    // Clear stage announcement toast cleanly
    if (this.stageAnnouncementTimer > 0) {
      this.stageAnnouncementTimer -= dt;
      if (this.stageAnnouncementTimer <= 0 && this.stageAnnouncement !== null) {
        this.stageAnnouncement = null;
        this.emitHud();
      }
    }

    // Update ambient sky birds and Stage 4 green code rain
    updateAmbientScenery(
      this.scenery,
      dt,
      this.width,
      this.height,
      this.stageIndex,
      this.prevStageIndex
    );

    // Update fart puff particles
    for (let i = this.fartParticles.length - 1; i >= 0; i--) {
      const p = this.fartParticles[i];
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.96;
      p.vy *= 0.96;
      if (p.life <= 0) {
        this.fartParticles.splice(i, 1);
      }
    }

    if (this.gameState === 'TITLE_MENU') {
      this.scenery.scrollX += 85 * dt;
      this.player.bobPhase += dt * 3.2;
      this.player.y = this.groundY * 0.45 + Math.sin(this.player.bobPhase) * 14;
      this.player.rotation = Math.cos(this.player.bobPhase) * 0.08;

      this.titlePuffTimer -= dt;
      if (this.titlePuffTimer <= 0) {
        this.titlePuffTimer = 1.65;
        this.player.boostTimer = 0.2;
        this.spawnFartBurst(this.player.x - 16, this.player.y + 18, 4);
      }
      if (this.player.boostTimer > 0) {
        this.player.boostTimer = Math.max(0, this.player.boostTimer - dt);
        this.player.pose = this.player.boostTimer > 0 ? 'boost' : 'fly';
      }
      return;
    }

    if (this.gameState === 'READY') {
      this.scenery.scrollX += 110 * dt;
      this.player.bobPhase += dt * 4.2;
      this.player.y = this.groundY * 0.44 + Math.sin(this.player.bobPhase) * 11;
      this.player.rotation = Math.cos(this.player.bobPhase) * 0.07;
      return;
    }

    if (this.gameState === 'PLAYING') {
      const speed = this.getCurrentSpeed();
      this.scenery.scrollX += speed * dt;

      // Player flight physics
      const gravity = this.groundY * 2.05;
      const maxFall = this.groundY * 0.9;
      this.player.vy = Math.min(maxFall, this.player.vy + gravity * dt);
      this.player.y += this.player.vy * dt;

      // Ceiling soft clamp so player can't fly over obstacles
      if (this.player.y < 26) {
        this.player.y = 26;
        if (this.player.vy < 0) this.player.vy = 0;
      }

      // Expressive pitch rotation matching vertical velocity
      const targetRot = Math.max(-0.42, Math.min(0.85, (this.player.vy / (this.groundY * 0.72)) * 0.75));
      this.player.rotation += (targetRot - this.player.rotation) * Math.min(1, dt * 12);

      if (this.player.boostTimer > 0) {
        this.player.boostTimer = Math.max(0, this.player.boostTimer - dt);
        if (this.player.boostTimer <= 0) {
          this.player.pose = 'fly';
        }
      }

      // Spawn Epstein Files paper stacks
      const spawnIntervalPx = Math.max(290, Math.min(365, this.width * 0.275));
      this.distanceSinceLastSpawn += speed * dt;
      if (this.obstacles.length === 0 && this.distanceSinceLastSpawn > 90) {
        this.spawnNextObstacle();
        this.distanceSinceLastSpawn = 0;
      } else if (this.distanceSinceLastSpawn >= spawnIntervalPx) {
        this.spawnNextObstacle();
        this.distanceSinceLastSpawn = 0;
      }

      // Move obstacles, check scoring & collisions
      for (let i = this.obstacles.length - 1; i >= 0; i--) {
        const obs = this.obstacles[i];
        obs.x -= speed * dt;

        // Score point upon clearing center of stack
        if (!obs.passed && obs.x + obs.width * 0.5 < this.player.x) {
          obs.passed = true;
          this.score++;

          if (this.mode === 'WHOS_THE_BEST' && this.score >= CAMPAIGN_TOTAL_OBSTACLES) {
            this.triggerVictory();
            return;
          }

          gameAudio.playScore();
          this.checkStageProgression();
          this.emitHud();
        }

        // Remove off-screen stacks
        if (obs.x + obs.width < -30) {
          this.obstacles.splice(i, 1);
          continue;
        }

        // Fair circle-vs-rect collision against top & bottom stacks
        if (this.checkObstacleCollision(obs)) {
          this.triggerCrash();
          return;
        }
      }

      // Ground collision
      if (this.player.y + this.player.radius >= this.groundY - 2) {
        this.player.y = this.groundY - 22;
        this.triggerCrash();
      }
      return;
    }

    if (this.gameState === 'GAME_OVER_SLEEP') {
      // Gently drop onto sleeping rest spot on the ground
      const restY = this.groundY - 22;
      if (this.player.y < restY) {
        this.player.vy += this.groundY * 1.6 * dt;
        this.player.y = Math.min(restY, this.player.y + this.player.vy * dt);
      }

      // Continuously emit floating cartoon "Z" bubbles while sleeping
      this.sleepZTimer -= dt;
      if (this.sleepZTimer <= 0) {
        this.sleepZTimer = 0.68;
        this.spawnSleepZ();
      }

      for (let i = this.sleepZParticles.length - 1; i >= 0; i--) {
        const z = this.sleepZParticles[i];
        z.life -= dt;
        z.x += z.vx * dt;
        z.y += z.vy * dt;
        if (z.life <= 0) {
          this.sleepZParticles.splice(i, 1);
        }
      }
      return;
    }

    if (this.gameState === 'VICTORY_GOLDEN_TOILET') {
      this.victoryProgress = Math.min(1, this.victoryProgress + dt * 1.15);
      for (const c of this.confetti) {
        c.x += c.vx * dt;
        c.y += c.vy * dt;
        c.rotation += c.vRot * dt;
        if (c.y > this.height + 20) {
          c.y = -20;
          c.x = Math.random() * this.width;
        }
      }
    }
  }

  private checkObstacleCollision(obs: PaperStackObstacle): boolean {
    const px = this.player.x;
    const py = this.player.y;
    const r = this.player.radius;

    // Quick horizontal reject
    if (px + r < obs.x - 4 || px - r > obs.x + obs.width + 4) {
      return false;
    }

    const topBottomY = obs.gapY - obs.gapHeight / 2;
    const bottomTopY = obs.gapY + obs.gapHeight / 2;

    if (py - r < topBottomY || py + r > bottomTopY) {
      return true;
    }
    return false;
  }

  private render(): void {
    const ctx = this.ctx;
    ctx.save();

    // Brief comedic impact camera shake on crash
    if (this.shakeTimer > 0) {
      const intensity = (this.shakeTimer / 0.28) * 10;
      ctx.translate(
        (Math.random() - 0.5) * intensity * 2,
        (Math.random() - 0.5) * intensity * 2
      );
    }

    // 1. Animated multi-layer scenery (with cross-fade on stage change)
    drawScenery(
      ctx,
      this.width,
      this.height,
      this.groundY,
      this.scenery,
      this.stageIndex,
      this.prevStageIndex,
      this.transitionAlpha
    );

    // 2. Epstein Files paper stack obstacles
    for (const obs of this.obstacles) {
      drawPaperStackObstacle(ctx, obs, this.groundY, this.stageIndex);
    }

    // 3. Scrolling ground strip
    drawGroundStrip(
      ctx,
      this.width,
      this.height,
      this.groundY,
      this.scenery.scrollX,
      this.stageIndex
    );

    // 4. Victory Golden Toilet Scene OR Active Character & Fart/Sleep FX
    if (this.gameState === 'VICTORY_GOLDEN_TOILET') {
      drawGoldenToiletVictoryScene(
        ctx,
        this.width,
        this.height,
        this.groundY,
        this.scenery.time,
        this.victoryProgress,
        this.confetti
      );
    } else {
      drawFartParticles(ctx, this.fartParticles);
      drawDiaperTrump(ctx, this.player, this.scenery.time, 1.05);
      if (this.gameState === 'GAME_OVER_SLEEP') {
        drawSleepZParticles(ctx, this.sleepZParticles);
      }
    }

    ctx.restore();
  }
}
