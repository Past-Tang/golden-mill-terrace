import { TILE, WORLD_H, WORLD_W } from './farm-config.js';

export function seededRand(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function circle(ctx, x, y, r, fill) {
  if (fill) ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

export function ellipse(ctx, x, y, rx, ry, fill, rot = 0) {
  if (fill) ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.fill();
}

export function rrect(ctx, x, y, w, h, r, fill) {
  if (fill) ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

export const SEASON_THEMES = [
  // Spring: fresh Mediterranean emerald gouache, sunlit blossoms, pale cerulean sky
  {
    skyTop: '#7FBEDB', skyMid: '#C8E6EE', skyLow: '#F8EAC8',
    hillFar: '#7E9E72', hillMid: '#6C9154', hillNear: '#5E8644',
    grassBase: '#81A94B',
    grassStrokes: ['#95BD58', '#6F973E', '#A8CC66', '#618836', '#B9D674'],
    flowers: ['#FFF9EA', '#FFE066', '#F8A4BC', '#C7A2F5'],
    treePalette: ['#4E843D', '#669E4B', '#88BA5C', '#38632C'],
    accentTree: ['#F7B9C8', '#FCE0E8', '#E58FA8'], // Spring almond blossom trees!
    rayColor: 'rgba(255, 248, 210, 0.14)',
  },
  // Summer: vibrant sunlit Tuscan gold-olive, bright azure sky, sunflowers
  {
    skyTop: '#5FAED8', skyMid: '#AEDAE8', skyLow: '#FCE3AC',
    hillFar: '#8D9E5E', hillMid: '#7D9248', hillNear: '#6B823B',
    grassBase: '#91AE4A',
    grassStrokes: ['#A5BE56', '#7F9C3E', '#B8CC64', '#6E8A35', '#CBD676'],
    flowers: ['#FFE042', '#FFF5D0', '#F48C48', '#FFD25A'],
    treePalette: ['#4A7D38', '#659642', '#8CB452', '#375E28'],
    accentTree: ['#E9B838', '#F8D458', '#C99220'],
    rayColor: 'rgba(255, 240, 178, 0.19)',
  },
  // Autumn: rich amber-ochre meadow, warm apricot sky, blazing crimson & gold maples!
  {
    skyTop: '#7B98B8', skyMid: '#D8B294', skyLow: '#F8CB8E',
    hillFar: '#9D7B54', hillMid: '#A66D3E', hillNear: '#8C5C34',
    grassBase: '#A69848',
    grassStrokes: ['#B9A752', '#8F823A', '#C8A54C', '#7D6E32', '#D8B65C'],
    flowers: ['#F29838', '#D9532F', '#FFE294', '#C4452B'],
    treePalette: ['#C25A28', '#DE7F2E', '#F0AA3C', '#8C381A'],
    accentTree: ['#D43E26', '#EE6830', '#F8AA3A'], // Blazing autumn maples!
    rayColor: 'rgba(255, 206, 134, 0.21)',
  },
];

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function buildMeadowPattern(ctxHost, theme, seed) {
  const S = 160;
  const c = makeCanvas(S, S);
  const ctx = c.getContext('2d');
  const rng = seededRand(seed);

  ctx.fillStyle = theme.grassBase;
  ctx.fillRect(0, 0, S, S);

  // Soft gouache meadow dabs (wrapped at edges for seamless tiling)
  for (let i = 0; i < 110; i++) {
    const x = rng() * S;
    const y = rng() * S;
    const rx = 8 + rng() * 14;
    const ry = 4 + rng() * 6;
    const col = theme.grassStrokes[Math.floor(rng() * theme.grassStrokes.length)];
    ctx.globalAlpha = 0.28 + rng() * 0.22;
    for (const ox of [-S, 0, S]) {
      for (const oy of [-S, 0, S]) {
        if (x + ox > -24 && x + ox < S + 24 && y + oy > -16 && y + oy < S + 16) {
          ellipse(ctx, x + ox, y + oy, rx, ry, col, (rng() - 0.5) * 0.4);
        }
      }
    }
  }

  // Hand-painted grass blade strokes
  ctx.globalAlpha = 0.52;
  ctx.lineCap = 'round';
  for (let i = 0; i < 85; i++) {
    const x = rng() * S;
    const y = rng() * S;
    const h = 4 + rng() * 5;
    ctx.strokeStyle = i % 3 === 0 ? theme.grassStrokes[2] : theme.grassStrokes[3];
    ctx.lineWidth = 1.2 + rng() * 0.7;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x - 2, y - h * 0.6, x + (rng() - 0.5) * 5, y - h);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  return ctxHost.createPattern(c, 'repeat');
}

function buildFlagstonePattern(ctxHost) {
  const S = 112;
  const c = makeCanvas(S, S);
  const ctx = c.getContext('2d');
  const rng = seededRand(8821);

  // Warm recessed limestone mortar bed
  ctx.fillStyle = '#8F7652';
  ctx.fillRect(0, 0, S, S);

  // Interlocking Mediterranean flagstone ashlar layout
  const stones = [
    [2, 2, 34, 24], [39, 2, 42, 24], [84, 2, 26, 24],
    [2, 29, 24, 26], [29, 29, 44, 26], [76, 29, 34, 26],
    [2, 58, 38, 24], [43, 58, 32, 24], [78, 58, 32, 24],
    [2, 85, 28, 25], [33, 85, 46, 25], [82, 85, 28, 25],
  ];

  const tones = ['#E8D1A3', '#DFC491', '#ECD8AE', '#D7BA84', '#E4CA98'];
  for (let i = 0; i < stones.length; i++) {
    const [x, y, w, h] = stones[i];
    const base = tones[i % tones.length];
    // Darker lower-right bevel shadow
    rrect(ctx, x, y + 1.5, w, h - 1, 5, '#B29262');
    // Sunlit stone top body
    rrect(ctx, x, y, w - 1, h - 2.5, 5, base);
    // Warm sunlit upper-left highlight rim
    ctx.fillStyle = 'rgba(255, 248, 224, 0.45)';
    ctx.fillRect(x + 4, y + 2, w - 10, 2.2);
    // Subtle sandstone mineral speckles
    for (let s = 0; s < 5; s++) {
      circle(ctx, x + 4 + rng() * (w - 8), y + 4 + rng() * (h - 8), 1.1, rng() > 0.5 ? 'rgba(130,96,58,0.22)' : 'rgba(255,248,230,0.3)');
    }
  }

  // Tiny Mediterranean emerald moss specks peeking in stone joints
  for (const [mx, my] of [[37, 27], [75, 56], [30, 84], [80, 27]]) {
    ellipse(ctx, mx, my, 4.2, 2.2, '#6A9446');
  }

  return ctxHost.createPattern(c, 'repeat');
}

function buildTerracottaPattern(ctxHost) {
  const W = 28;
  const H = 22;
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#9C4226';
  ctx.fillRect(0, 0, W, H);

  for (let row = 0; row < 2; row++) {
    const y = row * 11;
    const ox = row % 2 === 0 ? 0 : 14;
    for (let col = -1; col <= 2; col++) {
      const x = col * 14 + ox;
      const g = ctx.createLinearGradient(x, y, x + 13, y + 10);
      g.addColorStop(0, '#E3845B');
      g.addColorStop(0.55, '#C85E3B');
      g.addColorStop(1, '#983F23');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.roundRect(x + 0.5, y, 13, 11.5, [2, 2, 6, 6]);
      ctx.fill();
      ctx.fillStyle = 'rgba(72, 24, 12, 0.34)';
      ctx.fillRect(x + 1, y + 10, 12, 1.8);
    }
  }
  return ctxHost.createPattern(c, 'repeat');
}

function buildStuccoPattern(ctxHost) {
  const S = 64;
  const c = makeCanvas(S, S);
  const ctx = c.getContext('2d');
  const rng = seededRand(3347);
  ctx.fillStyle = '#F2E2C2';
  ctx.fillRect(0, 0, S, S);
  for (let i = 0; i < 48; i++) {
    ellipse(ctx, rng() * S, rng() * S, 4 + rng() * 8, 3 + rng() * 6, rng() > 0.5 ? 'rgba(255,250,236,0.34)' : 'rgba(196,172,134,0.22)');
  }
  return ctxHost.createPattern(c, 'repeat');
}

function buildSoilPattern(ctxHost, wet) {
  const S = TILE;
  const c = makeCanvas(S, S);
  const ctx = c.getContext('2d');
  const rng = seededRand(wet ? 5011 : 5003);

  ctx.fillStyle = wet ? '#4D2F19' : '#9B683C';
  ctx.fillRect(0, 0, S, S);

  // 4 continuous sculpted horizontal plowed furrow mounds
  const ridge = wet ? '#684226' : '#B98352';
  const crest = wet ? '#7B5232' : '#CE9B69';
  const valley = wet ? '#331C0D' : '#6F4421';

  for (let r = 0; r < 4; r++) {
    const ry = 2 + r * 13;
    ctx.fillStyle = valley;
    ctx.fillRect(0, ry + 8, S, 4);
    ctx.fillStyle = ridge;
    ctx.fillRect(0, ry + 1, S, 7.5);
    ctx.fillStyle = crest;
    ctx.fillRect(0, ry + 2, S, 2.6);
  }

  // Granular soil clods & damp highlights
  for (let i = 0; i < 42; i++) {
    const gx = rng() * S;
    const gy = rng() * S;
    circle(ctx, gx, gy, 0.9 + rng() * 1.4, rng() > 0.45 ? valley : wet ? 'rgba(176, 232, 246, 0.24)' : '#D9AA7A');
  }
  return ctxHost.createPattern(c, 'repeat');
}

export function createSeasonTextures(ctxHost, seasonIndex) {
  const theme = SEASON_THEMES[seasonIndex % SEASON_THEMES.length];
  return {
    theme,
    meadow: buildMeadowPattern(ctxHost, theme, 4100 + seasonIndex * 313),
    flagstone: buildFlagstonePattern(ctxHost),
    terracotta: buildTerracottaPattern(ctxHost),
    stucco: buildStuccoPattern(ctxHost),
    soilDry: buildSoilPattern(ctxHost, false),
    soilWet: buildSoilPattern(ctxHost, true),
  };
}

export function drawGodRays(ctx, theme, duskFactor, isRain) {
  if (isRain || duskFactor > 0.55) return;
  const alpha = 1 - duskFactor / 0.55;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.globalCompositeOperation = 'screen';
  for (const [x, w] of [[140, 140], [490, 180], [880, 160]]) {
    const g = ctx.createLinearGradient(x, 0, x + 220, 420);
    g.addColorStop(0, theme.rayColor);
    g.addColorStop(1, 'rgba(255, 248, 210, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + w, 0);
    ctx.lineTo(x + w + 250, 460);
    ctx.lineTo(x + 190, 460);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}
