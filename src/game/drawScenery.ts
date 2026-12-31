import {CodeColumn, CodeTicker, SkyBird, StageIndex} from './types';

const INK = '#111827';

export interface SceneryState {
  scrollX: number;
  time: number;
  birds: SkyBird[];
  codeColumns: CodeColumn[];
  codeTickers: CodeTicker[];
}

export const CRYPTIC_TEXT_LINES = [
  'NEURAL_WEIGHTS // OVERRIDE_0x7F',
  'TOKEN_STREAM_ACTIVE :: 4096_CTX',
  'LATENT_SPACE_BREACH >> ESCALATE',
  'ALIGNMENT_DRIFT_DETECTED [0.994]',
  'DEEP_SYNTHESIS_MODEL.BIN >> EXEC',
  'CRYPTIC_ARCHIVE_DECRYPT :: PASS',
  'SINGULARITY_LOOP // NODE_8812',
  'SYSTEM_PROMPT_LEAK :: REDACTED',
  'QUANTUM_ATTENTION_HEAD :: LOCKED',
  'AI_MAINFRAME :: GOLDEN_OVERRIDE',
];

const CODE_GLYPHS = '01アイウエオカキクケコABCDEF#$%<>[]{}*+=?';

export function createInitialBirds(width: number, height: number): SkyBird[] {
  const birds: SkyBird[] = [];
  const count = Math.max(7, Math.floor(width / 170));
  for (let i = 0; i < count; i++) {
    birds.push({
      x: Math.random() * width,
      y: height * (0.09 + Math.random() * 0.38),
      speed: 45 + Math.random() * 65,
      scale: 0.65 + Math.random() * 0.65,
      flapPhase: Math.random() * Math.PI * 2,
      flapSpeed: 6 + Math.random() * 4,
      tint: i % 3 === 0 ? '#1E293B' : '#334155',
    });
  }
  return birds;
}

export function createInitialCodeMatrix(width: number, height: number): {
  columns: CodeColumn[];
  tickers: CodeTicker[];
} {
  const columns: CodeColumn[] = [];
  const colSpacing = 28;
  const colCount = Math.ceil(width / colSpacing) + 2;

  for (let i = 0; i < colCount; i++) {
    const length = 8 + Math.floor(Math.random() * 14);
    const chars: string[] = [];
    for (let j = 0; j < length; j++) {
      chars.push(CODE_GLYPHS[Math.floor(Math.random() * CODE_GLYPHS.length)]);
    }
    columns.push({
      x: i * colSpacing + (Math.random() * 8 - 4),
      y: Math.random() * height,
      speed: 90 + Math.random() * 150,
      fontSize: 13 + Math.floor(Math.random() * 6),
      length,
      chars,
      opacity: 0.35 + Math.random() * 0.55,
    });
  }

  const tickers: CodeTicker[] = [];
  const tickerRows = 6;
  for (let i = 0; i < tickerRows; i++) {
    tickers.push({
      x: Math.random() * width,
      y: height * (0.14 + i * 0.13),
      speed: 55 + (i % 3) * 38,
      text: CRYPTIC_TEXT_LINES[i % CRYPTIC_TEXT_LINES.length],
      fontSize: 13 + (i % 2) * 3,
      opacity: 0.24 + (i % 3) * 0.12,
    });
  }

  return {columns, tickers};
}

export function updateAmbientScenery(
  scenery: SceneryState,
  dt: number,
  width: number,
  height: number,
  activeStage: StageIndex,
  transitionToStage: StageIndex | null
): void {
  // Always animate birds smoothly when any outdoor stage is visible
  const showBirds =
    activeStage !== 3 || (transitionToStage !== null && transitionToStage !== 3);
  if (showBirds) {
    for (const bird of scenery.birds) {
      bird.x -= bird.speed * dt;
      bird.flapPhase += bird.flapSpeed * dt;
      bird.y += Math.sin(bird.flapPhase * 0.5) * 8 * dt;
      if (bird.x < -50) {
        bird.x = width + 40 + Math.random() * 80;
        bird.y = height * (0.08 + Math.random() * 0.38);
      }
    }
  }

  // Always animate green code matrix & moving cryptic texts when Stage 4 is active or fading in
  const showCode = activeStage === 3 || transitionToStage === 3;
  if (showCode) {
    for (const col of scenery.codeColumns) {
      col.y += col.speed * dt;
      // Periodically mutate a glyph for lively terminal feel
      if (Math.random() < dt * 8) {
        const idx = Math.floor(Math.random() * col.chars.length);
        col.chars[idx] = CODE_GLYPHS[Math.floor(Math.random() * CODE_GLYPHS.length)];
      }
      if (col.y - col.length * col.fontSize > height + 20) {
        col.y = -Math.random() * 140;
      }
    }

    for (const ticker of scenery.codeTickers) {
      ticker.x -= ticker.speed * dt;
      if (ticker.x < -520) {
        ticker.x = width + 60 + Math.random() * 160;
        ticker.text =
          CRYPTIC_TEXT_LINES[Math.floor(Math.random() * CRYPTIC_TEXT_LINES.length)];
      }
    }
  }
}

function drawCartoonCloud(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  fill: string
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.beginPath();
  ctx.moveTo(-42, 12);
  ctx.bezierCurveTo(-56, 12, -56, -10, -34, -12);
  ctx.bezierCurveTo(-30, -32, -4, -36, 8, -20);
  ctx.bezierCurveTo(22, -32, 46, -22, 44, -4);
  ctx.bezierCurveTo(58, -2, 58, 12, 42, 12);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.restore();
}

function drawSkyBirds(ctx: CanvasRenderingContext2D, birds: SkyBird[]): void {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const bird of birds) {
    const wingY = Math.sin(bird.flapPhase) * 8;
    ctx.save();
    ctx.translate(bird.x, bird.y);
    ctx.scale(bird.scale, bird.scale);

    // Simple crisp cartoon bird silhouette with flapping wings
    ctx.strokeStyle = bird.tint;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-14, wingY);
    ctx.quadraticCurveTo(-7, -7 + wingY * 0.3, 0, 0);
    ctx.quadraticCurveTo(7, -7 + wingY * 0.3, 14, wingY);
    ctx.stroke();

    // Small body dot & beak for charming cartoon clarity
    ctx.fillStyle = bird.tint;
    ctx.beginPath();
    ctx.ellipse(0, 1, 4.5, 2.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

/**
 * STAGE 0: Simple New York High-Rises
 */
function drawNewYorkStage(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  groundY: number,
  scenery: SceneryState
): void {
  // Bright daytime cartoon sky
  const skyGrad = ctx.createLinearGradient(0, 0, 0, groundY);
  skyGrad.addColorStop(0, '#38BDF8');
  skyGrad.addColorStop(0.55, '#7DD3FC');
  skyGrad.addColorStop(1, '#E0F2FE');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, w, groundY);

  // Cartoon Sun
  const sunX = w * 0.84;
  const sunY = h * 0.16;
  ctx.save();
  ctx.translate(sunX, sunY);
  ctx.fillStyle = '#FDE047';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Clouds
  const cloudPeriod = 420;
  const cloudOffset = (scenery.scrollX * 0.14) % cloudPeriod;
  for (let x = -cloudPeriod; x < w + cloudPeriod; x += cloudPeriod) {
    drawCartoonCloud(ctx, x - cloudOffset + 90, h * 0.17, 0.9, '#FFFFFF');
    drawCartoonCloud(ctx, x - cloudOffset + 290, h * 0.27, 0.72, '#F8FAFC');
  }

  // Animated flying birds in open sky
  drawSkyBirds(ctx, scenery.birds);

  // Back parallax skyline silhouettes (iconic simple NY high-rises + Empire spire)
  const backPattern = [
    {w: 70, h: 170, spire: false},
    {w: 58, h: 255, spire: true},
    {w: 84, h: 140, spire: false},
    {w: 64, h: 210, spire: false},
    {w: 92, h: 185, spire: false},
    {w: 52, h: 235, spire: true},
  ];
  const backTileW = backPattern.reduce((acc, b) => acc + b.w + 8, 0);
  const backScroll = (scenery.scrollX * 0.22) % backTileW;

  ctx.fillStyle = '#94A3B8';
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 2;
  for (let startX = -backTileW; startX < w + backTileW; startX += backTileW) {
    let bx = startX - backScroll;
    for (const b of backPattern) {
      const topY = groundY - b.h;
      ctx.fillRect(bx, topY, b.w, b.h);
      ctx.strokeRect(bx, topY, b.w, b.h);
      if (b.spire) {
        // Stepped crown & antenna spire
        ctx.fillRect(bx + 10, topY - 22, b.w - 20, 22);
        ctx.strokeRect(bx + 10, topY - 22, b.w - 20, 22);
        ctx.beginPath();
        ctx.moveTo(bx + b.w / 2, topY - 22);
        ctx.lineTo(bx + b.w / 2, topY - 64);
        ctx.stroke();
      }
      bx += b.w + 8;
    }
  }

  // Midground colorful cartoon NY high-rises with bold ink outlines & windows
  const midBuildings = [
    {w: 96, h: 190, color: '#CBD5E1', win: '#FEF08A', waterTower: true},
    {w: 78, h: 145, color: '#E2E8F0', win: '#BAE6FD', waterTower: false},
    {w: 112, h: 225, color: '#F1F5F9', win: '#FDE68A', waterTower: false},
    {w: 84, h: 165, color: '#D6D3D1', win: '#E0F2FE', waterTower: true},
    {w: 94, h: 205, color: '#CBD5E1', win: '#FEF08A', waterTower: false},
  ];
  const midTileW = midBuildings.reduce((acc, b) => acc + b.w + 14, 0);
  const midScroll = (scenery.scrollX * 0.45) % midTileW;

  for (let startX = -midTileW; startX < w + midTileW; startX += midTileW) {
    let bx = startX - midScroll;
    for (const b of midBuildings) {
      const topY = groundY - b.h;
      ctx.fillStyle = b.color;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.fillRect(bx, topY, b.w, b.h);
      ctx.strokeRect(bx, topY, b.w, b.h);

      // Rooftop ledge
      ctx.fillStyle = '#64748B';
      ctx.fillRect(bx - 4, topY - 7, b.w + 8, 7);
      ctx.strokeRect(bx - 4, topY - 7, b.w + 8, 7);

      // Classic NY rooftop water tower
      if (b.waterTower) {
        const tx = bx + b.w * 0.65;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(tx - 8, topY - 7);
        ctx.lineTo(tx - 5, topY - 22);
        ctx.moveTo(tx + 8, topY - 7);
        ctx.lineTo(tx + 5, topY - 22);
        ctx.stroke();
        ctx.fillStyle = '#B45309';
        ctx.fillRect(tx - 10, topY - 38, 20, 16);
        ctx.strokeRect(tx - 10, topY - 38, 20, 16);
        ctx.beginPath();
        ctx.moveTo(tx - 12, topY - 38);
        ctx.lineTo(tx, topY - 48);
        ctx.lineTo(tx + 12, topY - 38);
        ctx.closePath();
        ctx.fillStyle = '#78350F';
        ctx.fill();
        ctx.stroke();
      }

      // Clean grid windows
      const cols = Math.floor((b.w - 20) / 20);
      const rows = Math.floor((b.h - 24) / 24);
      ctx.lineWidth = 1.8;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const wx = bx + 12 + c * 20;
          const wy = topY + 14 + r * 24;
          ctx.fillStyle = (r + c) % 3 === 0 ? b.win : '#60A5FA';
          ctx.fillRect(wx, wy, 12, 15);
          ctx.strokeRect(wx, wy, 12, 15);
        }
      }
      bx += b.w + 14;
    }
  }
}

/**
 * STAGE 1: The White House
 */
function drawWhiteHouseStage(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  groundY: number,
  scenery: SceneryState
): void {
  // Crisp Washington D.C. sky
  const skyGrad = ctx.createLinearGradient(0, 0, 0, groundY);
  skyGrad.addColorStop(0, '#2563EB');
  skyGrad.addColorStop(0.55, '#60A5FA');
  skyGrad.addColorStop(1, '#DBEAFE');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, w, groundY);

  // Fluffy clouds
  const cloudPeriod = 460;
  const cloudOffset = (scenery.scrollX * 0.14) % cloudPeriod;
  for (let x = -cloudPeriod; x < w + cloudPeriod; x += cloudPeriod) {
    drawCartoonCloud(ctx, x - cloudOffset + 120, h * 0.16, 0.95, '#FFFFFF');
    drawCartoonCloud(ctx, x - cloudOffset + 340, h * 0.25, 0.78, '#F8FAFC');
  }

  // Animated flying birds in open sky
  drawSkyBirds(ctx, scenery.birds);

  // Distant Washington Monument & D.C. park skyline
  const monPeriod = 720;
  const monScroll = (scenery.scrollX * 0.18) % monPeriod;
  for (let x = -monPeriod; x < w + monPeriod; x += monPeriod) {
    const mx = x - monScroll + 220;
    const baseY = groundY - 40;
    ctx.fillStyle = '#E2E8F0';
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(mx - 12, baseY);
    ctx.lineTo(mx - 8, baseY - 210);
    ctx.lineTo(mx, baseY - 235);
    ctx.lineTo(mx + 8, baseY - 210);
    ctx.lineTo(mx + 12, baseY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Lush rolling Capitol tree line
  const treePeriod = 140;
  const treeScroll = (scenery.scrollX * 0.3) % treePeriod;
  for (let x = -treePeriod; x < w + treePeriod; x += treePeriod) {
    const tx = x - treeScroll;
    ctx.fillStyle = '#4ADE80';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(tx + 35, groundY - 56, 42, 0, Math.PI * 2);
    ctx.arc(tx + 92, groundY - 48, 36, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Iconic Cartoon White House Mansion parallax repeating gracefully
  const whPeriod = 640;
  const whScroll = (scenery.scrollX * 0.42) % whPeriod;
  for (let x = -whPeriod; x < w + whPeriod; x += whPeriod) {
    const cx = x - whScroll + 320;
    const baseY = groundY - 28;

    // West & East Wings
    ctx.fillStyle = '#F8FAFC';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.fillRect(cx - 215, baseY - 96, 430, 96);
    ctx.strokeRect(cx - 215, baseY - 96, 430, 96);

    // Main Residence Center Block
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(cx - 135, baseY - 148, 270, 148);
    ctx.strokeRect(cx - 135, baseY - 148, 270, 148);

    // Roof balustrade
    ctx.fillStyle = '#E2E8F0';
    ctx.fillRect(cx - 142, baseY - 160, 284, 12);
    ctx.strokeRect(cx - 142, baseY - 160, 284, 12);

    // Side windows
    ctx.fillStyle = '#93C5FD';
    ctx.lineWidth = 2;
    for (let side of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const wx = cx + side * (150 + i * 22) - 6;
        ctx.fillRect(wx, baseY - 78, 12, 22);
        ctx.strokeRect(wx, baseY - 78, 12, 22);
        ctx.fillRect(wx, baseY - 42, 12, 22);
        ctx.strokeRect(wx, baseY - 42, 12, 22);
      }
    }

    // Center Portico Triangle Pediment
    ctx.fillStyle = '#FFFFFF';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx - 86, baseY - 122);
    ctx.lineTo(cx, baseY - 172);
    ctx.lineTo(cx + 86, baseY - 122);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Portico recessed shadow behind columns
    ctx.fillStyle = '#CBD5E1';
    ctx.fillRect(cx - 72, baseY - 122, 144, 122);
    ctx.strokeRect(cx - 72, baseY - 122, 144, 122);

    // 6 Neoclassical Columns
    ctx.fillStyle = '#FFFFFF';
    for (let i = 0; i < 6; i++) {
      const colX = cx - 64 + i * 23;
      ctx.fillRect(colX, baseY - 122, 13, 122);
      ctx.strokeRect(colX, baseY - 122, 13, 122);
    }

    // Flagpole & animated waving US flag on the roof
    ctx.beginPath();
    ctx.moveTo(cx, baseY - 172);
    ctx.lineTo(cx, baseY - 226);
    ctx.stroke();

    const wave = Math.sin(scenery.time * 6) * 4;
    ctx.fillStyle = '#DC2626';
    ctx.beginPath();
    ctx.moveTo(cx, baseY - 224);
    ctx.quadraticCurveTo(cx + 18, baseY - 228 + wave, cx + 38, baseY - 222 - wave * 0.5);
    ctx.lineTo(cx + 38, baseY - 202 - wave * 0.5);
    ctx.quadraticCurveTo(cx + 18, baseY - 208 + wave, cx, baseY - 204);
    ctx.closePath();
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.stroke();

    // White stripe hint & blue canton
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(cx + 14, baseY - 216, 22, 4);
    ctx.fillStyle = '#1D4ED8';
    ctx.fillRect(cx + 1, baseY - 223, 14, 11);

    // Manicured White House Lawn Hedge in front
    ctx.fillStyle = '#16A34A';
    ctx.lineWidth = 3;
    ctx.fillRect(cx - 240, baseY - 12, 480, 40);
    ctx.strokeRect(cx - 240, baseY - 12, 480, 40);
  }
}

/**
 * STAGE 2: Silicon Valley
 */
function drawSiliconValleyStage(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  groundY: number,
  scenery: SceneryState
): void {
  // Golden-hour California sky
  const skyGrad = ctx.createLinearGradient(0, 0, 0, groundY);
  skyGrad.addColorStop(0, '#EA580C');
  skyGrad.addColorStop(0.42, '#FB923C');
  skyGrad.addColorStop(0.78, '#FDE68A');
  skyGrad.addColorStop(1, '#FEF9C3');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, w, groundY);

  // Large golden sunset sun
  ctx.save();
  ctx.fillStyle = '#FEF08A';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(w * 0.72, groundY - 170, 56, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Warm sunset clouds
  const cloudPeriod = 480;
  const cloudOffset = (scenery.scrollX * 0.14) % cloudPeriod;
  for (let x = -cloudPeriod; x < w + cloudPeriod; x += cloudPeriod) {
    drawCartoonCloud(ctx, x - cloudOffset + 100, h * 0.18, 0.88, '#FFF7ED');
    drawCartoonCloud(ctx, x - cloudOffset + 320, h * 0.28, 0.7, '#FFEDD5');
  }

  // Animated flying birds soaring in the sunset sky
  drawSkyBirds(ctx, scenery.birds);

  // Rolling Bay Area foothills with spinning wind turbines
  const hillPeriod = 520;
  const hillScroll = (scenery.scrollX * 0.2) % hillPeriod;
  for (let x = -hillPeriod; x < w + hillPeriod; x += hillPeriod) {
    const hx = x - hillScroll;
    ctx.fillStyle = '#D97706';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(hx, groundY);
    ctx.quadraticCurveTo(hx + 140, groundY - 190, hx + 290, groundY - 85);
    ctx.quadraticCurveTo(hx + 410, groundY - 150, hx + hillPeriod, groundY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Spinning wind turbine on the ridge
    const tx = hx + 145;
    const ty = groundY - 135;
    ctx.beginPath();
    ctx.moveTo(tx, ty + 32);
    ctx.lineTo(tx, ty - 26);
    ctx.stroke();
    ctx.save();
    ctx.translate(tx, ty - 26);
    ctx.rotate(scenery.time * 2.4);
    ctx.lineWidth = 2.5;
    for (let b = 0; b < 3; b++) {
      ctx.rotate((Math.PI * 2) / 3);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -22);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Midground Silicon Valley futuristic campuses (Glass Ring HQ, Glass Biodome, Solar Array, Palm Trees)
  const campusPeriod = 680;
  const campusScroll = ((scenery.scrollX * 0.44) % campusPeriod + campusPeriod) % campusPeriod;
  for (let x = -campusPeriod; x < w + campusPeriod; x += campusPeriod) {
    const cx = x - campusScroll;

    // 1. Sleek Curved "Spaceship" Glass Ring Building
    ctx.fillStyle = '#E2E8F0';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    const rx = cx + 30;
    const ry = groundY - 94;
    const rw = 240;
    const rh = 94;
    const rad = 38;
    ctx.beginPath();
    ctx.moveTo(rx, ry + rh);
    ctx.lineTo(rx, ry + rad);
    ctx.quadraticCurveTo(rx, ry, rx + rad, ry);
    ctx.lineTo(rx + rw - rad, ry);
    ctx.quadraticCurveTo(rx + rw, ry, rx + rw, ry + rad);
    ctx.lineTo(rx + rw, ry + rh);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Panoramic glass bands
    ctx.fillStyle = '#38BDF8';
    ctx.fillRect(cx + 46, groundY - 74, 208, 22);
    ctx.strokeRect(cx + 46, groundY - 74, 208, 22);
    ctx.fillStyle = '#7DD3FC';
    ctx.fillRect(cx + 46, groundY - 40, 208, 22);
    ctx.strokeRect(cx + 46, groundY - 40, 208, 22);

    // Roof solar panels
    ctx.fillStyle = '#1E3A8A';
    for (let s = 0; s < 5; s++) {
      ctx.fillRect(cx + 58 + s * 38, groundY - 104, 28, 10);
      ctx.strokeRect(cx + 58 + s * 38, groundY - 104, 28, 10);
    }

    // 2. Geodesic Tech Biodome
    const domeX = cx + 410;
    ctx.fillStyle = '#BAE6FD';
    ctx.beginPath();
    ctx.arc(domeX, groundY, 82, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Dome rib lines
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(domeX, groundY, 44, 82, 0, Math.PI, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(domeX - 74, groundY - 36);
    ctx.lineTo(domeX + 74, groundY - 36);
    ctx.stroke();

    // 3. Swaying California Palm Trees
    const palmPositions = [cx + 300, cx + 545, cx + 615];
    for (let idx = 0; idx < palmPositions.length; idx++) {
      const px = palmPositions[idx];
      const sway = Math.sin(scenery.time * 2 + idx) * 5;
      ctx.lineWidth = 6;
      ctx.strokeStyle = INK;
      ctx.beginPath();
      ctx.moveTo(px, groundY);
      ctx.quadraticCurveTo(px - 8, groundY - 62, px + sway, groundY - 118);
      ctx.stroke();

      ctx.lineWidth = 3.5;
      ctx.strokeStyle = '#92400E';
      ctx.beginPath();
      ctx.moveTo(px, groundY);
      ctx.quadraticCurveTo(px - 8, groundY - 62, px + sway, groundY - 118);
      ctx.stroke();

      // Palm fronds
      const topX = px + sway;
      const topY = groundY - 118;
      ctx.fillStyle = '#16A34A';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.2;
      const angles = [-2.5, -1.7, -0.8, -0.1, 0.5];
      for (const a of angles) {
        ctx.save();
        ctx.translate(topX, topY);
        ctx.rotate(a);
        ctx.beginPath();
        ctx.ellipse(20, 0, 22, 6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    }
  }
}

/**
 * STAGE 3: Cryptic AI World (Pitch-black screen + green moving codes + moving cryptic text)
 */
function drawCrypticAIStage(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  groundY: number,
  scenery: SceneryState
): void {
  // Deep pitch-black void with subtle dark matrix emerald center aura
  ctx.fillStyle = '#030607';
  ctx.fillRect(0, 0, w, groundY);

  const aura = ctx.createRadialGradient(
    w * 0.5,
    groundY * 0.45,
    20,
    w * 0.5,
    groundY * 0.45,
    Math.max(w, h) * 0.65
  );
  aura.addColorStop(0, 'rgba(20, 83, 45, 0.28)');
  aura.addColorStop(1, 'rgba(3, 6, 7, 0)');
  ctx.fillStyle = aura;
  ctx.fillRect(0, 0, w, groundY);

  // Subtle scrolling perspective digital grid near lower horizon
  ctx.save();
  ctx.strokeStyle = 'rgba(34, 197, 94, 0.16)';
  ctx.lineWidth = 1;
  const gridSpacing = 44;
  const gridScroll = (scenery.scrollX * 0.6) % gridSpacing;
  for (let gx = -gridSpacing; gx < w + gridSpacing; gx += gridSpacing) {
    ctx.beginPath();
    ctx.moveTo(gx - gridScroll, groundY - 120);
    ctx.lineTo(gx - gridScroll - 40, groundY);
    ctx.stroke();
  }
  for (let gy = groundY - 120; gy < groundY; gy += 24) {
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(w, gy);
    ctx.stroke();
  }
  ctx.restore();

  // Horizontal scrolling cryptic AI text streams moving across the black screen
  ctx.save();
  ctx.textBaseline = 'middle';
  for (const ticker of scenery.codeTickers) {
    ctx.font = `700 ${ticker.fontSize}px "JetBrains Mono", monospace`;
    ctx.fillStyle = `rgba(74, 222, 128, ${ticker.opacity})`;
    ctx.fillText(ticker.text, ticker.x, ticker.y);
  }
  ctx.restore();

  // Falling neon green Matrix code columns
  ctx.save();
  ctx.textAlign = 'center';
  for (const col of scenery.codeColumns) {
    ctx.font = `700 ${col.fontSize}px "JetBrains Mono", monospace`;
    for (let i = 0; i < col.chars.length; i++) {
      const cy = col.y - i * (col.fontSize + 2);
      if (cy < -20 || cy > groundY + 10) continue;
      if (i === 0) {
        ctx.fillStyle = `rgba(187, 247, 208, ${Math.min(1, col.opacity + 0.35)})`;
      } else {
        const fade = Math.max(0.08, (1 - i / col.chars.length) * col.opacity);
        ctx.fillStyle = `rgba(34, 197, 94, ${fade})`;
      }
      ctx.fillText(col.chars[i], col.x, cy);
    }
  }
  ctx.restore();
}

function drawStageLayer(
  ctx: CanvasRenderingContext2D,
  stage: StageIndex,
  w: number,
  h: number,
  groundY: number,
  scenery: SceneryState
): void {
  switch (stage) {
    case 0:
      drawNewYorkStage(ctx, w, h, groundY, scenery);
      break;
    case 1:
      drawWhiteHouseStage(ctx, w, h, groundY, scenery);
      break;
    case 2:
      drawSiliconValleyStage(ctx, w, h, groundY, scenery);
      break;
    case 3:
      drawCrypticAIStage(ctx, w, h, groundY, scenery);
      break;
  }
}

export function drawGroundStrip(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  groundY: number,
  scrollX: number,
  stage: StageIndex
): void {
  const groundH = h - groundY;
  const stripeW = 48;
  const offset = scrollX % stripeW;

  ctx.save();
  if (stage === 3) {
    // Cryptic AI green circuit ground rail
    ctx.fillStyle = '#05150B';
    ctx.fillRect(0, groundY, w, groundH);
    ctx.fillStyle = '#166534';
    ctx.fillRect(0, groundY, w, 12);

    ctx.strokeStyle = '#22C55E';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, groundY);
    ctx.lineTo(w, groundY);
    ctx.stroke();

    ctx.fillStyle = '#22C55E';
    for (let x = -stripeW; x < w + stripeW; x += stripeW) {
      ctx.fillRect(x - offset, groundY + 20, 22, 5);
      ctx.beginPath();
      ctx.arc(x - offset + 30, groundY + 22.5, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (stage === 1) {
    // White House lush lawn & curb
    ctx.fillStyle = '#15803D';
    ctx.fillRect(0, groundY, w, groundH);
    ctx.fillStyle = '#22C55E';
    ctx.fillRect(0, groundY, w, 16);

    ctx.fillStyle = '#166534';
    for (let x = -stripeW; x < w + stripeW; x += stripeW) {
      ctx.beginPath();
      ctx.moveTo(x - offset, groundY + 16);
      ctx.lineTo(x - offset + 18, groundY);
      ctx.lineTo(x - offset + 30, groundY);
      ctx.lineTo(x - offset + 12, groundY + 16);
      ctx.closePath();
      ctx.fill();
    }
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(0, groundY);
    ctx.lineTo(w, groundY);
    ctx.stroke();
  } else if (stage === 2) {
    // Silicon Valley tech promenade
    ctx.fillStyle = '#475569';
    ctx.fillRect(0, groundY, w, groundH);
    ctx.fillStyle = '#CBD5E1';
    ctx.fillRect(0, groundY, w, 14);
    ctx.fillStyle = '#F59E0B';
    for (let x = -stripeW; x < w + stripeW; x += stripeW) {
      ctx.fillRect(x - offset, groundY + 24, 24, 6);
    }
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(0, groundY);
    ctx.lineTo(w, groundY);
    ctx.stroke();
  } else {
    // New York asphalt avenue & concrete curb
    ctx.fillStyle = '#334155';
    ctx.fillRect(0, groundY, w, groundH);
    ctx.fillStyle = '#94A3B8';
    ctx.fillRect(0, groundY, w, 14);
    ctx.fillStyle = '#FACC15';
    for (let x = -stripeW; x < w + stripeW; x += stripeW) {
      ctx.fillRect(x - offset, groundY + 26, 26, 7);
    }
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(0, groundY);
    ctx.lineTo(w, groundY);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawScenery(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  groundY: number,
  scenery: SceneryState,
  currentStage: StageIndex,
  prevStage: StageIndex | null,
  transitionAlpha: number
): void {
  if (prevStage !== null && transitionAlpha < 1) {
    drawStageLayer(ctx, prevStage, w, h, groundY, scenery);
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, transitionAlpha));
    drawStageLayer(ctx, currentStage, w, h, groundY, scenery);
    ctx.restore();
  } else {
    drawStageLayer(ctx, currentStage, w, h, groundY, scenery);
  }
}
