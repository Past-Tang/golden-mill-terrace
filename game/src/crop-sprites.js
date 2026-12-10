import { PALETTE, TILE, computePlotStage } from './farm-config.js';

function circle(ctx, x, y, r, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function ellipse(ctx, x, y, rx, ry, fill, rot = 0) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.fill();
}

export function drawSoilPlot(ctx, plot, time) {
  if (!plot.tilled) return;
  const pad = 4;
  const x = plot.x + pad;
  const y = plot.y + pad;
  const w = TILE - pad * 2;
  const h = TILE - pad * 2;

  ctx.save();
  ctx.fillStyle = plot.watered ? 'rgba(32, 18, 8, 0.36)' : 'rgba(92, 58, 28, 0.25)';
  ctx.beginPath(); ctx.roundRect(x, y + 2, w, h, 7); ctx.fill();

  ctx.fillStyle = plot.watered ? PALETTE.soilWet : PALETTE.soilDry;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 7); ctx.fill();

  const ridgeColor = plot.watered ? PALETTE.soilWetRidge : PALETTE.soilDryRidge;
  const furrowColor = plot.watered ? PALETTE.soilWetFurrow : PALETTE.soilDryFurrow;
  for (let r = 0; r < 4; r++) {
    const ry = y + 6 + r * 9.5;
    ctx.fillStyle = ridgeColor;
    ctx.beginPath(); ctx.roundRect(x + 4, ry, w - 8, 4.5, 2.2); ctx.fill();
    ctx.fillStyle = furrowColor;
    ctx.fillRect(x + 5, ry + 4.5, w - 10, 2);
  }

  if (plot.watered) {
    const glint = 0.14 + 0.08 * Math.sin(time * 2.6 + plot.col + plot.row);
    const col = `rgba(176, 232, 245, ${glint})`;
    ellipse(ctx, x + 14, y + 10, 7, 2.2, col);
    ellipse(ctx, x + w - 14, y + h - 11, 6, 2, col);
  }
  ctx.restore();
}

export function drawCropOnPlot(ctx, plot, time) {
  if (!plot.cropId) return;
  const stage = computePlotStage(plot);
  if (stage < 0) return;

  const baseY = plot.y + TILE - 11;
  const sway = Math.sin(time * 2.3 + plot.col * 0.75 + plot.row * 0.5) * (stage === 3 ? 2.6 : stage * 0.9);
  const wobbleScale = 1 + Math.sin(plot.wobble * Math.PI) * 0.18;

  ctx.save();
  ctx.translate(plot.cx, baseY);
  ctx.scale(1 / Math.sqrt(wobbleScale), wobbleScale);

  if (stage === 0) {
    for (const [px, py] of [[-11, -13], [0, -14], [11, -12], [-7, -4], [6, -5]]) {
      ellipse(ctx, px, py, 3, 2, '#F6E2A4', 0.3);
      circle(ctx, px + 0.8, py + 0.5, 1.1, '#C99B4E');
    }
    ctx.restore();
    return;
  }

  if (stage === 1) {
    for (const [sx, sy, sc] of [[-10, -10, 0.95], [10, -9, 0.9], [0, -2, 1.1]]) {
      ctx.save();
      ctx.translate(sx, sy);
      ctx.scale(sc, sc);
      ctx.strokeStyle = '#539436'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(0, 3); ctx.quadraticCurveTo(sway * 0.4, -4, sway * 0.6, -9); ctx.stroke();
      ellipse(ctx, -4.5 + sway * 0.4, -8, 5, 2.7, '#8CD14D', -0.45);
      ellipse(ctx, 4.5 + sway * 0.4, -8, 5, 2.7, '#8CD14D', 0.45);
      ctx.restore();
    }
    ctx.restore();
    return;
  }

  ellipse(ctx, 0, 2, stage === 3 ? 19 : 15, 6.5, 'rgba(34, 24, 12, 0.25)');

  if (plot.cropId === 'wheat') drawWheat(ctx, stage, sway);
  else if (plot.cropId === 'tomato') drawTomato(ctx, stage, sway);
  else if (plot.cropId === 'lavender') drawLavender(ctx, stage, sway);
  else if (plot.cropId === 'melon') drawMelon(ctx, stage, sway);
  else if (plot.cropId === 'saffron') drawSaffron(ctx, stage, sway);
  else if (plot.cropId === 'pumpkin') drawPumpkin(ctx, stage, sway);

  if (stage === 3) {
    const sparkle = Math.sin(time * 4.2 + plot.col * 1.7 + plot.row * 2.3);
    if (sparkle > 0.2) {
      const alpha = (sparkle - 0.2) / 0.8;
      const gx = -8 + ((plot.col * 7 + plot.row * 13) % 16);
      const gy = -28 - ((plot.col * 5) % 8);
      ctx.save();
      ctx.translate(gx + sway * 0.6, gy);
      ctx.fillStyle = `rgba(255, 250, 198, ${alpha * 0.92})`;
      ctx.beginPath();
      ctx.moveTo(0, -6); ctx.lineTo(1.8, -1.8); ctx.lineTo(6, 0); ctx.lineTo(1.8, 1.8);
      ctx.lineTo(0, 6); ctx.lineTo(-1.8, 1.8); ctx.lineTo(-6, 0); ctx.lineTo(-1.8, -1.8);
      ctx.closePath(); ctx.fill();
      ctx.restore();
    }
  }
  ctx.restore();
}

function drawWheat(ctx, stage, sway) {
  const count = stage === 3 ? 7 : 5;
  for (let i = 0; i < count; i++) {
    const spread = ((i - (count - 1) * 0.5) / ((count - 1) * 0.5 || 1)) * 13;
    const h = stage === 3 ? 30 + (i % 2) * 5 : 21 + (i % 2) * 3;
    ctx.strokeStyle = stage === 3 ? '#C89228' : '#58963A'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(spread * 0.55, 2); ctx.quadraticCurveTo(spread * 0.75 + sway * 0.4, -h * 0.55, spread + sway, -h); ctx.stroke();
    if (stage === 3) {
      ctx.save();
      ctx.translate(spread + sway, -h);
      ctx.rotate(spread * 0.025 + sway * 0.04);
      ellipse(ctx, 0, 0, 3.6, 8.5, '#F2C13A');
      ellipse(ctx, -1, -2, 1.5, 5, '#FFF0A0');
      ctx.restore();
    } else {
      ellipse(ctx, spread + sway, -h, 2.5, 5, '#89C44B', spread * 0.03);
    }
  }
}

function drawTomato(ctx, stage, sway) {
  ctx.fillStyle = '#8B5B32'; ctx.fillRect(-2, -33, 4, 34);
  for (const [lx, ly, r, col] of [[-10, -14, 9, '#357435'], [10, -13, 9, '#357435'], [0, -21, 11, '#448B3E'], [-7, -24, 8, '#539F47'], [8, -22, 8, '#4E9943']]) {
    circle(ctx, lx + sway * 0.4, ly, stage === 3 ? r : r * 0.82, col);
  }
  if (stage === 2) {
    for (const [bx, by] of [[-6, -18], [6, -21], [0, -11]]) circle(ctx, bx + sway * 0.4, by, 2.5, '#FFE86B');
  } else {
    for (const [fx, fy, r] of [[-10, -12, 5.4], [9, -11, 5.2], [-2, -23, 5.6], [7, -21, 4.8], [-8, -22, 4.6]]) {
      circle(ctx, fx + sway * 0.5, fy, r, '#C9271A');
      circle(ctx, fx - 0.6 + sway * 0.5, fy - 0.6, r * 0.78, '#EA4231');
      circle(ctx, fx - 1.8 + sway * 0.5, fy - 2, r * 0.28, '#FFC6BA');
    }
  }
}

function drawLavender(ctx, stage, sway) {
  ellipse(ctx, 0, -6, 15, 8, '#5E8A68');
  ellipse(ctx, 0, -9, 12, 6, '#7AA681');
  const stalks = stage === 3 ? [-12, -7, -2, 3, 8, 12] : [-8, -2, 4, 9];
  for (let i = 0; i < stalks.length; i++) {
    const sx = stalks[i];
    const h = (stage === 3 ? 28 : 19) + (i % 2) * 4;
    ctx.strokeStyle = '#6D9876'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(sx * 0.55, -5); ctx.quadraticCurveTo(sx * 0.8 + sway * 0.4, -h * 0.6, sx + sway, -h); ctx.stroke();
    if (stage === 3) {
      ellipse(ctx, sx + sway, -h, 3.6, 8.5, '#7E4CD9', sx * 0.02);
      ellipse(ctx, sx - 0.7 + sway, -h - 2, 1.8, 4.5, '#C9B0FF', sx * 0.02);
    } else {
      ellipse(ctx, sx + sway, -h, 2.3, 4.2, '#9D7CE0');
    }
  }
}

function drawMelon(ctx, stage, sway) {
  for (const [lx, ly, rx, ry, rot] of [[-12, -6, 11, 7, -0.3], [13, -7, 11, 7, 0.3], [0, -14, 13, 8, 0], [-8, -14, 9, 6, -0.5]]) {
    ellipse(ctx, lx + sway * 0.2, ly, rx, ry, '#3F7F3B', rot);
    ellipse(ctx, lx + sway * 0.2, ly - 1.5, rx * 0.72, ry * 0.68, '#5CA44E', rot);
  }
  if (stage === 2) {
    ellipse(ctx, 2, -10, 7, 6, '#8CC454');
  } else {
    drawSingleMelon(ctx, -7, -11, 10.5, 9.2);
    drawSingleMelon(ctx, 8, -7, 8.2, 7.4);
  }
}

function drawSingleMelon(ctx, x, y, rx, ry) {
  const g = ctx.createRadialGradient(x - 3, y - 3, 2, x, y, rx + 2);
  g.addColorStop(0, '#FCF2AF'); g.addColorStop(0.55, '#B8DF6A'); g.addColorStop(1, '#79AD40');
  ellipse(ctx, x, y, rx, ry, g);
  ctx.strokeStyle = 'rgba(72, 118, 36, 0.45)'; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.ellipse(x, y, rx * 0.48, ry, 0, 0, Math.PI * 2); ctx.stroke();
}

function drawSaffron(ctx, stage, sway) {
  ctx.strokeStyle = '#3F8347'; ctx.lineWidth = 2.2;
  for (const dx of [-13, -7, 0, 7, 13]) {
    ctx.beginPath(); ctx.moveTo(dx * 0.4, 0); ctx.quadraticCurveTo(dx * 0.8 + sway * 0.4, -14, dx + sway, -22); ctx.stroke();
  }
  const blooms = stage === 3 ? [[-9, -15, 1], [8, -14, 0.95], [0, -23, 1.12]] : [[-5, -14, 0.7], [6, -15, 0.7]];
  for (const [bx, by, sc] of blooms) {
    ctx.save();
    ctx.translate(bx + sway * 0.6, by);
    ctx.scale(sc, sc);
    if (stage === 2) {
      ellipse(ctx, 0, 0, 4.2, 7, '#B265D4');
    } else {
      for (let p = 0; p < 6; p++) {
        const a = (Math.PI * 2 * p) / 6;
        ellipse(ctx, Math.cos(a) * 5.2, Math.sin(a) * 4.2, 5.2, 3, p % 2 === 0 ? '#C761E6' : '#A946C9', a);
      }
      ctx.strokeStyle = '#FF4C14'; ctx.lineWidth = 2;
      for (const tx of [-3, 0, 3]) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(tx, -6); ctx.stroke(); }
      circle(ctx, 0, 0, 2.2, '#FFE359');
    }
    ctx.restore();
  }
}

function drawPumpkin(ctx, stage, sway) {
  for (const [lx, ly, r] of [[-13, -7, 9], [13, -7, 9], [-4, -17, 9], [7, -16, 8]]) {
    circle(ctx, lx + sway * 0.2, ly, r, '#3B7534');
    circle(ctx, lx - 1 + sway * 0.2, ly - 1.5, r * 0.65, '#539445');
  }
  if (stage === 2) {
    ellipse(ctx, 0, -10, 7, 5.5, '#73A640');
    circle(ctx, 9, -15, 3.8, '#FFD54A');
  } else {
    const py = -12;
    ellipse(ctx, -7, py, 8.8, 11.2, '#C95A14');
    ellipse(ctx, 7, py, 8.8, 11.2, '#C95A14');
    const pg = ctx.createRadialGradient(-2, py - 4, 2, 0, py, 14);
    pg.addColorStop(0, '#FFB852'); pg.addColorStop(0.55, '#E87A20'); pg.addColorStop(1, '#B84B10');
    ellipse(ctx, 0, py, 9.8, 12.2, pg);
    ctx.strokeStyle = '#4B7D31'; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, py - 11); ctx.quadraticCurveTo(3, py - 18, 7, py - 16); ctx.stroke();
  }
}

export function drawProduceBadgeIcon(ctx, itemId, cx, cy, r = 9) {
  ctx.save();
  ctx.translate(cx, cy);
  if (itemId === 'egg') {
    ctx.fillStyle = '#FFECC4'; ctx.strokeStyle = '#A86E2A'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.ellipse(0, 0.5, r * 0.72, r * 0.92, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ellipse(ctx, -2.2, -2.5, r * 0.22, r * 0.34, '#FFFFFF', -0.3);
  } else if (itemId === 'wool') {
    const puffs = [[-4.2, 1.4, 4.8], [4.2, 1.4, 4.8], [0, -2.8, 5.4], [-3, -1.6, 4], [3, -1.6, 4]];
    for (const [px, py, pr] of puffs) circle(ctx, px, py + 0.8, pr + 0.9, '#B8841E');
    for (const [px, py, pr] of puffs) circle(ctx, px, py + 0.4, pr * 0.95, '#FFE694');
    for (const [px, py, pr] of puffs) circle(ctx, px - 0.5, py - 0.6, pr * 0.72, '#FFF9E2');
  }
  ctx.restore();
}
