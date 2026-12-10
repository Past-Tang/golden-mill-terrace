import { LANDMARKS, PALETTE, TERRACES, TILE, WORLD_H, WORLD_W } from './farm-config.js';

function seededRand(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function rrect(ctx, x, y, w, h, r, fill) {
  if (fill) ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

function ellipse(ctx, x, y, rx, ry, fill, rot = 0) {
  if (fill) ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.fill();
}

function circle(ctx, x, y, r, fill) {
  if (fill) ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

const SEASON_THEMES = [
  {
    skyTop: '#9ACCE0', skyLow: '#F5E7C6', hillFar: '#8EA67B', hillNear: '#7A9B5B',
    meadowTop: '#9EC062', meadowMid: '#8DB052', meadowBot: '#7B9F46',
    flowers: ['#FFF9E6', '#FFD95A', '#F7A6B8', '#C8A4F5'],
  },
  {
    skyTop: '#7EC0DF', skyLow: '#FAE3AE', hillFar: '#99A568', hillNear: '#85984C',
    meadowTop: '#A8BE56', meadowMid: '#96AE49', meadowBot: '#829A3E',
    flowers: ['#FFE047', '#FFF5D1', '#F28B50', '#FFD068'],
  },
  {
    skyTop: '#95B5CE', skyLow: '#F7D2A2', hillFar: '#A88F63', hillNear: '#94834C',
    meadowTop: '#B5AC56', meadowMid: '#9F9749', meadowBot: '#89823D',
    flowers: ['#F5A340', '#E86A3B', '#FFE7A3', '#D96459'],
  },
];

function drawStoneWall(ctx, yStart, height, rng) {
  const shGrad = ctx.createLinearGradient(0, yStart + height, 0, yStart + height + 16);
  shGrad.addColorStop(0, 'rgba(48, 58, 28, 0.34)');
  shGrad.addColorStop(1, 'rgba(48, 58, 28, 0)');
  ctx.fillStyle = shGrad;
  ctx.fillRect(0, yStart + height, WORLD_W, 16);

  ctx.fillStyle = '#9E9077';
  ctx.fillRect(0, yStart, WORLD_W, height);
  ctx.fillStyle = '#EFE6D2';
  ctx.fillRect(0, yStart, WORLD_W, 6);
  ctx.fillStyle = '#D5C7AC';
  ctx.fillRect(0, yStart + 6, WORLD_W, 3);

  let bx = 0;
  while (bx < WORLD_W) {
    const bw = 34 + Math.floor(rng() * 28);
    const shade = rng();
    const col = shade < 0.33 ? '#E5DAC2' : shade < 0.66 ? '#D8CAAE' : '#C9B99B';
    rrect(ctx, bx + 1.5, yStart + 9, bw - 3, height - 11, 3, col);
    ctx.fillStyle = 'rgba(255,250,238,0.35)';
    ctx.fillRect(bx + 3, yStart + 10, bw - 7, 2);
    bx += bw;
  }

  for (let i = 0; i < 24; i++) {
    ellipse(ctx, 30 + rng() * (WORLD_W - 60), yStart + 8, 9 + rng() * 8, 4 + rng() * 3, rng() > 0.5 ? '#5E8441' : '#739B4E');
  }
}

function drawPathSegment(ctx, x, y, w, h, rng) {
  rrect(ctx, x - 4, y - 4, w + 8, h + 8, 16, 'rgba(169, 134, 82, 0.55)');
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, '#E8CE9B');
  g.addColorStop(1, '#D8B982');
  rrect(ctx, x, y, w, h, 13, g);

  const count = (w * h) / 720;
  for (let i = 0; i < count; i++) {
    ellipse(
      ctx,
      x + 10 + rng() * Math.max(8, w - 20),
      y + 8 + rng() * Math.max(8, h - 16),
      8 + rng() * 12,
      6 + rng() * 8,
      rng() > 0.45 ? 'rgba(248, 236, 206, 0.58)' : 'rgba(182, 148, 97, 0.35)',
      (rng() - 0.5) * 0.4
    );
  }
}

function drawTerraceBedFrame(ctx, terrace, unlocked, rng) {
  const x = terrace.originX;
  const y = terrace.originY;
  const w = terrace.cols * TILE;
  const h = terrace.rows * TILE;

  rrect(ctx, x - 8, y - 4, w + 18, h + 16, 12, 'rgba(54, 70, 30, 0.28)');

  if (unlocked) {
    rrect(ctx, x - 9, y - 9, w + 18, h + 18, 10, '#B8A889');
    rrect(ctx, x - 9, y - 9, w + 18, h + 13, 10, '#E8DEC6');

    ctx.strokeStyle = 'rgba(132, 117, 92, 0.55)';
    ctx.lineWidth = 1.5;
    for (let sx = x; sx < x + w; sx += 36) {
      ctx.beginPath();
      ctx.moveTo(sx, y - 9); ctx.lineTo(sx, y);
      ctx.moveTo(sx, y + h); ctx.lineTo(sx, y + h + 8);
      ctx.stroke();
    }

    const bedGrad = ctx.createLinearGradient(x, y, x, y + h);
    bedGrad.addColorStop(0, terrace.id === 'east' ? '#9EB85E' : '#96B558');
    bedGrad.addColorStop(1, terrace.id === 'east' ? '#8BA64E' : '#84A349');
    rrect(ctx, x, y, w, h, 4, bedGrad);

    ctx.strokeStyle = 'rgba(78, 102, 42, 0.14)';
    ctx.lineWidth = 1;
    for (let c = 1; c < terrace.cols; c++) {
      ctx.beginPath(); ctx.moveTo(x + c * TILE, y + 4); ctx.lineTo(x + c * TILE, y + h - 4); ctx.stroke();
    }
    for (let r = 1; r < terrace.rows; r++) {
      ctx.beginPath(); ctx.moveTo(x + 4, y + r * TILE); ctx.lineTo(x + w - 4, y + r * TILE); ctx.stroke();
    }

    for (const [cx, cy] of [[x - 8, y - 8], [x + w + 8, y - 8], [x - 8, y + h + 6], [x + w + 8, y + h + 6]]) {
      circle(ctx, cx, cy + 2, 7.5, PALETTE.terracottaDark);
      circle(ctx, cx, cy, 7, PALETTE.terracotta);
      circle(ctx, cx, cy - 1, 4.5, '#4C8B3E');
      circle(ctx, cx + 1.5, cy - 2, 2, '#FF7E6B');
    }
  } else {
    rrect(ctx, x - 6, y - 6, w + 12, h + 12, 10, '#8AA851');
    for (let i = 0; i < 65; i++) {
      const gx = x + 10 + rng() * (w - 20);
      const gy = y + 10 + rng() * (h - 20);
      ellipse(ctx, gx, gy, 7 + rng() * 5, 4 + rng() * 3, rng() > 0.5 ? '#6D9242' : '#A9B654');
      if (rng() > 0.65) circle(ctx, gx, gy - 3, 2.5, rng() > 0.4 ? '#9A72DC' : '#F4D87A');
    }

    ctx.strokeStyle = '#6E4627'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.roundRect(x - 6, y - 6, w + 12, h + 12, 8); ctx.stroke();
    ctx.strokeStyle = '#A06F43'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(x - 6, y - 8, w + 12, h + 12, 8); ctx.stroke();

    for (let px = x - 6; px <= x + w + 6; px += 52) {
      for (const py of [y - 6, y + h + 6]) {
        ctx.fillStyle = '#5A361B'; ctx.fillRect(px - 3, py - 9, 6, 14);
        ctx.fillStyle = '#9C6C40'; ctx.fillRect(px - 2, py - 9, 4, 4);
      }
    }

    const sx = x + w * 0.5;
    const sy = y + h * 0.5;
    rrect(ctx, sx - 94, sy - 27, 188, 62, 10, 'rgba(40, 26, 12, 0.35)');
    rrect(ctx, sx - 96, sy - 32, 192, 60, 10, '#6B4223');
    rrect(ctx, sx - 90, sy - 26, 180, 48, 7, '#F8ECD0');
    ctx.textAlign = 'center';
    ctx.fillStyle = '#4B2E16';
    ctx.font = '700 13px Georgia, serif';
    ctx.fillText('EAST VINEYARD TERRACE', sx, sy - 6);
    ctx.fillStyle = '#9E541E';
    ctx.font = '700 12px system-ui, sans-serif';
    ctx.fillText('Unlock for 380g  [B]', sx, sy + 13);
  }
}

export function buildTerrainLayer(seasonIndex, eastUnlocked) {
  const canvas = document.createElement('canvas');
  canvas.width = WORLD_W;
  canvas.height = WORLD_H;
  const ctx = canvas.getContext('2d');
  const rng = seededRand(4207 + seasonIndex * 911);
  const theme = SEASON_THEMES[seasonIndex % SEASON_THEMES.length];

  const skyGrad = ctx.createLinearGradient(0, 0, 0, 118);
  skyGrad.addColorStop(0, theme.skyTop);
  skyGrad.addColorStop(1, theme.skyLow);
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, WORLD_W, 118);

  for (const [cx, cy, rx, ry] of [[220, 32, 68, 16], [540, 24, 92, 18], [980, 36, 76, 16]]) {
    ellipse(ctx, cx, cy, rx, ry, 'rgba(255, 252, 240, 0.55)');
  }

  ctx.fillStyle = theme.hillFar;
  ctx.beginPath();
  ctx.moveTo(0, 118);
  for (let x = 0; x <= WORLD_W; x += 64) ctx.lineTo(x, 66 + Math.sin(x * 0.0055 + 0.6) * 20 + Math.cos(x * 0.011) * 8);
  ctx.lineTo(WORLD_W, 118);
  ctx.closePath();
  ctx.fill();

  for (const cx of [148, 160, 446, 458, 638, 650, 1085, 1098, 1112]) ellipse(ctx, cx, 74, 5, 18, '#536E3E');
  ctx.fillStyle = '#EBD9B7';
  ctx.fillRect(584, 62, 26, 16);
  ctx.fillStyle = PALETTE.terracotta;
  ctx.beginPath(); ctx.moveTo(580, 64); ctx.lineTo(597, 54); ctx.lineTo(614, 64); ctx.closePath(); ctx.fill();

  ctx.fillStyle = theme.hillNear;
  ctx.beginPath();
  ctx.moveTo(0, 122);
  for (let x = 0; x <= WORLD_W; x += 48) ctx.lineTo(x, 92 + Math.sin(x * 0.007 + 2.2) * 14 + Math.cos(x * 0.016) * 5);
  ctx.lineTo(WORLD_W, 122);
  ctx.closePath();
  ctx.fill();

  const meadowGrad = ctx.createLinearGradient(0, 120, 0, WORLD_H);
  meadowGrad.addColorStop(0, theme.meadowTop);
  meadowGrad.addColorStop(0.55, theme.meadowMid);
  meadowGrad.addColorStop(1, theme.meadowBot);
  ctx.fillStyle = meadowGrad;
  ctx.fillRect(0, 120, WORLD_W, WORLD_H - 120);

  const sunGlow = ctx.createRadialGradient(540, 320, 40, 540, 380, 680);
  sunGlow.addColorStop(0, 'rgba(255, 246, 198, 0.22)');
  sunGlow.addColorStop(0.6, 'rgba(255, 242, 184, 0.07)');
  sunGlow.addColorStop(1, 'rgba(55, 76, 30, 0.14)');
  ctx.fillStyle = sunGlow;
  ctx.fillRect(0, 120, WORLD_W, WORLD_H - 120);

  drawStoneWall(ctx, 112, 22, rng);

  for (let i = 0; i < 360; i++) {
    ellipse(ctx, rng() * WORLD_W, 142 + rng() * (WORLD_H - 150), 10 + rng() * 18, 4 + rng() * 8, rng() > 0.5 ? 'rgba(202, 224, 124, 0.22)' : 'rgba(84, 114, 46, 0.2)');
  }
  for (let i = 0; i < 180; i++) {
    const gx = 16 + rng() * (WORLD_W - 32);
    const gy = 148 + rng() * (WORLD_H - 165);
    ctx.strokeStyle = 'rgba(72, 102, 38, 0.48)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(gx, gy); ctx.lineTo(gx - 3, gy - 6);
    ctx.moveTo(gx, gy); ctx.lineTo(gx + 2, gy - 7);
    ctx.stroke();
    if (rng() > 0.62) circle(ctx, gx + (rng() - 0.5) * 8, gy - 4, 2.2, theme.flowers[Math.floor(rng() * theme.flowers.length)]);
  }

  drawPathSegment(ctx, 130, 224, 736, 48, rng);
  drawPathSegment(ctx, 540, 236, 46, 368, rng);
  drawPathSegment(ctx, 290, 568, 636, 48, rng);
  drawPathSegment(ctx, 862, 240, 40, 360, rng);
  drawPathSegment(ctx, 884, 406, 48, 56, rng);

  const past = LANDMARKS.pasture;
  rrect(ctx, past.x + 2, past.y + 2, past.w - 4, past.h - 4, 12, '#89B251');
  for (let i = 0; i < 55; i++) {
    ellipse(ctx, past.x + 14 + rng() * (past.w - 28), past.y + 18 + rng() * (past.h - 36), 9 + rng() * 8, 4 + rng() * 4, rng() > 0.5 ? '#759F40' : '#A2C863');
  }
  drawFenceRun(ctx, past.x, past.y, past.x + past.w, past.y, true);
  drawFenceRun(ctx, past.x + past.w, past.y, past.x + past.w, past.y + past.h, false);
  drawFenceRun(ctx, past.x, past.y, past.x, past.gateY1, false);
  drawFenceRun(ctx, past.x, past.gateY2, past.x, past.y + past.h, false);

  drawTerraceBedFrame(ctx, TERRACES[0], true, rng);
  drawTerraceBedFrame(ctx, TERRACES[1], eastUnlocked, rng);

  for (const [lx, ly] of [[358, 638], [402, 646], [688, 638], [734, 644], [940, 624], [1010, 632]]) {
    ellipse(ctx, lx, ly + 8, 18, 7, 'rgba(46, 62, 24, 0.25)');
    ellipse(ctx, lx, ly, 16, 11, '#628B56');
    for (let k = -2; k <= 2; k++) ellipse(ctx, lx + k * 5, ly - 6 + Math.abs(k), 2.3, 6, '#9267DF', k * 0.14);
  }

  drawDecorativeHandcart(ctx, 476, 642);
  return canvas;
}

export function drawFenceRun(ctx, x1, y1, x2, y2, horizontal) {
  ctx.save();
  ctx.lineCap = 'round';
  if (horizontal) {
    ctx.strokeStyle = 'rgba(46, 56, 24, 0.28)'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(x1, y1 + 8); ctx.lineTo(x2, y2 + 8); ctx.stroke();
    for (const dy of [-10, -2]) {
      ctx.strokeStyle = '#613B1E'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(x1, y1 + dy); ctx.lineTo(x2, y2 + dy); ctx.stroke();
      ctx.strokeStyle = '#A67546'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(x1, y1 + dy - 1); ctx.lineTo(x2, y2 + dy - 1); ctx.stroke();
    }
    const count = Math.max(2, Math.round(Math.abs(x2 - x1) / 48));
    for (let i = 0; i <= count; i++) {
      const px = x1 + ((x2 - x1) * i) / count;
      ctx.fillStyle = '#573419'; ctx.fillRect(px - 4, y1 - 16, 8, 22);
      ctx.fillStyle = '#A87646'; ctx.fillRect(px - 3, y1 - 16, 5, 5);
    }
  } else {
    ctx.strokeStyle = '#613B1E'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(x1, y1 - 6); ctx.lineTo(x2, y2 - 6); ctx.stroke();
    ctx.strokeStyle = '#A67546'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x1 - 1, y1 - 6); ctx.lineTo(x2 - 1, y2 - 6); ctx.stroke();
    const count = Math.max(2, Math.round(Math.abs(y2 - y1) / 46));
    for (let i = 0; i <= count; i++) {
      const py = y1 + ((y2 - y1) * i) / count;
      ctx.fillStyle = '#573419'; ctx.fillRect(x1 - 4, py - 14, 8, 19);
      ctx.fillStyle = '#A87646'; ctx.fillRect(x1 - 3, py - 14, 5, 4);
    }
  }
  ctx.restore();
}

function drawDecorativeHandcart(ctx, x, y) {
  ctx.save();
  ellipse(ctx, x, y + 12, 34, 10, 'rgba(46, 56, 24, 0.28)');
  ctx.strokeStyle = '#6B4223'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x - 24, y + 2); ctx.lineTo(x - 42, y + 6); ctx.stroke();
  rrect(ctx, x - 24, y - 14, 48, 22, 4, '#8F5B31');
  ctx.fillStyle = '#B27C4B'; ctx.fillRect(x - 22, y - 12, 44, 6);
  ellipse(ctx, x - 4, y - 13, 15, 8, '#E6B948');
  circle(ctx, x + 12, y - 12, 7, PALETTE.terracotta);
  ctx.strokeStyle = '#573419'; ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.arc(x + 6, y + 7, 11, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 4; i++) {
    const a = (Math.PI * i) / 4;
    ctx.beginPath();
    ctx.moveTo(x + 6 + Math.cos(a) * 10, y + 7 + Math.sin(a) * 10);
    ctx.lineTo(x + 6 - Math.cos(a) * 10, y + 7 - Math.sin(a) * 10);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawPond(ctx, time) {
  const p = LANDMARKS.pond;
  const cx = p.x + p.w * 0.5;
  const cy = p.y + p.h * 0.5;

  ctx.save();
  ellipse(ctx, cx + 3, cy + 5, p.w * 0.52, p.h * 0.53, 'rgba(42, 60, 26, 0.34)');
  ellipse(ctx, cx, cy, p.w * 0.52, p.h * 0.52, '#C9BBA0');

  const wg = ctx.createRadialGradient(cx - 24, cy - 12, 12, cx, cy, p.w * 0.5);
  wg.addColorStop(0, '#6AD0D6');
  wg.addColorStop(0.55, '#3E9AA8');
  wg.addColorStop(1, '#266E7C');
  ellipse(ctx, cx, cy, p.w * 0.46, p.h * 0.44, wg);

  ctx.save();
  ctx.beginPath();
  ctx.ellipse(cx, cy, p.w * 0.44, p.h * 0.41, 0, 0, Math.PI * 2);
  ctx.clip();

  for (let k = 0; k < 2; k++) {
    const a = time * (0.45 + k * 0.18) + k * 3.1;
    const kx = cx + Math.cos(a) * 48;
    const ky = cy + Math.sin(a * 1.4) * 18;
    const ang = Math.atan2(Math.cos(a * 1.4) * 1.4 * 18, -Math.sin(a) * 48);
    ellipse(ctx, kx, ky, 8, 3.2, k === 0 ? 'rgba(246, 152, 66, 0.72)' : 'rgba(255, 226, 156, 0.72)', ang);
  }

  ctx.strokeStyle = 'rgba(218, 250, 248, 0.42)';
  ctx.lineWidth = 1.5;
  for (let r = 0; r < 3; r++) {
    const prog = (time * 0.38 + r * 0.33) % 1;
    ctx.globalAlpha = (1 - prog) * 0.55;
    ctx.beginPath();
    ctx.ellipse(cx - 26 + r * 30, cy - 4 + (r % 2) * 12, 10 + prog * 34, 4 + prog * 14, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  for (const [lx, ly, rad, hasFlower] of [[cx - 52, cy + 12, 13, true], [cx - 32, cy + 20, 10, false], [cx + 38, cy - 16, 12, true]]) {
    ctx.fillStyle = '#4B9648';
    ctx.beginPath(); ctx.arc(lx, ly, rad, 0.3, Math.PI * 2 - 0.25); ctx.lineTo(lx, ly); ctx.closePath(); ctx.fill();
    if (hasFlower) {
      for (let i = 0; i < 6; i++) {
        const pa = (Math.PI * 2 * i) / 6;
        ellipse(ctx, lx + Math.cos(pa) * 4, ly - 1 + Math.sin(pa) * 3, 3.5, 2, '#FFACC0', pa);
      }
      circle(ctx, lx, ly - 1, 2.2, '#FFE468');
    }
  }
  ctx.restore();

  for (let i = 0; i < 18; i++) {
    const a = (Math.PI * 2 * i) / 18;
    ellipse(ctx, cx + Math.cos(a) * p.w * 0.49, cy + Math.sin(a) * p.h * 0.48, 11, 7, i % 2 === 0 ? '#EAE0C9' : '#D2C3A6', a + Math.PI * 0.5);
  }

  const px = p.x + p.w - 22;
  const py = cy - 18;
  ctx.fillStyle = 'rgba(30, 56, 58, 0.35)';
  ctx.fillRect(px + 2, py + 5, 44, 36);
  for (let plank = 0; plank < 5; plank++) {
    rrect(ctx, px, py + plank * 7.2, 44, 6, 2, plank % 2 === 0 ? '#9D6B3F' : '#8B5B32');
  }
  ctx.fillStyle = '#5B381C';
  ctx.fillRect(px + 2, py - 3, 6, 42);
  ctx.fillRect(px + 34, py - 3, 6, 42);
  ctx.restore();
}

export function drawFarmhouse(ctx, duskFactor, isFestival) {
  const f = LANDMARKS.farmhouse;
  ctx.save();
  rrect(ctx, f.x + 8, f.y + 42, f.w + 8, f.h - 24, 10, 'rgba(46, 56, 26, 0.32)');

  const wallGrad = ctx.createLinearGradient(f.x, f.y + 52, f.x, f.y + f.h);
  wallGrad.addColorStop(0, '#F6E8CC');
  wallGrad.addColorStop(1, '#E2CEAA');
  rrect(ctx, f.x + 10, f.y + 54, f.w - 20, f.h - 54, 4, wallGrad);

  ctx.fillStyle = '#C9B99C';
  ctx.fillRect(f.x + 10, f.y + f.h - 14, f.w - 20, 14);
  for (let row = 0; row < 4; row++) {
    ctx.fillStyle = row % 2 === 0 ? '#DDD0B6' : '#CFC0A3';
    ctx.fillRect(f.x + 10, f.y + 62 + row * 18, 12, 14);
    ctx.fillRect(f.x + f.w - 22, f.y + 62 + row * 18, 12, 14);
  }

  const dx = f.doorX;
  const dy = f.y + f.h;
  rrect(ctx, dx - 22, dy - 56, 44, 56, [22, 22, 0, 0], '#C2B296');
  rrect(ctx, dx - 17, dy - 51, 34, 51, [17, 17, 0, 0], '#6E4222');
  ctx.strokeStyle = '#4B2B13'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(dx, dy - 50); ctx.lineTo(dx, dy); ctx.stroke();
  circle(ctx, dx + 9, dy - 22, 3, '#F2C14B');

  for (const wx of [f.x + 34, f.x + f.w - 64]) {
    const wy = f.y + 82;
    ctx.fillStyle = '#5E7C45';
    ctx.fillRect(wx - 7, wy, 7, 28);
    ctx.fillRect(wx + 30, wy, 7, 28);
    ctx.fillStyle = duskFactor > 0.25 ? '#FFCA57' : '#658DA0';
    ctx.fillRect(wx, wy, 30, 28);
    if (duskFactor > 0.25) {
      ctx.fillStyle = `rgba(255, 240, 170, ${Math.min(1, duskFactor * 1.1)})`;
      ctx.fillRect(wx + 2, wy + 2, 26, 24);
    }
    ctx.strokeStyle = '#6E4222'; ctx.lineWidth = 2.4;
    ctx.strokeRect(wx, wy, 30, 28);
    ctx.beginPath();
    ctx.moveTo(wx + 15, wy); ctx.lineTo(wx + 15, wy + 28);
    ctx.moveTo(wx, wy + 14); ctx.lineTo(wx + 30, wy + 14);
    ctx.stroke();

    ctx.fillStyle = PALETTE.terracotta;
    ctx.fillRect(wx - 3, wy + 27, 36, 8);
    ellipse(ctx, wx + 15, wy + 27, 16, 4.5, '#4B8A3F');
    for (const fx of [wx + 6, wx + 15, wx + 24]) circle(ctx, fx, wy + 25, 2.8, '#E64638');
  }

  ctx.fillStyle = '#3F2B1A'; ctx.fillRect(dx + 22, dy - 42, 8, 12);
  ctx.fillStyle = duskFactor > 0.2 ? '#FFE37A' : '#E7CA88'; ctx.fillRect(dx + 23.5, dy - 40, 5, 8);

  ctx.fillStyle = '#CFC0A3'; ctx.fillRect(f.x + 136, f.y + 4, 24, 42);
  ctx.fillStyle = PALETTE.terracottaDark; ctx.fillRect(f.x + 133, f.y + 2, 30, 6);

  ctx.fillStyle = PALETTE.terracottaDark;
  ctx.beginPath(); ctx.moveTo(f.x - 4, f.y + 62); ctx.lineTo(f.x + f.w * 0.5, f.y + 10); ctx.lineTo(f.x + f.w + 4, f.y + 62); ctx.closePath(); ctx.fill();

  const roofGrad = ctx.createLinearGradient(f.x, f.y + 12, f.x, f.y + 60);
  roofGrad.addColorStop(0, '#E3835B'); roofGrad.addColorStop(0.55, '#C86340'); roofGrad.addColorStop(1, '#A44A2D');
  ctx.fillStyle = roofGrad;
  ctx.beginPath(); ctx.moveTo(f.x, f.y + 58); ctx.lineTo(f.x + f.w * 0.5, f.y + 12); ctx.lineTo(f.x + f.w, f.y + 58); ctx.closePath(); ctx.fill();

  ctx.strokeStyle = 'rgba(116, 44, 24, 0.38)'; ctx.lineWidth = 1.4;
  for (let row = 1; row <= 4; row++) {
    const ry = f.y + 16 + row * 10;
    const span = (f.w * 0.48 * row) / 4.4;
    ctx.beginPath(); ctx.moveTo(f.x + f.w * 0.5 - span, ry); ctx.lineTo(f.x + f.w * 0.5 + span, ry); ctx.stroke();
  }
  if (isFestival) drawBunting(ctx, f.x + 14, f.y + 62, f.x + f.w - 14, f.y + 62);
  ctx.restore();
}

export function drawShippingCrate(ctx, basketCount, bounce) {
  const c = LANDMARKS.crate;
  const scaleY = 1 + Math.sin(bounce * Math.PI) * 0.14;
  ctx.save();
  ctx.translate(c.x + c.w * 0.5, c.y + c.h);
  ctx.scale(1 / Math.sqrt(scaleY), scaleY);
  ctx.translate(-(c.x + c.w * 0.5), -(c.y + c.h));

  rrect(ctx, c.x + 3, c.y + 18, c.w + 4, c.h - 10, 6, 'rgba(46, 56, 26, 0.3)');
  rrect(ctx, c.x, c.y + 14, c.w, c.h - 14, 6, '#7A4C28');
  ctx.fillStyle = '#A77344';
  ctx.fillRect(c.x + 5, c.y + 20, c.w - 10, 12);
  ctx.fillRect(c.x + 5, c.y + 36, c.w - 10, 12);

  ctx.fillStyle = '#E8B848';
  for (const [bx, by] of [[c.x + 2, c.y + 16], [c.x + c.w - 8, c.y + 16], [c.x + 2, c.y + c.h - 8], [c.x + c.w - 8, c.y + c.h - 8]]) {
    ctx.fillRect(bx, by, 6, 6);
  }

  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i % 2 === 0 ? PALETTE.terracotta : '#FBF0D6';
    ctx.fillRect(c.x - 4 + i * ((c.w + 8) / 6), c.y + 4, (c.w + 8) / 6, 13);
  }
  ctx.strokeStyle = '#6E3622'; ctx.lineWidth = 1.5;
  ctx.strokeRect(c.x - 4, c.y + 4, c.w + 8, 13);

  const cols = ['#E7B634', '#D93B2B', '#8856DE', '#DF7420', '#9ED45D'];
  for (let i = 0; i < (basketCount > 0 ? 5 : 3); i++) circle(ctx, c.x + 18 + i * 11, c.y + 20, 6.5, cols[i]);

  circle(ctx, c.x + c.w * 0.5, c.y + 41, 9, '#F7C948');
  ctx.fillStyle = '#6E4218';
  ctx.font = '800 10px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SHIP', c.x + c.w * 0.5, c.y + 44.5);
  ctx.restore();
}

export function drawStoneWell(ctx) {
  const w = LANDMARKS.well;
  const cx = w.x + w.w * 0.5;
  const cy = w.y + w.h * 0.5 + 8;
  ctx.save();
  ellipse(ctx, cx + 2, cy + 12, 26, 12, 'rgba(46, 56, 26, 0.28)');
  rrect(ctx, cx - 21, cy - 8, 42, 24, [4, 4, 14, 14], '#C8B99D');
  ellipse(ctx, cx, cy - 8, 22, 9, '#EAE0C9');
  ellipse(ctx, cx, cy - 8, 16, 6, '#3C94A2');
  ctx.fillStyle = '#6E4423';
  ctx.fillRect(cx - 18, cy - 34, 4, 28);
  ctx.fillRect(cx + 14, cy - 34, 4, 28);
  ctx.fillStyle = PALETTE.terracotta;
  ctx.beginPath(); ctx.moveTo(cx - 26, cy - 28); ctx.lineTo(cx, cy - 46); ctx.lineTo(cx + 26, cy - 28); ctx.closePath(); ctx.fill();
  ctx.restore();
}

export function drawWindmillTower(ctx, duskFactor, upgraded, isFestival) {
  const m = LANDMARKS.windmill;
  const cx = m.hubX;
  const baseY = m.y + m.h;
  ctx.save();
  ellipse(ctx, cx + 10, baseY - 2, 56, 18, 'rgba(46, 56, 26, 0.34)');

  const towerGrad = ctx.createLinearGradient(cx - 46, baseY, cx + 46, baseY);
  towerGrad.addColorStop(0, '#EFE4CB'); towerGrad.addColorStop(0.6, '#DFD0B2'); towerGrad.addColorStop(1, '#BAA98B');
  ctx.fillStyle = towerGrad;
  ctx.beginPath();
  ctx.moveTo(cx - 44, baseY); ctx.lineTo(cx - 30, m.y + 38); ctx.lineTo(cx + 30, m.y + 38); ctx.lineTo(cx + 44, baseY);
  ctx.closePath(); ctx.fill();

  ctx.strokeStyle = 'rgba(136, 120, 94, 0.35)'; ctx.lineWidth = 1.4;
  for (let row = 0; row < 5; row++) {
    const ry = m.y + 58 + row * 22;
    const hw = 31 + row * 2.6;
    ctx.beginPath(); ctx.moveTo(cx - hw, ry); ctx.lineTo(cx + hw, ry); ctx.stroke();
  }

  rrect(ctx, cx - 14, baseY - 38, 28, 38, [14, 14, 0, 0], '#6B4021');
  rrect(ctx, cx - 10, m.y + 80, 20, 24, [10, 10, 2, 2], duskFactor > 0.22 ? '#FFD15C' : '#587E90');
  ctx.strokeStyle = '#6E4526'; ctx.lineWidth = 2; ctx.stroke();

  for (const [sx, sy] of [[cx - 38, baseY - 8], [cx - 26, baseY - 5], [cx + 34, baseY - 7]]) {
    ellipse(ctx, sx, sy, 10, 8, '#EFE3C2');
    ctx.strokeStyle = '#BBA982'; ctx.lineWidth = 1.2; ctx.stroke();
  }

  const capGrad = ctx.createLinearGradient(cx - 34, m.y + 40, cx + 34, m.y + 40);
  capGrad.addColorStop(0, '#E4845C'); capGrad.addColorStop(0.55, '#C6603E'); capGrad.addColorStop(1, '#923E23');
  ctx.fillStyle = capGrad;
  ctx.beginPath(); ctx.moveTo(cx - 36, m.y + 42); ctx.quadraticCurveTo(cx, m.y - 6, cx + 36, m.y + 42); ctx.closePath(); ctx.fill();

  if (upgraded) {
    ctx.fillStyle = '#F7C948';
    ctx.beginPath(); ctx.moveTo(cx, m.y - 12); ctx.lineTo(cx - 5, m.y + 10); ctx.lineTo(cx + 5, m.y + 10); ctx.closePath(); ctx.fill();
    circle(ctx, cx, m.y - 12, 4.5, '#F7C948');
    ctx.strokeStyle = '#538E43'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(cx, m.y + 46, 30, 0.25, Math.PI - 0.25); ctx.stroke();
    for (let i = 0; i < 5; i++) {
      const a = 0.55 + i * 0.5;
      circle(ctx, cx + Math.cos(a) * 30, m.y + 46 + Math.sin(a) * 14, 3.2, i % 2 === 0 ? '#FFD757' : '#FF7B66');
    }
  }
  if (isFestival) drawBunting(ctx, cx - 44, m.y + 72, cx + 44, m.y + 72);
  ctx.restore();
}

export function drawWindmillSails(ctx, angle, upgraded) {
  const m = LANDMARKS.windmill;
  const cx = m.hubX;
  const cy = m.hubY;
  ctx.save();
  ctx.save();
  ctx.translate(cx + 12, m.y + m.h + 4);
  ctx.scale(1, 0.28);
  ctx.rotate(angle);
  ctx.fillStyle = 'rgba(46, 56, 26, 0.14)';
  for (let i = 0; i < 4; i++) { ctx.rotate(Math.PI * 0.5); ctx.fillRect(8, -8, 66, 18); }
  ctx.restore();

  ctx.translate(cx, cy);
  ctx.rotate(angle);
  for (let i = 0; i < 4; i++) {
    ctx.save();
    ctx.rotate((Math.PI * 0.5) * i);
    ctx.fillStyle = '#6D4221'; ctx.fillRect(0, -3, 74, 6);
    rrect(ctx, 16, 3, 56, 18, 3, upgraded ? '#FFF4CE' : '#FAF0D6');
    ctx.strokeStyle = upgraded ? '#D9A136' : '#A67A4D'; ctx.lineWidth = 1.4;
    ctx.strokeRect(16, 3, 56, 18);
    for (let lx = 28; lx < 70; lx += 12) { ctx.beginPath(); ctx.moveTo(lx, 3); ctx.lineTo(lx, 21); ctx.stroke(); }
    ctx.restore();
  }
  circle(ctx, 0, 0, 10, '#5B371B');
  circle(ctx, 0, 0, 5.5, upgraded ? '#FFD55A' : '#D9A75A');
  ctx.restore();
}

export function drawHenCoop(ctx, duskFactor) {
  const c = LANDMARKS.coop;
  ctx.save();
  rrect(ctx, c.x + 4, c.y + 34, c.w + 4, c.h - 28, 8, 'rgba(46, 56, 26, 0.3)');
  rrect(ctx, c.x + 8, c.y + 32, c.w - 16, c.h - 32, 4, '#9D693C');
  ctx.strokeStyle = '#683E1E'; ctx.lineWidth = 1.4;
  for (let px = c.x + 18; px < c.x + c.w - 10; px += 12) {
    ctx.beginPath(); ctx.moveTo(px, c.y + 34); ctx.lineTo(px, c.y + c.h); ctx.stroke();
  }
  rrect(ctx, c.x + 24, c.y + c.h - 26, 22, 26, [11, 11, 0, 0], '#3B2210');
  ctx.fillStyle = '#BA8650';
  ctx.beginPath();
  ctx.moveTo(c.x + 24, c.y + c.h); ctx.lineTo(c.x + 46, c.y + c.h);
  ctx.lineTo(c.x + 40, c.y + c.h + 15); ctx.lineTo(c.x + 18, c.y + c.h + 15);
  ctx.closePath(); ctx.fill();

  ctx.fillStyle = duskFactor > 0.25 ? '#FFCF62' : '#58737E';
  ctx.fillRect(c.x + 64, c.y + 46, 22, 18);
  ctx.strokeStyle = '#5E381B'; ctx.lineWidth = 2;
  ctx.strokeRect(c.x + 64, c.y + 46, 22, 18);

  ctx.fillStyle = PALETTE.terracotta;
  ctx.beginPath(); ctx.moveTo(c.x - 2, c.y + 36); ctx.lineTo(c.x + c.w * 0.5, c.y + 4); ctx.lineTo(c.x + c.w + 2, c.y + 36); ctx.closePath(); ctx.fill();
  ctx.fillStyle = PALETTE.terracottaLight;
  ctx.beginPath(); ctx.moveTo(c.x + 4, c.y + 33); ctx.lineTo(c.x + c.w * 0.5, c.y + 8); ctx.lineTo(c.x + c.w * 0.5 + 4, c.y + 33); ctx.closePath(); ctx.fill();
  ctx.restore();
}

export function drawHayTrough(ctx) {
  const t = LANDMARKS.hayTrough;
  ctx.save();
  rrect(ctx, t.x + 2, t.y + 14, t.w + 2, t.h - 8, 8, 'rgba(46, 56, 26, 0.26)');
  rrect(ctx, t.x, t.y + 4, 40, 28, 7, '#E5B946');
  ctx.strokeStyle = '#BA8522'; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(t.x + 12, t.y + 4); ctx.lineTo(t.x + 12, t.y + 32);
  ctx.moveTo(t.x + 28, t.y + 4); ctx.lineTo(t.x + 28, t.y + 32);
  ctx.stroke();
  rrect(ctx, t.x + 44, t.y + 12, 34, 22, 4, '#754825');
  ctx.fillStyle = '#5BB9C2';
  ctx.fillRect(t.x + 48, t.y + 16, 26, 10);
  ctx.restore();
}

export function drawScarecrow(ctx, time) {
  const s = LANDMARKS.scarecrow;
  ctx.save();
  ctx.translate(s.x, s.y);
  ellipse(ctx, 0, 6, 13, 5, 'rgba(46, 56, 26, 0.28)');
  ctx.rotate(Math.sin(time * 1.9) * 0.04);
  ctx.fillStyle = '#6E4322';
  ctx.fillRect(-3, -44, 6, 48);
  ctx.fillRect(-20, -34, 40, 5);
  rrect(ctx, -10, -36, 20, 22, 4, '#C95E3E');
  circle(ctx, 0, -45, 9, '#E6C993');
  ellipse(ctx, 0, -51, 16, 4.5, '#E8BE5A');
  ctx.fillStyle = '#E8BE5A';
  ctx.beginPath(); ctx.arc(0, -53, 8, Math.PI, 0); ctx.fill();
  ctx.restore();
}

export function drawCypressTree(ctx, x, y, scale, time) {
  const sway = Math.sin(time * 1.4 + x * 0.03) * 2.2;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ellipse(ctx, 8, 4, 18, 8, 'rgba(38, 52, 22, 0.3)');
  ctx.fillStyle = '#694426'; ctx.fillRect(-4, -14, 8, 18);
  const g = ctx.createLinearGradient(-16, -78, 16, -12);
  g.addColorStop(0, '#5B8443'); g.addColorStop(0.5, '#3E6532'); g.addColorStop(1, '#2D4C25');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(sway, -88);
  ctx.bezierCurveTo(18 + sway * 0.5, -56, 17, -22, 8, -10);
  ctx.lineTo(-8, -10);
  ctx.bezierCurveTo(-17, -22, -18 + sway * 0.5, -56, sway, -88);
  ctx.closePath(); ctx.fill();
  ellipse(ctx, -5 + sway * 0.4, -48, 5, 24, 'rgba(176, 212, 114, 0.28)', 0.08);
  ctx.restore();
}

export function drawOliveTree(ctx, x, y, scale, time) {
  const sway = Math.sin(time * 1.2 + y * 0.04) * 1.5;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ellipse(ctx, 6, 5, 28, 11, 'rgba(38, 52, 22, 0.28)');
  ctx.strokeStyle = '#73543A'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, 2); ctx.quadraticCurveTo(-4, -14, 2, -26); ctx.stroke();
  for (const [px, py, r, col] of [[-16 + sway, -34, 18, '#6B8D57'], [14 + sway, -32, 17, '#587846'], [0 + sway, -44, 21, '#7D9E66'], [-8 + sway, -48, 13, '#9AB87E']]) {
    circle(ctx, px, py, r, col);
  }
  ctx.restore();
}

export function drawStoneLantern(ctx, x, y, duskFactor) {
  ctx.save();
  ctx.translate(x, y);
  ellipse(ctx, 2, 3, 10, 4.5, 'rgba(42, 54, 24, 0.26)');
  ctx.fillStyle = '#C6B89E'; ctx.fillRect(-4, -18, 8, 19);
  ctx.fillStyle = '#E6DCC6'; ctx.fillRect(-7, -28, 14, 11);
  ctx.fillStyle = duskFactor > 0.2 ? '#FFE37A' : '#859699'; ctx.fillRect(-4, -26, 8, 7);
  ctx.fillStyle = '#B5A58B';
  ctx.beginPath(); ctx.moveTo(-10, -28); ctx.lineTo(0, -36); ctx.lineTo(10, -28); ctx.closePath(); ctx.fill();
  ctx.restore();
}

function drawBunting(ctx, x1, y1, x2, y2) {
  const colors = ['#E84B3C', '#F7C948', '#4EA5D9', '#9462E6', '#67B85B'];
  ctx.strokeStyle = '#6B4223'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo((x1 + x2) * 0.5, y1 + 12, x2, y2); ctx.stroke();
  for (let i = 1; i < 8; i++) {
    const t = i / 8;
    const px = x1 + (x2 - x1) * t;
    const py = y1 + Math.sin(t * Math.PI) * 7;
    ctx.fillStyle = colors[i % colors.length];
    ctx.beginPath(); ctx.moveTo(px - 4.5, py); ctx.lineTo(px + 4.5, py); ctx.lineTo(px, py + 9); ctx.closePath(); ctx.fill();
  }
}
