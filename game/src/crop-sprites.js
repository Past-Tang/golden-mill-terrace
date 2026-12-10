import { TILE, computePlotStage } from './farm-config.js';
import { circle, ellipse } from './procedural-textures.js';

export function drawSoilPlot(ctx, plot, plotMap, textures, time) {
  if (!plot.tilled) return;

  const hasNeighbor = (dc, dr) => Boolean(plotMap.get(`${plot.terrace}:${plot.col + dc}:${plot.row + dr}`)?.tilled);
  const nL = hasNeighbor(-1, 0);
  const nR = hasNeighbor(1, 0);
  const nU = hasNeighbor(0, -1);
  const nD = hasNeighbor(0, 1);

  const mL = nL ? 0 : 4;
  const mR = nR ? 0 : 4;
  const mU = nU ? 0 : 4;
  const mD = nD ? 0 : 4;

  const x = plot.x + mL;
  const y = plot.y + mU;
  const w = TILE - mL - mR;
  const h = TILE - mU - mD;
  const rTL = !nL && !nU ? 8 : 0;
  const rTR = !nR && !nU ? 8 : 0;
  const rBR = !nR && !nD ? 8 : 0;
  const rBL = !nL && !nD ? 8 : 0;

  ctx.save();
  // Soft recessed bed shadow on outer edges
  if (!nD || !nR) {
    ctx.fillStyle = plot.watered ? 'rgba(28, 16, 6, 0.36)' : 'rgba(84, 52, 24, 0.28)';
    ctx.beginPath();
    ctx.roundRect(x + (nL ? 0 : 1), y + (nU ? 0 : 2), w + (nR ? 0 : 1), h + (nD ? 0 : 2), [rTL, rTR, rBR, rBL]);
    ctx.fill();
  }

  // Continuous rich textured soil furrows (merges seamlessly across connected plots!)
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, [rTL, rTR, rBR, rBL]);
  ctx.save();
  ctx.clip();
  ctx.translate(plot.x, plot.y);
  ctx.fillStyle = plot.watered ? textures.soilWet : textures.soilDry;
  ctx.fillRect(0, 0, TILE, TILE);
  ctx.restore();

  // Warm sunlit outer earthen rim highlight on top/left exposed edges
  if (!nU) {
    ctx.fillStyle = plot.watered ? 'rgba(136, 98, 66, 0.45)' : 'rgba(226, 182, 128, 0.5)';
    ctx.fillRect(x + rTL * 0.5, y, w - (rTL + rTR) * 0.5, 2.2);
  }
  if (!nD) {
    ctx.fillStyle = plot.watered ? 'rgba(28, 14, 6, 0.52)' : 'rgba(92, 54, 24, 0.42)';
    ctx.fillRect(x + rBL * 0.5, y + h - 2.5, w - (rBL + rBR) * 0.5, 2.5);
  }

  // Glistening damp moisture sheen on watered beds
  if (plot.watered) {
    const glint = 0.14 + 0.08 * Math.sin(time * 2.5 + plot.col + plot.row);
    const col = `rgba(176, 234, 248, ${glint})`;
    ellipse(ctx, plot.x + 15, plot.y + 12, 7.5, 2.2, col);
    ellipse(ctx, plot.x + TILE - 15, plot.y + TILE - 13, 6.5, 2, col);
  }
  ctx.restore();
}

export function drawCropOnPlot(ctx, plot, time) {
  if (!plot.cropId) return;
  const stage = computePlotStage(plot);
  if (stage < 0) return;

  const baseY = plot.y + TILE - 11;
  const sway = Math.sin(time * 2.3 + plot.col * 0.75 + plot.row * 0.5) * (stage === 3 ? 2.8 : stage * 0.9);
  const wobbleScale = 1 + Math.sin(plot.wobble * Math.PI) * 0.18;

  ctx.save();
  ctx.translate(plot.cx, baseY);
  ctx.scale(1 / Math.sqrt(wobbleScale), wobbleScale);

  if (stage === 0) {
    for (const [px, py] of [[-11, -13], [0, -14], [11, -12], [-7, -4], [6, -5]]) {
      ellipse(ctx, px, py, 3.2, 2.1, '#F6E2A4', 0.3);
      circle(ctx, px + 0.8, py + 0.5, 1.1, '#C99B4E');
    }
    ctx.restore();
    return;
  }

  if (stage === 1) {
    for (const [sx, sy, sc] of [[-10, -10, 0.95], [10, -9, 0.9], [0, -2, 1.15]]) {
      ctx.save();
      ctx.translate(sx, sy);
      ctx.scale(sc, sc);
      ctx.strokeStyle = '#4B8E32'; ctx.lineWidth = 2.3;
      ctx.beginPath(); ctx.moveTo(0, 3); ctx.quadraticCurveTo(sway * 0.4, -4, sway * 0.6, -9); ctx.stroke();
      ellipse(ctx, -4.6 + sway * 0.4, -8, 5.2, 2.8, '#90D84E', -0.45);
      ellipse(ctx, 4.6 + sway * 0.4, -8, 5.2, 2.8, '#7EC640', 0.45);
      ctx.restore();
    }
    ctx.restore();
    return;
  }

  // Deep 2.5D botanical ground contact shadow
  ellipse(ctx, 2, 2.5, stage === 3 ? 20 : 15, 7, 'rgba(28, 18, 8, 0.32)');

  if (plot.cropId === 'wheat') drawWheat(ctx, stage, sway);
  else if (plot.cropId === 'tomato') drawTomato(ctx, stage, sway);
  else if (plot.cropId === 'lavender') drawLavender(ctx, stage, sway);
  else if (plot.cropId === 'melon') drawMelon(ctx, stage, sway);
  else if (plot.cropId === 'saffron') drawSaffron(ctx, stage, sway);
  else if (plot.cropId === 'pumpkin') drawPumpkin(ctx, stage, sway);

  if (stage === 3) {
    const sparkle = Math.sin(time * 4.2 + plot.col * 1.7 + plot.row * 2.3);
    if (sparkle > 0.15) {
      const alpha = (sparkle - 0.15) / 0.85;
      const gx = -8 + ((plot.col * 7 + plot.row * 13) % 16);
      const gy = -29 - ((plot.col * 5) % 8);
      ctx.save();
      ctx.translate(gx + sway * 0.6, gy);
      ctx.fillStyle = `rgba(255, 250, 198, ${alpha * 0.94})`;
      ctx.beginPath();
      ctx.moveTo(0, -6.5); ctx.lineTo(1.9, -1.9); ctx.lineTo(6.5, 0); ctx.lineTo(1.9, 1.9);
      ctx.lineTo(0, 6.5); ctx.lineTo(-1.9, 1.9); ctx.lineTo(-6.5, 0); ctx.lineTo(-1.9, -1.9);
      ctx.closePath(); ctx.fill();
      ctx.restore();
    }
  }
  ctx.restore();
}

function drawWheat(ctx, stage, sway) {
  const count = stage === 3 ? 7 : 5;
  for (let i = 0; i < count; i++) {
    const spread = ((i - (count - 1) * 0.5) / ((count - 1) * 0.5 || 1)) * 13.5;
    const h = stage === 3 ? 31 + (i % 2) * 5 : 21 + (i % 2) * 3;
    ctx.strokeStyle = stage === 3 ? '#B87E1E' : '#4E8C34'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(spread * 0.55, 2); ctx.quadraticCurveTo(spread * 0.75 + sway * 0.4, -h * 0.55, spread + sway, -h); ctx.stroke();
    if (stage === 3) {
      ctx.save();
      ctx.translate(spread + sway, -h);
      ctx.rotate(spread * 0.025 + sway * 0.04);
      ellipse(ctx, 0.5, 0.5, 4, 9, '#B87C1A');
      ellipse(ctx, 0, 0, 3.6, 8.4, '#F5C43A');
      ellipse(ctx, -1, -2, 1.5, 5, '#FFF2A8');
      ctx.restore();
    } else {
      ellipse(ctx, spread + sway, -h, 2.5, 5, '#89C44B', spread * 0.03);
    }
  }
}

function drawTomato(ctx, stage, sway) {
  ctx.fillStyle = '#7A4C26'; ctx.fillRect(-2.2, -34, 4.4, 35);
  for (const [lx, ly, r, col] of [[-10, -14, 9.5, '#2E6A2E'], [10, -13, 9.5, '#2E6A2E'], [0, -21, 11.5, '#3F863A'], [-7, -24, 8.5, '#54A246'], [8, -22, 8.5, '#4A9640']]) {
    circle(ctx, lx + sway * 0.4, ly, stage === 3 ? r : r * 0.82, col);
  }
  if (stage === 2) {
    for (const [bx, by] of [[-6, -18], [6, -21], [0, -11]]) circle(ctx, bx + sway * 0.4, by, 2.6, '#FFE86B');
  } else {
    for (const [fx, fy, r] of [[-10, -12, 5.6], [9, -11, 5.4], [-2, -23, 5.8], [7, -21, 5], [-8, -22, 4.8]]) {
      circle(ctx, fx + sway * 0.5, fy, r, '#A81C12');
      circle(ctx, fx - 0.6 + sway * 0.5, fy - 0.7, r * 0.8, '#EA4231');
      circle(ctx, fx - 1.9 + sway * 0.5, fy - 2.1, r * 0.3, '#FFD2C6');
    }
  }
}

function drawLavender(ctx, stage, sway) {
  ellipse(ctx, 0, -6, 15.5, 8.2, '#4E7A59');
  ellipse(ctx, 0, -9, 12.5, 6.2, '#73A27C');
  const stalks = stage === 3 ? [-12, -7, -2, 3, 8, 12] : [-8, -2, 4, 9];
  for (let i = 0; i < stalks.length; i++) {
    const sx = stalks[i];
    const h = (stage === 3 ? 29 : 19) + (i % 2) * 4;
    ctx.strokeStyle = '#628E6B'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(sx * 0.55, -5); ctx.quadraticCurveTo(sx * 0.8 + sway * 0.4, -h * 0.6, sx + sway, -h); ctx.stroke();
    if (stage === 3) {
      ellipse(ctx, sx + sway, -h, 3.8, 8.8, '#6B3BC6', sx * 0.02);
      ellipse(ctx, sx - 0.5 + sway, -h - 1, 3.0, 7.2, '#8F5EE8', sx * 0.02);
      ellipse(ctx, sx - 0.9 + sway, -h - 2.5, 1.7, 4.2, '#D7C2FF', sx * 0.02);
    } else {
      ellipse(ctx, sx + sway, -h, 2.3, 4.2, '#9D7CE0');
    }
  }
}

function drawMelon(ctx, stage, sway) {
  for (const [lx, ly, rx, ry, rot] of [[-12, -6, 11.5, 7.2, -0.3], [13, -7, 11.5, 7.2, 0.3], [0, -14, 13.5, 8.2, 0], [-8, -14, 9.5, 6.2, -0.5]]) {
    ellipse(ctx, lx + sway * 0.2, ly, rx, ry, '#367432', rot);
    ellipse(ctx, lx + sway * 0.2, ly - 1.5, rx * 0.72, ry * 0.68, '#5CA44E', rot);
  }
  if (stage === 2) {
    ellipse(ctx, 2, -10, 7, 6, '#8CC454');
  } else {
    drawSingleMelon(ctx, -7, -11, 10.8, 9.5);
    drawSingleMelon(ctx, 8, -7, 8.4, 7.6);
  }
}

function drawSingleMelon(ctx, x, y, rx, ry) {
  const g = ctx.createRadialGradient(x - 3, y - 3, 2, x, y, rx + 2);
  g.addColorStop(0, '#FDF5B8'); g.addColorStop(0.55, '#B8DF6A'); g.addColorStop(1, '#689A34');
  ellipse(ctx, x, y, rx, ry, g);
  ctx.strokeStyle = 'rgba(56, 98, 28, 0.5)'; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.ellipse(x, y, rx * 0.48, ry, 0, 0, Math.PI * 2); ctx.stroke();
}

function drawSaffron(ctx, stage, sway) {
  ctx.strokeStyle = '#387A40'; ctx.lineWidth = 2.3;
  for (const dx of [-13, -7, 0, 7, 13]) {
    ctx.beginPath(); ctx.moveTo(dx * 0.4, 0); ctx.quadraticCurveTo(dx * 0.8 + sway * 0.4, -14, dx + sway, -22); ctx.stroke();
  }
  const blooms = stage === 3 ? [[-9, -15, 1], [8, -14, 0.95], [0, -23, 1.15]] : [[-5, -14, 0.7], [6, -15, 0.7]];
  for (const [bx, by, sc] of blooms) {
    ctx.save();
    ctx.translate(bx + sway * 0.6, by);
    ctx.scale(sc, sc);
    if (stage === 2) {
      ellipse(ctx, 0, 0, 4.2, 7, '#B265D4');
    } else {
      for (let p = 0; p < 6; p++) {
        const a = (Math.PI * 2 * p) / 6;
        ellipse(ctx, Math.cos(a) * 5.2, Math.sin(a) * 4.2, 5.4, 3.1, p % 2 === 0 ? '#CE66EC' : '#A43EC4', a);
      }
      ctx.strokeStyle = '#FF4810'; ctx.lineWidth = 2.1;
      for (const tx of [-3, 0, 3]) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(tx, -6.2); ctx.stroke(); }
      circle(ctx, 0, 0, 2.3, '#FFE359');
    }
    ctx.restore();
  }
}

function drawPumpkin(ctx, stage, sway) {
  for (const [lx, ly, r] of [[-13, -7, 9.2], [13, -7, 9.2], [-4, -17, 9.2], [7, -16, 8.2]]) {
    circle(ctx, lx + sway * 0.2, ly, r, '#346A2E');
    circle(ctx, lx - 1 + sway * 0.2, ly - 1.5, r * 0.65, '#539445');
  }
  if (stage === 2) {
    ellipse(ctx, 0, -10, 7, 5.5, '#73A640');
    circle(ctx, 9, -15, 3.8, '#FFD54A');
  } else {
    const py = -12;
    ellipse(ctx, -7, py, 9, 11.4, '#BA4E10');
    ellipse(ctx, 7, py, 9, 11.4, '#BA4E10');
    const pg = ctx.createRadialGradient(-2, py - 4, 2, 0, py, 14);
    pg.addColorStop(0, '#FFC05A'); pg.addColorStop(0.55, '#E8781E'); pg.addColorStop(1, '#A8420C');
    ellipse(ctx, 0, py, 10, 12.4, pg);
    ctx.strokeStyle = '#4B7D31'; ctx.lineWidth = 3.3; ctx.lineCap = 'round';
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
  } else if (itemId === 'honey') {
    // Golden hexagonal honey pot with amber drip!
    ctx.fillStyle = '#9C5C10';
    ctx.beginPath(); ctx.roundRect(-6.5, -5.5, 13, 12.5, 4.5); ctx.fill();
    ctx.fillStyle = '#F8B92E';
    ctx.beginPath(); ctx.roundRect(-5.5, -4.5, 11, 10.5, 3.8); ctx.fill();
    ctx.fillStyle = '#FFE88A';
    ctx.fillRect(-5.5, -5.5, 11, 3.5);
    circle(ctx, 2, 0.5, 2.2, '#FFEA96');
  } else if (itemId === 'preserves') {
    // Ruby Artisan Preserves jar with cream gingham lid & gold ribbon!
    ctx.fillStyle = '#8F2430';
    ctx.beginPath(); ctx.roundRect(-6.2, -4.5, 12.4, 12, 3.5); ctx.fill();
    ctx.fillStyle = '#E04252';
    ctx.beginPath(); ctx.roundRect(-5.2, -3.5, 10.4, 10, 3); ctx.fill();
    ctx.fillStyle = '#FFE4A8';
    ctx.fillRect(-6.5, -7.2, 13, 3.8);
    ctx.fillStyle = '#F7C440';
    ctx.fillRect(-5.5, -3.8, 11, 1.8);
    circle(ctx, -2, 1, 1.8, '#FFA8B2');
  }
  ctx.restore();
}
