import { LANDMARKS, PALETTE, TERRACES, TILE, WORLD_H, WORLD_W } from './farm-config.js';
import { circle, ellipse, rrect, seededRand } from './procedural-textures.js';
import { drawProduceBadgeIcon } from './crop-sprites.js';

function poly(ctx, pts, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
  ctx.fill();
}

function strokeLine(ctx, x1, y1, x2, y2, col, w = 1.5) {
  ctx.strokeStyle = col;
  ctx.lineWidth = w;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function drawStoneWall(ctx, yStart, height, rng) {
  const sh = ctx.createLinearGradient(0, yStart + height, 0, yStart + height + 18);
  sh.addColorStop(0, 'rgba(38,48,20,0.38)');
  sh.addColorStop(1, 'rgba(38,48,20,0)');
  ctx.fillStyle = sh;
  ctx.fillRect(0, yStart + height, WORLD_W, 18);

  ctx.fillStyle = '#86785E'; ctx.fillRect(0, yStart, WORLD_W, height);
  ctx.fillStyle = '#F3EAD5'; ctx.fillRect(0, yStart, WORLD_W, 5);
  ctx.fillStyle = '#CFC0A3'; ctx.fillRect(0, yStart + 5, WORLD_W, 3);

  for (let bx = 0; bx < WORLD_W;) {
    const bw = 32 + Math.floor(rng() * 30);
    rrect(ctx, bx + 1.5, yStart + 8.5, bw - 3, height - 10, 3, rng() < 0.33 ? '#EAE0C8' : rng() < 0.66 ? '#D9CBAF' : '#C7B697');
    ctx.fillStyle = 'rgba(255,252,240,0.4)';
    ctx.fillRect(bx + 3, yStart + 9.5, bw - 7, 2);
    bx += bw;
  }
  for (let i = 0; i < 26; i++) {
    ellipse(ctx, 24 + rng() * (WORLD_W - 48), yStart + 8, 9 + rng() * 9, 4 + rng() * 3, rng() > 0.5 ? '#547D3B' : '#6E9A4A');
  }
}

function drawFlagstonePath(ctx, x, y, w, h, textures, rng) {
  rrect(ctx, x - 4, y - 3, w + 8, h + 7, 13, 'rgba(92,68,38,0.36)');
  rrect(ctx, x - 2, y - 2, w + 4, h + 4, 12, '#BA9C6C');
  ctx.save();
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 10); ctx.clip();
  ctx.fillStyle = textures.flagstone;
  ctx.fillRect(x, y, w, h);
  const sheen = ctx.createLinearGradient(x, y, x, y + h);
  sheen.addColorStop(0, 'rgba(255,250,232,0.16)');
  sheen.addColorStop(1, 'rgba(96,68,34,0.1)');
  ctx.fillStyle = sheen;
  ctx.fillRect(x, y, w, h);
  ctx.restore();
  for (let i = 0; i < Math.floor((w + h) / 70); i++) {
    const onH = rng() > 0.5;
    ellipse(ctx, onH ? x + 10 + rng() * (w - 20) : (rng() > 0.5 ? x - 1 : x + w + 1), onH ? (rng() > 0.5 ? y - 1 : y + h + 1) : y + 10 + rng() * (h - 20), 5, 3, textures.theme.grassStrokes[1]);
  }
}

function drawTerraceBedFrame(ctx, terrace, unlocked, textures, rng) {
  const { originX: x, originY: y, cols, rows, id } = terrace;
  const w = cols * TILE;
  const h = rows * TILE;
  rrect(ctx, x - 6, y - 2, w + 18, h + 18, 12, 'rgba(42,54,22,0.34)');

  if (!unlocked) {
    rrect(ctx, x - 6, y - 6, w + 12, h + 12, 10, textures.theme.grassBase);
    for (let i = 0; i < 60; i++) {
      const gx = x + 10 + rng() * (w - 20);
      const gy = y + 10 + rng() * (h - 20);
      ellipse(ctx, gx, gy, 7 + rng() * 5, 4 + rng() * 3, textures.theme.grassStrokes[i % 4]);
      if (rng() > 0.65) circle(ctx, gx, gy - 3, 2.5, rng() > 0.4 ? '#9A72DC' : '#F4D87A');
    }
    ctx.strokeStyle = '#5E391C'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.roundRect(x - 6, y - 6, w + 12, h + 12, 8); ctx.stroke();
    const sx = x + w * 0.5; const sy = y + h * 0.5;
    rrect(ctx, sx - 94, sy - 27, 188, 62, 10, 'rgba(40,26,12,0.38)');
    rrect(ctx, sx - 96, sy - 32, 192, 60, 10, '#6B4223');
    rrect(ctx, sx - 90, sy - 26, 180, 48, 7, '#F8ECD0');
    ctx.textAlign = 'center';
    ctx.fillStyle = '#4B2E16'; ctx.font = '700 13px Georgia,serif';
    ctx.fillText('EAST VINEYARD TERRACE', sx, sy - 6);
    ctx.fillStyle = '#9E541E'; ctx.font = '700 12px system-ui,sans-serif';
    ctx.fillText('Unlock for 380g  [B]', sx, sy + 13);
    return;
  }

  rrect(ctx, x - 10, y - 9, w + 20, h + 20, 10, '#9E8D70');
  rrect(ctx, x - 10, y - 9, w + 20, h + 14, 10, '#E8DEC6');
  rrect(ctx, x - 2, y - 2, w + 4, h + 4, 5, '#726249');
  for (let sx = x; sx < x + w; sx += 38) {
    strokeLine(ctx, sx, y - 9, sx, y - 1, 'rgba(122,106,80,0.6)');
    strokeLine(ctx, sx, y + h + 1, sx, y + h + 9, 'rgba(122,106,80,0.6)');
  }
  ctx.save();
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 3); ctx.clip();
  ctx.fillStyle = textures.meadow; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = id === 'east' ? 'rgba(255,240,178,0.1)' : 'rgba(255,250,210,0.06)';
  ctx.fillRect(x, y, w, h);
  ctx.restore();

  for (const [cx, cy] of [[x - 9, y - 8], [x + w + 9, y - 8], [x - 9, y + h + 7], [x + w + 9, y + h + 7]]) {
    circle(ctx, cx + 1, cy + 3, 8, 'rgba(42,52,20,0.32)');
    circle(ctx, cx, cy + 2, 7.5, PALETTE.terracottaDark);
    circle(ctx, cx, cy, 7, PALETTE.terracotta);
    circle(ctx, cx, cy - 1, 4.6, '#48883C');
    circle(ctx, cx + 1.5, cy - 2, 2.2, textures.theme.flowers[0]);
    circle(ctx, cx - 2, cy - 1, 1.8, '#FF7662');
  }
}

export function buildTerrainLayer(seasonIndex, eastUnlocked, textures) {
  const canvas = document.createElement('canvas');
  canvas.width = WORLD_W; canvas.height = WORLD_H;
  const ctx = canvas.getContext('2d');
  const rng = seededRand(4207 + seasonIndex * 911);
  const theme = textures.theme;

  const sky = ctx.createLinearGradient(0, 0, 0, 118);
  sky.addColorStop(0, theme.skyTop); sky.addColorStop(0.55, theme.skyMid); sky.addColorStop(1, theme.skyLow);
  ctx.fillStyle = sky; ctx.fillRect(0, 0, WORLD_W, 118);

  for (const [cx, cy, rx, ry] of [[210, 32, 72, 16], [535, 24, 96, 19], [970, 34, 82, 17]]) {
    ellipse(ctx, cx, cy + 3, rx * 0.94, ry * 0.85, 'rgba(218,198,176,0.32)');
    ellipse(ctx, cx, cy, rx, ry, 'rgba(255,252,242,0.68)');
    ellipse(ctx, cx - rx * 0.28, cy - 4, rx * 0.45, ry * 0.72, 'rgba(255,255,250,0.65)');
  }

  ctx.fillStyle = theme.hillFar;
  ctx.beginPath(); ctx.moveTo(0, 118);
  for (let x = 0; x <= WORLD_W; x += 56) ctx.lineTo(x, 62 + Math.sin(x * 0.0052 + 0.5) * 19 + Math.cos(x * 0.011) * 7);
  ctx.lineTo(WORLD_W, 118); ctx.closePath(); ctx.fill();

  for (const cx of [146, 158, 444, 456, 634, 646, 1082, 1096, 1110]) ellipse(ctx, cx, 72, 5, 19, seasonIndex === 2 ? '#7C3E22' : '#4B6B36');
  ctx.fillStyle = '#EFE0BE'; ctx.fillRect(580, 60, 28, 18);
  poly(ctx, [[576, 62], [594, 51], [612, 62]], PALETTE.terracotta);

  ctx.fillStyle = theme.hillNear;
  ctx.beginPath(); ctx.moveTo(0, 122);
  for (let x = 0; x <= WORLD_W; x += 48) ctx.lineTo(x, 90 + Math.sin(x * 0.007 + 2.2) * 14 + Math.cos(x * 0.016) * 5);
  ctx.lineTo(WORLD_W, 122); ctx.closePath(); ctx.fill();

  ctx.fillStyle = textures.meadow;
  ctx.fillRect(0, 120, WORLD_W, WORLD_H - 120);

  const sunGlow = ctx.createRadialGradient(420, 260, 60, 580, 420, 760);
  sunGlow.addColorStop(0, 'rgba(255,248,202,0.24)');
  sunGlow.addColorStop(0.55, 'rgba(255,242,180,0.05)');
  sunGlow.addColorStop(1, 'rgba(42,58,22,0.24)');
  ctx.fillStyle = sunGlow; ctx.fillRect(0, 120, WORLD_W, WORLD_H - 120);

  drawStoneWall(ctx, 112, 23, rng);

  for (let i = 0; i < 108; i++) {
    const gx = 18 + rng() * (WORLD_W - 36);
    const gy = 148 + rng() * (WORLD_H - 170);
    const col = theme.flowers[Math.floor(rng() * theme.flowers.length)];
    circle(ctx, gx, gy, 2.3, col);
    if (rng() > 0.5) circle(ctx, gx + 4.5, gy + 2, 1.8, col);
    if (seasonIndex === 1 && gy < 175 && rng() > 0.45) { circle(ctx, gx, gy, 4.5, '#FFD23F'); circle(ctx, gx, gy, 2.1, '#6E3E16'); }
  }

  drawFlagstonePath(ctx, 128, 226, 738, 46, textures, rng);
  drawFlagstonePath(ctx, 540, 236, 46, 368, textures, rng);
  drawFlagstonePath(ctx, 290, 568, 636, 46, textures, rng);
  drawFlagstonePath(ctx, 862, 240, 40, 360, textures, rng);
  drawFlagstonePath(ctx, 884, 406, 48, 56, textures, rng);

  const past = LANDMARKS.pasture;
  ctx.save();
  ctx.beginPath(); ctx.roundRect(past.x + 2, past.y + 2, past.w - 4, past.h - 4, 12); ctx.clip();
  ctx.fillStyle = textures.meadow; ctx.fillRect(past.x, past.y, past.w, past.h);
  ctx.fillStyle = seasonIndex === 2 ? 'rgba(218,176,86,0.14)' : 'rgba(130,196,82,0.14)';
  ctx.fillRect(past.x, past.y, past.w, past.h);
  ctx.restore();
  drawFenceRun(ctx, past.x, past.y, past.x + past.w, past.y, true);
  drawFenceRun(ctx, past.x + past.w, past.y, past.x + past.w, past.y + past.h, false);
  drawFenceRun(ctx, past.x, past.y, past.x, past.gateY1, false);
  drawFenceRun(ctx, past.x, past.gateY2, past.x, past.y + past.h, false);

  drawTerraceBedFrame(ctx, TERRACES[0], true, textures, rng);
  drawTerraceBedFrame(ctx, TERRACES[1], eastUnlocked, textures, rng);

  rrect(ctx, 326, 618, 112, 34, 8, 'rgba(42,54,22,0.28)');
  rrect(ctx, 324, 614, 112, 32, 8, '#D7C8AC');
  rrect(ctx, 327, 616, 106, 26, 6, '#EAE0C9');

  for (const [lx, ly] of [[314, 636], [446, 642], [688, 638], [734, 644], [940, 624], [1010, 632]]) {
    ellipse(ctx, lx + 3, ly + 8, 18, 7, 'rgba(42,56,20,0.28)');
    ellipse(ctx, lx, ly, 16, 11, seasonIndex === 2 ? '#7C8748' : '#58844E');
    for (let k = -2; k <= 2; k++) ellipse(ctx, lx + k * 5, ly - 6 + Math.abs(k), 2.4, 6.2, '#8F62DE', k * 0.14);
  }
  drawDecorativeHandcart(ctx, 514, 642);
  return canvas;
}

export function drawFenceRun(ctx, x1, y1, x2, y2, horizontal) {
  ctx.save();
  ctx.lineCap = 'round';
  if (horizontal) {
    strokeLine(ctx, x1 + 4, y1 + 8, x2 + 4, y2 + 8, 'rgba(38,48,18,0.34)', 7);
    for (const dy of [-10, -2]) {
      strokeLine(ctx, x1, y1 + dy, x2, y2 + dy, '#563218', 5.5);
      strokeLine(ctx, x1, y1 + dy - 1.2, x2, y2 + dy - 1.2, '#AD7B4A', 2.2);
    }
    const count = Math.max(2, Math.round(Math.abs(x2 - x1) / 48));
    for (let i = 0; i <= count; i++) {
      const px = x1 + ((x2 - x1) * i) / count;
      ctx.fillStyle = '#4E2D14'; ctx.fillRect(px - 4.5, y1 - 16, 9, 22);
      ctx.fillStyle = '#B88450'; ctx.fillRect(px - 3.5, y1 - 16, 5.5, 5);
    }
  } else {
    strokeLine(ctx, x1, y1 - 6, x2, y2 - 6, '#563218', 5.5);
    strokeLine(ctx, x1 - 1, y1 - 6, x2 - 1, y2 - 6, '#AD7B4A', 2);
    const count = Math.max(2, Math.round(Math.abs(y2 - y1) / 46));
    for (let i = 0; i <= count; i++) {
      const py = y1 + ((y2 - y1) * i) / count;
      ctx.fillStyle = '#4E2D14'; ctx.fillRect(x1 - 4.5, py - 14, 9, 19);
      ctx.fillStyle = '#B88450'; ctx.fillRect(x1 - 3.5, py - 14, 5.5, 4);
    }
  }
  ctx.restore();
}

function drawDecorativeHandcart(ctx, x, y) {
  ellipse(ctx, x + 4, y + 12, 34, 10, 'rgba(40,50,20,0.32)');
  strokeLine(ctx, x - 24, y + 2, x - 42, y + 6, '#5C371B', 4);
  rrect(ctx, x - 24, y - 14, 48, 22, 4, '#8A562C');
  ctx.fillStyle = '#B57F4C'; ctx.fillRect(x - 22, y - 12, 44, 6);
  ellipse(ctx, x - 4, y - 13, 15, 8, '#E6B948');
  circle(ctx, x + 12, y - 12, 7, PALETTE.terracotta);
  ctx.strokeStyle = '#4E2D14'; ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.arc(x + 6, y + 7, 11, 0, Math.PI * 2); ctx.stroke();
}

export function drawPond(ctx, time) {
  const p = LANDMARKS.pond;
  const cx = p.x + p.w * 0.5; const cy = p.y + p.h * 0.5;
  ctx.save();
  ellipse(ctx, cx + 5, cy + 6, p.w * 0.52, p.h * 0.53, 'rgba(34,50,20,0.36)');
  ellipse(ctx, cx, cy, p.w * 0.52, p.h * 0.52, '#C2B296');
  const wg = ctx.createRadialGradient(cx - 28, cy - 14, 10, cx, cy, p.w * 0.52);
  wg.addColorStop(0, '#78DCE0'); wg.addColorStop(0.5, '#3E9BA9'); wg.addColorStop(1, '#205F6D');
  ellipse(ctx, cx, cy, p.w * 0.46, p.h * 0.44, wg);

  ctx.save();
  ctx.beginPath(); ctx.ellipse(cx, cy, p.w * 0.44, p.h * 0.41, 0, 0, Math.PI * 2); ctx.clip();
  for (let i = 0; i < 3; i++) ellipse(ctx, cx - 44 + i * 42 + Math.sin(time * 1.4 + i) * 10, cy - 12 + (i % 2) * 20, 20, 4, 'rgba(218,252,250,0.24)', -0.2);
  for (let k = 0; k < 3; k++) {
    const a = time * (0.42 + k * 0.16) + k * 2.1;
    ellipse(ctx, cx + Math.cos(a) * (40 + k * 8), cy + Math.sin(a * 1.35) * 17, 8.5, 3.2, k === 1 ? 'rgba(255,224,146,0.8)' : 'rgba(246,134,52,0.82)', Math.atan2(Math.cos(a * 1.35) * 23, -Math.sin(a) * (40 + k * 8)));
  }
  ctx.strokeStyle = 'rgba(222,252,250,0.48)'; ctx.lineWidth = 1.6;
  for (let r = 0; r < 3; r++) {
    const pr = (time * 0.38 + r * 0.33) % 1;
    ctx.globalAlpha = (1 - pr) * 0.6;
    ctx.beginPath(); ctx.ellipse(cx - 26 + r * 30, cy - 4 + (r % 2) * 12, 10 + pr * 34, 4 + pr * 14, 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  for (const [lx, ly, rad, fl] of [[cx - 52, cy + 12, 13, true], [cx - 32, cy + 20, 10, false], [cx + 38, cy - 16, 12, true]]) {
    ctx.fillStyle = '#479444';
    ctx.beginPath(); ctx.arc(lx, ly, rad, 0.3, Math.PI * 2 - 0.25); ctx.lineTo(lx, ly); ctx.closePath(); ctx.fill();
    if (fl) {
      for (let i = 0; i < 6; i++) { const pa = (Math.PI * 2 * i) / 6; ellipse(ctx, lx + Math.cos(pa) * 4, ly - 1 + Math.sin(pa) * 3, 3.5, 2, '#FFACC0', pa); }
      circle(ctx, lx, ly - 1, 2.2, '#FFE468');
    }
  }
  ctx.restore();

  for (let i = 0; i < 18; i++) {
    const a = (Math.PI * 2 * i) / 18;
    ellipse(ctx, cx + Math.cos(a) * p.w * 0.49, cy + Math.sin(a) * p.h * 0.48, 11.5, 7, i % 2 === 0 ? '#ECE2CB' : '#CEBEA0', a + Math.PI * 0.5);
  }
  const px = p.x + p.w - 22; const py = cy - 18;
  ctx.fillStyle = 'rgba(24,52,54,0.4)'; ctx.fillRect(px + 3, py + 5, 44, 36);
  for (let pl = 0; pl < 5; pl++) rrect(ctx, px, py + pl * 7.2, 44, 6, 2, pl % 2 === 0 ? '#A57142' : '#8B5B32');
  ctx.fillStyle = '#573418'; ctx.fillRect(px + 2, py - 3, 6, 42); ctx.fillRect(px + 34, py - 3, 6, 42);
  ctx.restore();
}

export function drawFarmhouse(ctx, duskFactor, isFestival, textures) {
  const f = LANDMARKS.farmhouse;
  ctx.save();
  rrect(ctx, f.x + 16, f.y + 48, f.w + 6, f.h - 28, 10, 'rgba(38,48,18,0.36)');
  ctx.save();
  ctx.beginPath(); ctx.roundRect(f.x + 10, f.y + 54, f.w - 20, f.h - 54, 4); ctx.clip();
  ctx.fillStyle = textures.stucco; ctx.fillRect(f.x + 10, f.y + 54, f.w - 20, f.h - 54);
  ctx.fillStyle = 'rgba(84,54,28,0.24)'; ctx.fillRect(f.x + 10, f.y + 54, f.w - 20, 12);
  ctx.fillStyle = 'rgba(92,62,34,0.14)'; ctx.fillRect(f.x + f.w - 46, f.y + 54, 36, f.h - 54);
  ctx.restore();

  ctx.fillStyle = '#BFAEA0'; ctx.fillRect(f.x + 10, f.y + f.h - 14, f.w - 20, 14);
  for (let r = 0; r < 4; r++) {
    ctx.fillStyle = r % 2 === 0 ? '#E3D6BC' : '#CCBFA1';
    ctx.fillRect(f.x + 10, f.y + 64 + r * 18, 13, 14);
    ctx.fillRect(f.x + f.w - 23, f.y + 64 + r * 18, 13, 14);
  }
  const dx = f.doorX; const dy = f.y + f.h;
  rrect(ctx, dx - 22, dy - 56, 44, 56, [22, 22, 0, 0], '#C6B698');
  rrect(ctx, dx - 17, dy - 51, 34, 51, [17, 17, 0, 0], '#6B3E1F');
  strokeLine(ctx, dx, dy - 50, dx, dy, '#472710', 1.6);
  circle(ctx, dx + 9, dy - 22, 3.2, '#F4C64E');

  for (const wx of [f.x + 34, f.x + f.w - 64]) {
    const wy = f.y + 82;
    ctx.fillStyle = '#50703B'; ctx.fillRect(wx - 8, wy, 8, 28); ctx.fillRect(wx + 30, wy, 8, 28);
    ctx.fillStyle = duskFactor > 0.25 ? '#FFCA57' : '#588296'; ctx.fillRect(wx, wy, 30, 28);
    if (duskFactor > 0.25) { ctx.fillStyle = `rgba(255,240,170,${Math.min(1, duskFactor * 1.15)})`; ctx.fillRect(wx + 2, wy + 2, 26, 24); }
    else { ctx.fillStyle = 'rgba(220,245,255,0.35)'; ctx.fillRect(wx + 3, wy + 3, 10, 9); }
    ctx.strokeStyle = '#6B3E1F'; ctx.lineWidth = 2.4; ctx.strokeRect(wx, wy, 30, 28);
    strokeLine(ctx, wx + 15, wy, wx + 15, wy + 28, '#6B3E1F', 2.2);
    strokeLine(ctx, wx, wy + 14, wx + 30, wy + 14, '#6B3E1F', 2.2);
    ctx.fillStyle = PALETTE.terracotta; ctx.fillRect(wx - 3, wy + 27, 36, 8);
    ellipse(ctx, wx + 15, wy + 27, 16, 4.5, '#48883C');
    for (const fx of [wx + 6, wx + 15, wx + 24]) circle(ctx, fx, wy + 25, 2.9, '#EA4436');
  }

  ctx.fillStyle = '#3B2514'; ctx.fillRect(dx + 22, dy - 42, 8, 12);
  ctx.fillStyle = duskFactor > 0.2 ? '#FFE37A' : '#E7CA88'; ctx.fillRect(dx + 23.5, dy - 40, 5, 8);
  ctx.fillStyle = '#CFC0A3'; ctx.fillRect(f.x + 136, f.y + 4, 24, 42);
  ctx.fillStyle = PALETTE.terracottaDark; ctx.fillRect(f.x + 133, f.y + 2, 30, 6);

  poly(ctx, [[f.x - 5, f.y + 62], [f.x + f.w * 0.5, f.y + 9], [f.x + f.w + 5, f.y + 62]], PALETTE.terracottaDark);
  ctx.save();
  ctx.beginPath(); ctx.moveTo(f.x, f.y + 58); ctx.lineTo(f.x + f.w * 0.5, f.y + 12); ctx.lineTo(f.x + f.w, f.y + 58); ctx.closePath(); ctx.clip();
  ctx.fillStyle = textures.terracotta; ctx.fillRect(f.x, f.y + 10, f.w, 50);
  const sl = ctx.createLinearGradient(f.x, f.y, f.x + f.w, f.y);
  sl.addColorStop(0, 'rgba(255,232,180,0.16)'); sl.addColorStop(0.5, 'rgba(0,0,0,0)'); sl.addColorStop(1, 'rgba(58,22,10,0.28)');
  ctx.fillStyle = sl; ctx.fillRect(f.x, f.y + 10, f.w, 50);
  ctx.restore();
  if (isFestival) drawBunting(ctx, f.x + 14, f.y + 62, f.x + f.w - 14, f.y + 62);
  ctx.restore();
}

export function drawShippingCrate(ctx, basketCount, bounce) {
  const c = LANDMARKS.crate;
  const sy = 1 + Math.sin(bounce * Math.PI) * 0.14;
  ctx.save();
  ctx.translate(c.x + c.w * 0.5, c.y + c.h);
  ctx.scale(1 / Math.sqrt(sy), sy);
  ctx.translate(-(c.x + c.w * 0.5), -(c.y + c.h));
  rrect(ctx, c.x + 6, c.y + 20, c.w + 4, c.h - 12, 6, 'rgba(38,48,18,0.35)');
  rrect(ctx, c.x, c.y + 14, c.w, c.h - 14, 6, '#6E4221');
  ctx.fillStyle = '#A87444'; ctx.fillRect(c.x + 5, c.y + 20, c.w - 10, 12); ctx.fillRect(c.x + 5, c.y + 36, c.w - 10, 12);
  ctx.fillStyle = '#E8B848';
  for (const [bx, by] of [[c.x + 2, c.y + 16], [c.x + c.w - 8, c.y + 16], [c.x + 2, c.y + c.h - 8], [c.x + c.w - 8, c.y + c.h - 8]]) ctx.fillRect(bx, by, 6, 6);
  for (let i = 0; i < 6; i++) rrect(ctx, c.x - 4 + i * ((c.w + 8) / 6), c.y + 3, (c.w + 8) / 6 + 0.5, 14, [2, 2, 5, 5], i % 2 === 0 ? PALETTE.terracotta : '#FBF0D6');
  const cols = ['#E7B634', '#D93B2B', '#8856DE', '#DF7420', '#9ED45D'];
  for (let i = 0; i < (basketCount > 0 ? 5 : 3); i++) circle(ctx, c.x + 18 + i * 11, c.y + 20, 6.5, cols[i]);
  circle(ctx, c.x + c.w * 0.5, c.y + 41, 9.5, '#F7C948');
  ctx.fillStyle = '#6E4218'; ctx.font = '800 10px system-ui,sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('SHIP', c.x + c.w * 0.5, c.y + 44.5);
  ctx.restore();
}

export function drawStoneWell(ctx, textures) {
  const w = LANDMARKS.well; const cx = w.x + w.w * 0.5; const cy = w.y + w.h * 0.5 + 8;
  ctx.save();
  ellipse(ctx, cx + 5, cy + 13, 27, 12, 'rgba(38,48,18,0.32)');
  rrect(ctx, cx - 21, cy - 8, 42, 24, [4, 4, 14, 14], '#C4B496');
  ellipse(ctx, cx, cy - 8, 22, 9, '#EDE3CC');
  ellipse(ctx, cx, cy - 8, 16, 6, '#3992A2');
  ctx.fillStyle = '#683E1E'; ctx.fillRect(cx - 18, cy - 34, 4.5, 28); ctx.fillRect(cx + 13.5, cy - 34, 4.5, 28);
  ctx.beginPath(); ctx.moveTo(cx - 26, cy - 28); ctx.lineTo(cx, cy - 47); ctx.lineTo(cx + 26, cy - 28); ctx.closePath(); ctx.clip();
  ctx.fillStyle = textures.terracotta; ctx.fillRect(cx - 28, cy - 48, 56, 22);
  ctx.restore();
}

export function drawWindmillTower(ctx, duskFactor, upgraded, isFestival, textures) {
  const m = LANDMARKS.windmill; const cx = m.hubX; const baseY = m.y + m.h;
  ctx.save();
  ellipse(ctx, cx + 14, baseY - 2, 58, 19, 'rgba(38,48,18,0.36)');
  ctx.save();
  ctx.beginPath(); ctx.moveTo(cx - 44, baseY); ctx.lineTo(cx - 30, m.y + 38); ctx.lineTo(cx + 30, m.y + 38); ctx.lineTo(cx + 44, baseY); ctx.closePath(); ctx.clip();
  ctx.fillStyle = textures.stucco; ctx.fillRect(cx - 46, m.y + 36, 92, m.h);
  const cyl = ctx.createLinearGradient(cx - 44, baseY, cx + 44, baseY);
  cyl.addColorStop(0, 'rgba(255,250,232,0.22)'); cyl.addColorStop(0.55, 'rgba(0,0,0,0)'); cyl.addColorStop(1, 'rgba(72,56,36,0.36)');
  ctx.fillStyle = cyl; ctx.fillRect(cx - 46, m.y + 36, 92, m.h);
  for (let r = 0; r < 5; r++) strokeLine(ctx, cx - 44, m.y + 58 + r * 22, cx + 44, m.y + 58 + r * 22, 'rgba(122,106,82,0.42)', 1.4);
  ctx.restore();

  rrect(ctx, cx - 14, baseY - 38, 28, 38, [14, 14, 0, 0], '#653A1C');
  rrect(ctx, cx - 10, m.y + 80, 20, 24, [10, 10, 2, 2], duskFactor > 0.22 ? '#FFD15C' : '#52798C');
  ctx.strokeStyle = '#6B4223'; ctx.lineWidth = 2; ctx.stroke();
  for (const [sx, sy] of [[cx - 38, baseY - 8], [cx - 26, baseY - 5], [cx + 34, baseY - 7]]) { ellipse(ctx, sx, sy, 10, 8, '#EFE3C2'); ctx.strokeStyle = '#B5A178'; ctx.lineWidth = 1.2; ctx.stroke(); }

  ctx.save();
  ctx.beginPath(); ctx.moveTo(cx - 36, m.y + 42); ctx.quadraticCurveTo(cx, m.y - 6, cx + 36, m.y + 42); ctx.closePath(); ctx.clip();
  ctx.fillStyle = textures.terracotta; ctx.fillRect(cx - 38, m.y - 6, 76, 50);
  const cap = ctx.createLinearGradient(cx - 36, m.y, cx + 36, m.y);
  cap.addColorStop(0, 'rgba(255,232,180,0.2)'); cap.addColorStop(1, 'rgba(64,22,10,0.34)');
  ctx.fillStyle = cap; ctx.fillRect(cx - 38, m.y - 6, 76, 50);
  ctx.restore();

  if (upgraded) {
    poly(ctx, [[cx, m.y - 12], [cx - 5, m.y + 10], [cx + 5, m.y + 10]], '#F7C948');
    circle(ctx, cx, m.y - 12, 4.5, '#FFE478');
    ctx.strokeStyle = '#4B883C'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(cx, m.y + 46, 30, 0.25, Math.PI - 0.25); ctx.stroke();
    for (let i = 0; i < 5; i++) { const a = 0.55 + i * 0.5; circle(ctx, cx + Math.cos(a) * 30, m.y + 46 + Math.sin(a) * 14, 3.2, i % 2 === 0 ? '#FFD757' : '#FF7B66'); }
  }
  if (isFestival) drawBunting(ctx, cx - 44, m.y + 72, cx + 44, m.y + 72);
  ctx.restore();
}

export function drawPreservesAnnex(ctx, state, time) {
  if (!state.upgrades.preserves_mill) return;
  const a = LANDMARKS.millAnnex; const art = state.millArtisan;
  ctx.save();
  rrect(ctx, a.x + 8, a.y + 18, a.w + 2, a.h - 10, 8, 'rgba(38,48,18,0.34)');
  rrect(ctx, a.x - 16, a.y + 44, 30, 12, 3, '#C7B89C');
  ctx.fillStyle = '#58C4D4'; ctx.fillRect(a.x - 14, a.y + 47, 26, 6);

  ctx.save();
  ctx.translate(a.x + 8, a.y + 46); ctx.rotate(time * 2.2);
  ctx.strokeStyle = '#6B4021'; ctx.lineWidth = 3.2;
  ctx.beginPath(); ctx.arc(0, 0, 13, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 6; i++) { const ang = (Math.PI * 2 * i) / 6; strokeLine(ctx, 0, 0, Math.cos(ang) * 14, Math.sin(ang) * 14, '#6B4021', 2.6); }
  ctx.restore();

  rrect(ctx, a.x + 16, a.y + 20, a.w - 16, a.h - 20, 6, '#C8B89A');
  rrect(ctx, a.x + 20, a.y + 24, a.w - 24, a.h - 28, 4, '#E5D8BE');

  const glow = 0.72 + 0.28 * Math.sin(time * 7);
  rrect(ctx, a.x + 28, a.y + 44, 28, 16, [8, 8, 2, 2], '#3B2012');
  ellipse(ctx, a.x + 42, a.y + 54, 11, 5, `rgba(255,134,42,${glow})`);
  ellipse(ctx, a.x + 42, a.y + 54, 6, 3, `rgba(255,224,110,${glow})`);

  ellipse(ctx, a.x + 42, a.y + 34, 15, 11, '#B85A26');
  ellipse(ctx, a.x + 42, a.y + 31, 14, 7, '#E08242');
  ellipse(ctx, a.x + 42, a.y + 31, 10.5, 4.8, art.busy ? '#D93B4E' : '#8A3B36');
  if (art.busy) {
    ctx.strokeStyle = 'rgba(42,22,8,0.65)'; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.arc(a.x + 42, a.y + 4, 13, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#FFE05C'; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.arc(a.x + 42, a.y + 4, 13, -Math.PI * 0.5, -Math.PI * 0.5 + Math.PI * 2 * art.progress); ctx.stroke();
  }
  if (art.ready) {
    const by = a.y - 4 + Math.sin(time * 4.2) * 3;
    circle(ctx, a.x + 42, by + 2, 15.5, 'rgba(64,38,14,0.34)');
    circle(ctx, a.x + 42, by, 15, '#FFF5D8');
    ctx.strokeStyle = '#C87822'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.arc(a.x + 42, by, 15, 0, Math.PI * 2); ctx.stroke();
    drawProduceBadgeIcon(ctx, 'preserves', a.x + 42, by, 9.5);
  }
  ctx.restore();
}

export function drawBeehives(ctx, state, time) {
  for (let i = 0; i < LANDMARKS.beehives.length; i++) {
    const hive = state.beehives[i];
    if (!hive?.active) continue;
    const pos = LANDMARKS.beehives[i];
    ctx.save();
    ctx.translate(pos.x, pos.y);
    ellipse(ctx, 4, 6, 17, 6.5, 'rgba(38,48,18,0.32)');
    ctx.fillStyle = '#5E381A'; ctx.fillRect(-12, -2, 4, 8); ctx.fillRect(8, -2, 4, 8);
    rrect(ctx, -14, -24, 28, 24, 3, '#BA7D3E');
    ctx.fillStyle = '#D99E58'; ctx.fillRect(-12, -22, 24, 6); ctx.fillRect(-12, -13, 24, 6);
    ctx.fillStyle = '#3B2210'; ctx.fillRect(-5, -5, 10, 3.5);
    poly(ctx, [[-18, -22], [0, -34], [18, -22]], '#B85B32');
    poly(ctx, [[-15, -23], [0, -32], [3, -23]], '#E08454');

    for (let b = 0; b < 3; b++) {
      const ba = time * (2.6 + b * 0.7) + i * 2.1 + b * 2.1;
      const bx = Math.cos(ba) * (18 + b * 5); const by = -20 + Math.sin(ba * 1.5) * 10;
      circle(ctx, bx, by, 2.3, '#FFD43B'); circle(ctx, bx + 1.2, by, 1.1, '#3B2210');
      ellipse(ctx, bx - 0.5, by - 2.2, 2.2, 1.1, 'rgba(255,255,255,0.75)');
    }
    if (hive.ready) {
      const by = -50 + Math.sin(time * 4 + i) * 3;
      circle(ctx, 0, by + 2, 14.5, 'rgba(64,38,14,0.32)');
      circle(ctx, 0, by, 14, '#FFF5D8');
      ctx.strokeStyle = '#C8881E'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(0, by, 14, 0, Math.PI * 2); ctx.stroke();
      drawProduceBadgeIcon(ctx, 'honey', 0, by, 8.8);
    }
    ctx.restore();
  }
}

export function drawSprinkler(ctx, x, y, phase, spraying = true) {
  ctx.save();
  ctx.translate(x, y);
  ellipse(ctx, 2, 4, 10, 4.5, 'rgba(34,46,18,0.34)');
  rrect(ctx, -6, -6, 12, 10, 3, '#CFC1A5');
  ctx.fillStyle = '#B87E1E'; ctx.fillRect(-2.5, -16, 5, 11);
  circle(ctx, 0, -17, 4.5, '#F5C94C');
  if (spraying) {
    for (let arm = 0; arm < 4; arm++) {
      const ang = phase + Math.PI * 0.5 * arm;
      for (let d = 1; d <= 5; d++) {
        const dist = d * 10 + ((phase * 18) % 10);
        circle(ctx, Math.cos(ang) * dist, -16 + Math.sin(ang) * dist * 0.62 + d * d * 0.5, 2.8 - d * 0.3, d % 2 === 0 ? 'rgba(138,232,252,0.78)' : 'rgba(235,252,255,0.85)');
      }
    }
  }
  ctx.restore();
}

export function drawWindmillSails(ctx, angle, upgraded) {
  const m = LANDMARKS.windmill;
  ctx.save();
  ctx.save();
  ctx.translate(m.hubX + 16, m.y + m.h + 4); ctx.scale(1, 0.28); ctx.rotate(angle);
  ctx.fillStyle = 'rgba(38,48,18,0.16)';
  for (let i = 0; i < 4; i++) { ctx.rotate(Math.PI * 0.5); ctx.fillRect(8, -8, 66, 18); }
  ctx.restore();

  ctx.translate(m.hubX, m.hubY); ctx.rotate(angle);
  for (let i = 0; i < 4; i++) {
    ctx.save(); ctx.rotate(Math.PI * 0.5 * i);
    ctx.fillStyle = '#6B4020'; ctx.fillRect(0, -3, 74, 6);
    rrect(ctx, 16, 3, 56, 18, 3, upgraded ? '#FFF5D0' : '#FAF0D6');
    ctx.strokeStyle = upgraded ? '#D9A136' : '#A67A4D'; ctx.lineWidth = 1.4; ctx.strokeRect(16, 3, 56, 18);
    for (let lx = 28; lx < 70; lx += 12) strokeLine(ctx, lx, 3, lx, 21, ctx.strokeStyle, 1.4);
    ctx.restore();
  }
  circle(ctx, 0, 0, 10, '#5B371B'); circle(ctx, 0, 0, 5.5, upgraded ? '#FFD55A' : '#D9A75A');
  ctx.restore();
}

export function drawHenCoop(ctx, duskFactor, textures) {
  const c = LANDMARKS.coop;
  ctx.save();
  rrect(ctx, c.x + 8, c.y + 36, c.w + 4, c.h - 28, 8, 'rgba(38,48,18,0.34)');
  rrect(ctx, c.x + 8, c.y + 32, c.w - 16, c.h - 32, 4, '#9B6638');
  for (let px = c.x + 18; px < c.x + c.w - 10; px += 12) strokeLine(ctx, px, c.y + 34, px, c.y + c.h, '#643A1B', 1.4);
  rrect(ctx, c.x + 24, c.y + c.h - 26, 22, 26, [11, 11, 0, 0], '#3B2210');
  poly(ctx, [[c.x + 24, c.y + c.h], [c.x + 46, c.y + c.h], [c.x + 40, c.y + c.h + 15], [c.x + 18, c.y + c.h + 15]], '#BA8650');
  ctx.fillStyle = duskFactor > 0.25 ? '#FFCF62' : '#58737E'; ctx.fillRect(c.x + 64, c.y + 46, 22, 18);
  ctx.strokeStyle = '#5E381B'; ctx.lineWidth = 2; ctx.strokeRect(c.x + 64, c.y + 46, 22, 18);
  ctx.beginPath(); ctx.moveTo(c.x - 2, c.y + 36); ctx.lineTo(c.x + c.w * 0.5, c.y + 4); ctx.lineTo(c.x + c.w + 2, c.y + 36); ctx.closePath(); ctx.clip();
  ctx.fillStyle = textures.terracotta; ctx.fillRect(c.x - 4, c.y + 2, c.w + 8, 36);
  ctx.restore();
}

export function drawHayTrough(ctx) {
  const t = LANDMARKS.hayTrough;
  rrect(ctx, t.x + 5, t.y + 15, t.w + 2, t.h - 8, 8, 'rgba(38,48,18,0.3)');
  rrect(ctx, t.x, t.y + 4, 40, 28, 7, '#E8BC48');
  strokeLine(ctx, t.x + 12, t.y + 4, t.x + 12, t.y + 32, '#B88220', 2);
  strokeLine(ctx, t.x + 28, t.y + 4, t.x + 28, t.y + 32, '#B88220', 2);
  rrect(ctx, t.x + 44, t.y + 12, 34, 22, 4, '#734623');
  ctx.fillStyle = '#5BC0CA'; ctx.fillRect(t.x + 48, t.y + 16, 26, 10);
}

export function drawScarecrow(ctx, time) {
  const s = LANDMARKS.scarecrow;
  ctx.save();
  ctx.translate(s.x, s.y);
  ellipse(ctx, 4, 6, 14, 5.5, 'rgba(38,48,18,0.32)');
  ctx.rotate(Math.sin(time * 1.9) * 0.04);
  ctx.fillStyle = '#6B4020'; ctx.fillRect(-3, -44, 6, 48); ctx.fillRect(-20, -34, 40, 5);
  rrect(ctx, -10, -36, 20, 22, 4, '#C95E3E');
  circle(ctx, 0, -45, 9, '#E6C993');
  ellipse(ctx, 0, -51, 16, 4.5, '#E8BE5A');
  ctx.fillStyle = '#E8BE5A'; ctx.beginPath(); ctx.arc(0, -53, 8, Math.PI, 0); ctx.fill();
  ctx.restore();
}

export function drawCypressTree(ctx, x, y, scale, time, seasonIndex) {
  const sway = Math.sin(time * 1.4 + x * 0.03) * 2.2;
  ctx.save();
  ctx.translate(x, y); ctx.scale(scale, scale);
  ellipse(ctx, 11, 5, 20, 8.5, 'rgba(34,48,18,0.34)');
  ctx.fillStyle = '#684224'; ctx.fillRect(-4, -14, 8, 18);
  const g = ctx.createLinearGradient(-16, -78, 16, -12);
  if (seasonIndex === 2) { g.addColorStop(0, '#9E6230'); g.addColorStop(0.5, '#724B24'); g.addColorStop(1, '#4C361C'); }
  else { g.addColorStop(0, '#5E8A44'); g.addColorStop(0.5, '#3D6530'); g.addColorStop(1, '#294821'); }
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.moveTo(sway, -88);
  ctx.bezierCurveTo(18 + sway * 0.5, -56, 17, -22, 8, -10); ctx.lineTo(-8, -10);
  ctx.bezierCurveTo(-17, -22, -18 + sway * 0.5, -56, sway, -88); ctx.closePath(); ctx.fill();
  ellipse(ctx, -5 + sway * 0.4, -48, 5, 24, seasonIndex === 2 ? 'rgba(248,182,88,0.3)' : 'rgba(182,220,118,0.3)', 0.08);
  ctx.restore();
}

export function drawOliveTree(ctx, x, y, scale, time, theme, isAccent = false) {
  const sway = Math.sin(time * 1.2 + y * 0.04) * 1.6;
  const pal = isAccent ? theme.accentTree : theme.treePalette;
  ctx.save();
  ctx.translate(x, y); ctx.scale(scale, scale);
  ellipse(ctx, 9, 6, 30, 11.5, 'rgba(34,48,18,0.34)');
  ctx.strokeStyle = '#6B4D34'; ctx.lineWidth = 8.5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, 2); ctx.quadraticCurveTo(-4, -14, 2, -26); ctx.stroke();
  for (const [px, py, r, col] of [[-17 + sway, -33, 18, pal[3] || pal[0]], [15 + sway, -31, 17, pal[0]], [0 + sway, -43, 22, pal[1]], [-9 + sway, -48, 14, pal[2]], [10 + sway, -45, 12, pal[2]]]) {
    circle(ctx, px, py, r, col);
  }
  ctx.restore();
}

export function drawStoneLantern(ctx, x, y, duskFactor) {
  ctx.save();
  ctx.translate(x, y);
  ellipse(ctx, 3, 3, 11, 4.5, 'rgba(38,48,18,0.3)');
  ctx.fillStyle = '#C4B69B'; ctx.fillRect(-4, -18, 8, 19);
  ctx.fillStyle = '#EAE0CA'; ctx.fillRect(-7, -28, 14, 11);
  ctx.fillStyle = duskFactor > 0.2 ? '#FFE37A' : '#859699'; ctx.fillRect(-4, -26, 8, 7);
  poly(ctx, [[-10, -28], [0, -36], [10, -28]], '#B3A287');
  ctx.restore();
}

function drawBunting(ctx, x1, y1, x2, y2) {
  const colors = ['#E84B3C', '#F7C948', '#4EA5D9', '#9462E6', '#67B85B'];
  ctx.strokeStyle = '#6B4223'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo((x1 + x2) * 0.5, y1 + 12, x2, y2); ctx.stroke();
  for (let i = 1; i < 8; i++) {
    const t = i / 8; const px = x1 + (x2 - x1) * t; const py = y1 + Math.sin(t * Math.PI) * 7;
    poly(ctx, [[px - 4.5, py], [px + 4.5, py], [px, py + 9]], colors[i % colors.length]);
  }
}
