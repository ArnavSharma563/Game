import {
  ConfettiParticle,
  FartParticle,
  PaperStackObstacle,
  PlayerEntity,
  SleepZParticle,
  StageIndex,
} from './types';

const INK = '#111827';

function roundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number
): void {
  const r = Math.max(0, Math.min(radius, Math.abs(w) / 2, Math.abs(h) / 2));
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

/**
 * Renders towering stacks of paper & manila folders spelling "EPSTEIN FILES".
 */
export function drawPaperStackObstacle(
  ctx: CanvasRenderingContext2D,
  obs: PaperStackObstacle,
  groundY: number,
  stage: StageIndex
): void {
  const topHeight = Math.max(0, obs.gapY - obs.gapHeight / 2);
  const bottomY = obs.gapY + obs.gapHeight / 2;
  const bottomHeight = Math.max(0, groundY - bottomY);

  drawSinglePaperColumn(ctx, obs.x, 0, obs.width, topHeight, true, obs.seed, stage);
  drawSinglePaperColumn(ctx, obs.x, bottomY, obs.width, bottomHeight, false, obs.seed + 37, stage);
}

function drawSinglePaperColumn(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  isTop: boolean,
  seed: number,
  stage: StageIndex
): void {
  if (height <= 2) return;

  ctx.save();
  const outlineColor = stage === 3 ? '#22C55E' : INK;
  const lipH = Math.min(24, height);
  const lipY = isTop ? y + height - lipH : y;

  // Main stacked paper body
  ctx.fillStyle = '#FEFCE8';
  ctx.strokeStyle = outlineColor;
  ctx.lineWidth = 3;
  ctx.fillRect(x, y, width, height);

  // Subtle vertical right-edge shadow for stacked thickness
  ctx.fillStyle = '#E7E0C4';
  ctx.fillRect(x + width - 11, y, 11, height);

  // Individual paper sheets & alternating manila folder dividers
  const sheetStep = 14;
  let sheetIdx = 0;
  for (let sy = y + 8; sy < y + height - 6; sy += sheetStep) {
    sheetIdx++;
    const pseudo = Math.sin(seed * 13.7 + sheetIdx * 5.3);
    const isFolder = (sheetIdx + Math.floor(seed)) % 5 === 0;

    if (isFolder) {
      // Manila folder band
      ctx.fillStyle = '#F59E0B';
      ctx.fillRect(x - 3, sy, width + 6, 9);
      ctx.strokeStyle = outlineColor;
      ctx.lineWidth = 2;
      ctx.strokeRect(x - 3, sy, width + 6, 9);

      // Folder tab sticking out left or right
      const tabOnRight = pseudo > 0;
      const tabX = tabOnRight ? x + width - 2 : x - 12;
      ctx.fillStyle = '#FBBF24';
      ctx.fillRect(tabX, sy - 2, 14, 10);
      ctx.strokeRect(tabX, sy - 2, 14, 10);
    } else {
      // Crisp horizontal page seam with tiny organic offset
      const nudge = Math.round(pseudo * 3);
      ctx.strokeStyle = 'rgba(17, 24, 39, 0.25)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(x + 2 + nudge, sy);
      ctx.lineTo(x + width - 2 + nudge, sy);
      ctx.stroke();

      // Occasional black redacted line hint on page edges
      if (Math.abs(pseudo) > 0.72) {
        ctx.fillStyle = 'rgba(17, 24, 39, 0.2)';
        ctx.fillRect(x + 8, sy + 4, width * 0.22, 3);
      }
    }
  }

  // Outer ink border of main stack
  ctx.strokeStyle = outlineColor;
  ctx.lineWidth = 3;
  ctx.strokeRect(x, y, width, height);

  // Overflowing Manila Binder Lip at the gap edge (classic pipe cap silhouette)
  ctx.fillStyle = '#EAB308';
  ctx.fillRect(x - 7, lipY, width + 14, lipH);
  ctx.strokeStyle = outlineColor;
  ctx.lineWidth = 3;
  ctx.strokeRect(x - 7, lipY, width + 14, lipH);

  // Red "TOP SECRET / CLASSIFIED" stripe detail on lip
  ctx.fillStyle = '#DC2626';
  ctx.fillRect(x - 2, lipY + 5, width + 4, 4);

  // Vertical spine placard clearly spelling "EPSTEIN FILES"
  const availableH = height - lipH - 12;
  if (availableH >= 52) {
    const bodyStartY = isTop ? y + 6 : y + lipH + 6;
    const bodyCenterY = bodyStartY + availableH / 2;
    const label = isTop ? 'EPSTEIN' : 'FILES';
    const fullLabel = availableH >= 215 ? 'EPSTEIN FILES' : label;

    const stripW = Math.min(34, width - 16);
    const stripH = Math.min(availableH - 6, fullLabel.length * 16 + 22);
    const stripX = x + (width - stripW) / 2;
    const stripY = bodyCenterY - stripH / 2;

    // Crisp cream-white label strip with bold red/ink framing so text pops clearly
    ctx.fillStyle = '#FFFDF7';
    ctx.fillRect(stripX, stripY, stripW, stripH);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.5;
    ctx.strokeRect(stripX, stripY, stripW, stripH);

    // Draw each letter crisply stacked top-to-bottom
    const chars = fullLabel.split('');
    const step = (stripH - 14) / chars.length;
    const fontSize = Math.max(10, Math.min(15, Math.floor(step * 0.92)));
    ctx.font = `800 ${fontSize}px "Bricolage Grotesque", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    for (let i = 0; i < chars.length; i++) {
      const ch = chars[i];
      if (ch === ' ') continue;
      const cy = stripY + 7 + step * (i + 0.5);
      ctx.fillStyle = isTop && fullLabel === 'EPSTEIN' ? '#B91C1C' : INK;
      if (fullLabel === 'EPSTEIN FILES') {
        ctx.fillStyle = i < 7 ? '#B91C1C' : INK;
      }
      ctx.fillText(ch, x + width / 2, cy);
    }
  }

  ctx.restore();
}

/**
 * Renders animated cartoon fart clouds & wavy stink lines trailing behind the diaper.
 */
export function drawFartParticles(ctx: CanvasRenderingContext2D, particles: FartParticle[]): void {
  ctx.save();
  for (const p of particles) {
    const safeMaxLife = Math.max(0.001, p.maxLife);
    const progress = Math.max(0, Math.min(1, 1 - p.life / safeMaxLife));
    const alpha = Math.max(0, 1 - progress * progress);

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rotation);

    if (p.isStinkLine) {
      ctx.strokeStyle = '#65A30D';
      ctx.lineWidth = 2.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-8, 0);
      ctx.quadraticCurveTo(-3, -6, 2, 0);
      ctx.quadraticCurveTo(7, 6, 12, 0);
      ctx.stroke();
    } else {
      const r = Math.max(1.5, p.radius + (p.maxRadius - p.radius) * progress);
      // Cartoon fluffy gas puff
      ctx.fillStyle = p.color;
      ctx.strokeStyle = '#365314';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.arc(-r * 0.55, r * 0.2, r * 0.65, 0, Math.PI * 2);
      ctx.arc(r * 0.5, -r * 0.15, r * 0.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Inner bright highlight puff
      ctx.fillStyle = '#ECFCCB';
      ctx.beginPath();
      ctx.arc(-r * 0.15, -r * 0.2, r * 0.32, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }
  ctx.restore();
}

/**
 * Renders floating cartoon "Z" bubbles rising from the sleeping character on crash.
 */
export function drawSleepZParticles(
  ctx: CanvasRenderingContext2D,
  particles: SleepZParticle[]
): void {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const p of particles) {
    const progress = 1 - p.life / p.maxLife;
    const alpha = progress < 0.2 ? progress * 5 : Math.max(0, 1 - (progress - 0.2) / 0.8);
    const wobble = Math.sin(progress * 8 + p.wobbleOffset) * 8;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(p.x + wobble, p.y);
    ctx.rotate(Math.sin(progress * 4 + p.wobbleOffset) * 0.15);
    ctx.font = `800 ${Math.round(p.size)}px "Bricolage Grotesque", sans-serif`;
    ctx.lineWidth = 5;
    ctx.strokeStyle = INK;
    ctx.strokeText('Z', 0, 0);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText('Z', 0, 0);
    ctx.restore();
  }
  ctx.restore();
}

/**
 * Renders the satirical cartoon Trump in a diaper across all 4 animated poses:
 * 'fly' | 'boost' | 'sleep' | 'throne'
 */
export function drawDiaperTrump(
  ctx: CanvasRenderingContext2D,
  player: PlayerEntity,
  time: number,
  scale = 1
): void {
  ctx.save();
  ctx.translate(player.x, player.y);
  ctx.scale(scale, scale);

  if (player.pose === 'sleep') {
    drawSleepingTrump(ctx, time);
    ctx.restore();
    return;
  }

  ctx.rotate(player.rotation);

  const isBoosting = player.pose === 'boost' || player.boostTimer > 0;
  const isThrone = player.pose === 'throne';

  // Squash & stretch during fart propulsion
  if (isBoosting && !isThrone) {
    ctx.scale(0.93, 1.09);
  }

  // ---- Little dangling legs/feet ----
  const kick = isThrone ? 0 : Math.sin(time * (isBoosting ? 24 : 11)) * 5;
  ctx.fillStyle = '#FB923C';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;

  // Back foot
  ctx.save();
  ctx.translate(-8, 22);
  ctx.rotate((kick * 0.05) + (isThrone ? -0.3 : 0.25));
  ctx.beginPath();
  ctx.ellipse(0, 5, 7, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Front foot
  ctx.save();
  ctx.translate(8, 22);
  ctx.rotate((-kick * 0.05) + (isThrone ? 0.3 : -0.15));
  ctx.beginPath();
  ctx.ellipse(0, 5, 7, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // ---- Plump Cartoon Torso ----
  ctx.fillStyle = '#FDBA74';
  ctx.beginPath();
  ctx.ellipse(0, 6, 20, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // ---- Crisp White Puffy Diaper ----
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.moveTo(-20, 5);
  ctx.quadraticCurveTo(0, 10, 20, 5);
  ctx.quadraticCurveTo(22, 22, 10, 26);
  ctx.lineTo(0, 23);
  ctx.lineTo(-10, 26);
  ctx.quadraticCurveTo(-22, 22, -20, 5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Diaper waistband & crease lines
  ctx.strokeStyle = '#94A3B8';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-17, 10);
  ctx.quadraticCurveTo(0, 14, 17, 10);
  ctx.stroke();

  // Oversized Gold Diaper Safety Pin on the hip
  ctx.save();
  ctx.translate(10, 14);
  ctx.rotate(-0.2);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-5, 0);
  ctx.lineTo(6, 0);
  ctx.stroke();
  ctx.strokeStyle = '#FACC15';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-5, 0);
  ctx.lineTo(6, 0);
  ctx.stroke();
  ctx.fillStyle = '#FACC15';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(6, 0, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Short iconic red tie dangling comically on bare chest above diaper
  ctx.fillStyle = '#DC2626';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(4, -4);
  ctx.lineTo(9, -4);
  ctx.lineTo(11, 9);
  ctx.lineTo(6.5, 13);
  ctx.lineTo(2, 9);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // ---- Stubby Cartoon Arms ----
  const armFlap = isThrone
    ? -0.85
    : isBoosting
    ? -0.55
    : Math.sin(time * 10) * 0.25;
  ctx.save();
  ctx.translate(12, 1);
  ctx.rotate(armFlap);
  ctx.fillStyle = '#FB923C';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.ellipse(8, 0, 9, 5, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // ---- Expressive Caricature Head ----
  ctx.fillStyle = '#FB923C';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(2, -14, 18, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Subtle rosy/lighter cheek highlight
  ctx.fillStyle = isBoosting ? '#F87171' : '#FDBA74';
  ctx.beginPath();
  ctx.ellipse(10, -10, 5.5, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  // ---- Facial Features ----
  if (isThrone) {
    // Smug victorious closed-happy-arch eyes & huge grin
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(10, -16, 4, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(1, -16, 3.6, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();

    // Big proud grin
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(7, -8, 6.5, 0.05 * Math.PI, 0.95 * Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (isBoosting) {
    // Straining comical fart-boost face (> < eye + puffed cheeks + tiny 'O' mouth)
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(6, -19);
    ctx.lineTo(12, -16);
    ctx.lineTo(6, -13);
    ctx.stroke();

    // Expressive golden-blonde brow
    ctx.strokeStyle = '#CA8A04';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(4, -22);
    ctx.lineTo(14, -20);
    ctx.stroke();

    // Pursed whistling/straining 'O' mouth
    ctx.fillStyle = '#7F1D1D';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(14, -8, 3.8, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else {
    // Classic determined squint cartoon eye & signature pursed pout
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(10, -16, 4.2, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(11.2, -16, 2, 0, Math.PI * 2);
    ctx.fill();

    // Confident eyebrow
    ctx.strokeStyle = '#A16207';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(5, -22);
    ctx.lineTo(15, -21);
    ctx.stroke();

    // Signature pursed cartoon mouth
    ctx.fillStyle = '#991B1B';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(14.5, -8, 3.2, 2.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // ---- Iconic Swooping Golden-Yellow Hair Pompadour ----
  const hairBounce = isBoosting ? -2.5 : Math.sin(time * 9) * 1.2;
  ctx.save();
  ctx.translate(0, hairBounce);
  ctx.fillStyle = '#FACC15';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-16, -15);
  ctx.bezierCurveTo(-24, -28, -8, -38, 12, -33);
  ctx.bezierCurveTo(26, -30, 30, -20, 22, -17);
  ctx.bezierCurveTo(16, -24, 4, -24, -5, -20);
  ctx.bezierCurveTo(-12, -17, -14, -10, -16, -15);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Hair swoop ink line detail
  ctx.strokeStyle = '#CA8A04';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-10, -26);
  ctx.quadraticCurveTo(5, -31, 18, -24);
  ctx.stroke();

  // Tiny gold victory crown when sitting on the Golden Toilet!
  if (isThrone) {
    ctx.fillStyle = '#FBBF24';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-7, -33);
    ctx.lineTo(-10, -45);
    ctx.lineTo(-2, -39);
    ctx.lineTo(3, -48);
    ctx.lineTo(8, -39);
    ctx.lineTo(15, -45);
    ctx.lineTo(12, -33);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();

  ctx.restore();
}

/**
 * Sleeping pose when crashed: curled gently on a soft pillow/ground with closed eyes & snore bubble.
 */
function drawSleepingTrump(ctx: CanvasRenderingContext2D, time: number): void {
  const breathe = Math.sin(time * 2.6) * 1.8;

  // Soft white cartoon cloud pillow underneath his head
  ctx.fillStyle = '#EFF6FF';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(-18, 12, 20, 10, -0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Curled legs tucked in
  ctx.fillStyle = '#FB923C';
  ctx.beginPath();
  ctx.ellipse(24, 14, 9, 6, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Sleeping plump body lying horizontally with gentle breathing expansion
  ctx.fillStyle = '#FDBA74';
  ctx.beginPath();
  ctx.ellipse(6, 7 - breathe * 0.4, 21, 15 + breathe * 0.3, 0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Puffy white diaper wrapped around sleeping hip
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.ellipse(15, 9 - breathe * 0.3, 14, 14, 0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Gold safety pin on diaper
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(12, 6);
  ctx.lineTo(20, 9);
  ctx.stroke();
  ctx.strokeStyle = '#FACC15';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(12, 6);
  ctx.lineTo(20, 9);
  ctx.stroke();

  // Cozy arm resting over chest
  ctx.fillStyle = '#FB923C';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.ellipse(-2, 10, 9, 5, 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Head resting peacefully on pillow
  ctx.fillStyle = '#FB923C';
  ctx.beginPath();
  ctx.ellipse(-18, 2, 17, 15, -0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Swooping yellow hair flopped peacefully over pillow
  ctx.fillStyle = '#FACC15';
  ctx.beginPath();
  ctx.moveTo(-34, 4);
  ctx.bezierCurveTo(-40, -10, -24, -18, -6, -12);
  ctx.bezierCurveTo(2, -9, -1, -2, -10, -4);
  ctx.bezierCurveTo(-18, -6, -28, -2, -34, 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Closed sleeping cartoon eyes (peaceful curved lashes)
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(-22, 2, 4, 0.1 * Math.PI, 0.9 * Math.PI);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-11, 3, 3.6, 0.1 * Math.PI, 0.9 * Math.PI);
  ctx.stroke();

  // Little snoring mouth
  ctx.fillStyle = '#7F1D1D';
  ctx.beginPath();
  ctx.ellipse(-16, 10, 3.2, 2.4 + Math.max(0, breathe * 0.5), 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Classic cartoon expanding/shrinking snore bubble!
  const bubbleR = 4.5 + (Math.sin(time * 2.6) + 1) * 3.4;
  ctx.fillStyle = 'rgba(186, 230, 253, 0.8)';
  ctx.strokeStyle = '#0284C7';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(-16, 13 + bubbleR * 0.4, bubbleR, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Tiny white shine on snore bubble
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(-17.5, 11.5 + bubbleR * 0.3, bubbleR * 0.28, 0, Math.PI * 2);
  ctx.fill();
}

/**
 * Draws the celebratory Golden Toilet victory scene with Trump seated on it
 * and the comic speech bubble saying "I'm the best".
 */
export function drawGoldenToiletVictoryScene(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  groundY: number,
  time: number,
  victoryProgress: number,
  confetti: ConfettiParticle[]
): void {
  const centerX = w * 0.5;
  const throneBaseY = Math.min(groundY - 12, h * 0.72);
  const scale = Math.max(0.85, Math.min(1.28, Math.min(w / 820, h / 640)));

  // 1. Celebratory golden radial spotlight rays behind the Golden Toilet
  ctx.save();
  ctx.translate(centerX, throneBaseY - 75 * scale);
  ctx.rotate(time * 0.22);
  const rayCount = 12;
  for (let i = 0; i < rayCount; i++) {
    ctx.rotate((Math.PI * 2) / rayCount);
    ctx.fillStyle = i % 2 === 0 ? 'rgba(250, 204, 21, 0.22)' : 'rgba(254, 240, 138, 0.1)';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-42, -Math.max(w, h));
    ctx.lineTo(42, -Math.max(w, h));
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // 2. Red carpet podium under the Golden Toilet
  ctx.save();
  ctx.translate(centerX, throneBaseY);
  ctx.scale(scale, scale);

  ctx.fillStyle = '#B91C1C';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.5;
  roundedRectPath(ctx, -130, -8, 260, 28, 8);
  ctx.fill();
  ctx.stroke();

  // Gold podium trim
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(-118, -3, 236, 6);

  // 3. Ornate Gleaming GOLDEN TOILET
  const goldGrad = ctx.createLinearGradient(-75, -135, 75, 0);
  goldGrad.addColorStop(0, '#FEF08A');
  goldGrad.addColorStop(0.35, '#FACC15');
  goldGrad.addColorStop(0.7, '#D97706');
  goldGrad.addColorStop(1, '#FEF08A');

  // Tank behind seat
  ctx.fillStyle = goldGrad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.5;
  roundedRectPath(ctx, -56, -142, 74, 88, 10);
  ctx.fill();
  ctx.stroke();

  // Ornate tank lid
  ctx.fillStyle = '#FDE047';
  roundedRectPath(ctx, -62, -154, 86, 16, 6);
  ctx.fill();
  ctx.stroke();

  // Jeweled gold flush lever
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-56, -126);
  ctx.lineTo(-74, -122);
  ctx.stroke();
  ctx.fillStyle = '#FEF08A';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(-76, -121, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Toilet pedestal base
  ctx.fillStyle = goldGrad;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(-36, -42);
  ctx.lineTo(36, -42);
  ctx.lineTo(48, -6);
  ctx.lineTo(-48, -6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Toilet bowl
  ctx.fillStyle = goldGrad;
  ctx.beginPath();
  ctx.moveTo(-42, -62);
  ctx.lineTo(66, -62);
  ctx.bezierCurveTo(64, -22, 34, -18, 0, -20);
  ctx.bezierCurveTo(-30, -22, -44, -36, -42, -62);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Golden seat rim
  ctx.fillStyle = '#FEF08A';
  roundedRectPath(ctx, -48, -72, 120, 14, 7);
  ctx.fill();
  ctx.stroke();

  // Specular gold shine stripes on bowl & tank
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-42, -132);
  ctx.lineTo(-42, -88);
  ctx.moveTo(46, -50);
  ctx.quadraticCurveTo(44, -34, 30, -28);
  ctx.stroke();

  ctx.restore();

  // 4. Diaper Trump seated proudly right on the Golden Toilet!
  const dropOffset = (1 - Math.min(1, victoryProgress)) * -180;
  const seatedPlayer: PlayerEntity = {
    x: centerX + 10 * scale,
    y: throneBaseY - 96 * scale + dropOffset,
    vy: 0,
    rotation: 0,
    radius: 24,
    boostTimer: 0,
    pose: 'throne',
    sleepProgress: 0,
    bobPhase: 0,
  };
  drawDiaperTrump(ctx, seatedPlayer, time, scale * 1.48);

  // 5. Sparkling 4-point gold glints around the Golden Toilet
  const sparkles = [
    {dx: -88, dy: -135, phase: 0},
    {dx: 84, dy: -66, phase: 1.5},
    {dx: -70, dy: -28, phase: 2.8},
    {dx: 76, dy: -132, phase: 4.1},
  ];
  for (const sp of sparkles) {
    const pulse = (Math.sin(time * 5 + sp.phase) + 1) * 0.5;
    const sr = (5 + pulse * 8) * scale;
    drawSparkleStar(ctx, centerX + sp.dx * scale, throneBaseY + sp.dy * scale, sr);
  }

  // 6. Crisp Comic Speech Bubble saying "I'm the best"
  if (victoryProgress > 0.35) {
    const bubbleScale = Math.min(1, (victoryProgress - 0.35) / 0.35);
    const bx = centerX + 115 * scale;
    const by = throneBaseY - 190 * scale;
    const safeBx = Math.min(w - 125 * scale, Math.max(125 * scale, bx));
    const safeBy = Math.max(108, by);

    ctx.save();
    ctx.translate(safeBx, safeBy);
    ctx.scale(bubbleScale, bubbleScale);

    // Bubble tail pointing down-left toward Trump
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.5;
    roundedRectPath(ctx, -98 * scale, -34 * scale, 196 * scale, 64 * scale, 22 * scale);
    ctx.fill();
    ctx.stroke();

    // Pointer triangle seamlessly connected
    ctx.beginPath();
    ctx.moveTo(-54 * scale, 28 * scale);
    ctx.lineTo(-78 * scale, 54 * scale);
    ctx.lineTo(-26 * scale, 28 * scale);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Mask seam line inside bubble
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(-56 * scale, 22 * scale, 34 * scale, 10 * scale);

    // Bold comic text: "I'm the best"
    ctx.fillStyle = INK;
    ctx.font = `800 ${Math.round(25 * scale)}px "Bricolage Grotesque", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText("I'm the best", 0, -1 * scale);

    ctx.restore();
  }

  // 7. Celebratory Confetti Rain
  ctx.save();
  for (const c of confetti) {
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.rotate(c.rotation);
    ctx.fillStyle = c.color;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.4;
    ctx.fillRect(-c.size / 2, -c.size * 0.35, c.size, c.size * 0.7);
    ctx.strokeRect(-c.size / 2, -c.size * 0.35, c.size, c.size * 0.7);
    ctx.restore();
  }
  ctx.restore();
}

function drawSparkleStar(ctx: CanvasRenderingContext2D, x: number, y: number, r: number): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#FEF08A';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.quadraticCurveTo(r * 0.18, -r * 0.18, r, 0);
  ctx.quadraticCurveTo(r * 0.18, r * 0.18, 0, r);
  ctx.quadraticCurveTo(-r * 0.18, r * 0.18, -r, 0);
  ctx.quadraticCurveTo(-r * 0.18, -r * 0.18, 0, -r);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}
