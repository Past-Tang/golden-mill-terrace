// Terrace of the Golden Mill — Three.js 3D Sunlit Valley Environment, Procedural Textures & Landmarks

import * as THREE from 'three';
import { TERRACE_TIERS } from './farm-simulation.js';

function createSeededRng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function makeCanvasTexture(w, h, drawFn, repeatX = 1, repeatY = 1) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  drawFn(c.getContext('2d'), w, h);
  const tex = new THREE.CanvasTexture(c);
  if (repeatX > 1 || repeatY > 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function placeMesh(parent, geo, mat, pos, opts = {}) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(pos[0], pos[1], pos[2]);
  if (opts.r) m.rotation.set(opts.r[0], opts.r[1], opts.r[2]);
  if (opts.s) m.scale.set(opts.s[0], opts.s[1], opts.s[2]);
  if (opts.cast) m.castShadow = true;
  if (opts.recv) m.receiveShadow = true;
  if (opts.data) m.userData = opts.data;
  parent.add(m);
  return m;
}

const gBox = (...a) => new THREE.BoxGeometry(...a);
const gCyl = (...a) => new THREE.CylinderGeometry(...a);
const gSph = (...a) => new THREE.SphereGeometry(...a);
const gCone = (...a) => new THREE.ConeGeometry(...a);
const mStd = (p) => new THREE.MeshStandardMaterial(p);
const mBas = (p) => new THREE.MeshBasicMaterial(p);

export function createGrassTexture() {
  return makeCanvasTexture(256, 256, (ctx) => {
    const rng = createSeededRng(104729);
    ctx.fillStyle = '#6ea345';
    ctx.fillRect(0, 0, 256, 256);
    const palette = ['#7ab24c', '#63973d', '#87be53', '#5c8c38', '#90c358'];
    for (let i = 0; i < 420; i++) {
      ctx.fillStyle = palette[Math.floor(rng() * palette.length)];
      ctx.globalAlpha = 0.22 + rng() * 0.25;
      const r = 6 + rng() * 18;
      ctx.beginPath();
      ctx.ellipse(rng() * 256, rng() * 256, r, r * 0.65, rng() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 0.42;
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 900; i++) {
      const x = rng() * 256, y = rng() * 256;
      ctx.strokeStyle = rng() > 0.45 ? '#9ed163' : '#4a7a2e';
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + (rng() - 0.5) * 4, y - 4 - rng() * 6);
      ctx.stroke();
    }
    ctx.globalAlpha = 0.85;
    for (let i = 0; i < 38; i++) {
      ctx.fillStyle = rng() > 0.45 ? '#fff3a8' : '#ffe3c4';
      ctx.beginPath();
      ctx.arc(rng() * 256, rng() * 256, 1.4 + rng() * 1.1, 0, Math.PI * 2);
      ctx.fill();
    }
  }, 9, 9);
}

export function createTilledSoilTexture(wet = false) {
  return makeCanvasTexture(256, 256, (ctx) => {
    const rng = createSeededRng(wet ? 88177 : 55109);
    ctx.fillStyle = wet ? '#432717' : '#7b5033';
    ctx.fillRect(0, 0, 256, 256);
    const band = 32;
    const stops = wet
      ? ['#2a160c', '#553420', '#633d25', '#3b2113', '#261309']
      : ['#5a3620', '#946240', '#a36e49', '#6e452a', '#4d2d19'];
    for (let i = 0; i < 8; i++) {
      const y = i * band;
      const g = ctx.createLinearGradient(0, y, 0, y + band);
      g.addColorStop(0, stops[0]); g.addColorStop(0.28, stops[1]);
      g.addColorStop(0.55, stops[2]); g.addColorStop(0.85, stops[3]); g.addColorStop(1, stops[4]);
      ctx.fillStyle = g;
      ctx.fillRect(0, y, 256, band);
    }
    ctx.globalAlpha = 0.35;
    for (let i = 0; i < 600; i++) {
      ctx.fillStyle = rng() > 0.5 ? (wet ? '#221007' : '#4a2b17') : (wet ? '#6e462d' : '#b8835b');
      ctx.beginPath();
      ctx.arc(rng() * 256, rng() * 256, 1 + rng() * 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

export function createStoneWallTexture() {
  return makeCanvasTexture(256, 256, (ctx) => {
    const rng = createSeededRng(33013);
    ctx.fillStyle = '#9c8f7a';
    ctx.fillRect(0, 0, 256, 256);
    const stones = ['#dfd3bc', '#cfc1a7', '#d8c9ae', '#c2b296', '#e3d8c4'];
    for (let r = 0; r < 8; r++) {
      let x = (r % 2) * -22;
      while (x < 256) {
        const w = 34 + Math.floor(rng() * 34);
        ctx.fillStyle = stones[Math.floor(rng() * stones.length)];
        ctx.fillRect(x + 2, r * 32 + 2, w - 4, 28);
        ctx.fillStyle = 'rgba(255,250,238,0.28)';
        ctx.fillRect(x + 3, r * 32 + 3, w - 6, 4);
        ctx.fillStyle = 'rgba(72,58,42,0.24)';
        ctx.fillRect(x + 3, (r + 1) * 32 - 5, w - 6, 3);
        x += w;
      }
    }
    for (let i = 0; i < 45; i++) {
      ctx.fillStyle = '#6c8b47';
      ctx.globalAlpha = 0.25 + rng() * 0.2;
      ctx.beginPath();
      ctx.ellipse(rng() * 256, rng() * 256, 4 + rng() * 9, 2 + rng() * 4, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }, 3, 1);
}

export function createTerracottaTexture() {
  return makeCanvasTexture(256, 256, (ctx) => {
    const rng = createSeededRng(71191);
    ctx.fillStyle = '#b95232';
    ctx.fillRect(0, 0, 256, 256);
    const tones = ['#c85c38', '#be512f', '#d46b42', '#ad4627', '#cb623b'];
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const x = c * 32, y = r * 32;
        ctx.fillStyle = tones[Math.floor(rng() * tones.length)];
        ctx.beginPath();
        ctx.roundRect(x + 2, y + 2, 28, 30, [3, 3, 10, 10]);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,214,170,0.22)';
        ctx.fillRect(x + 5, y + 3, 10, 24);
        ctx.fillStyle = 'rgba(72,24,12,0.28)';
        ctx.fillRect(x + 2, y + 28, 28, 3);
      }
    }
  }, 2, 2);
}

export function createTimberTexture() {
  return makeCanvasTexture(256, 256, (ctx) => {
    const rng = createSeededRng(91811);
    const ph = 256 / 6;
    const shades = ['#8d5c35', '#7e502d', '#98663d', '#835430'];
    for (let p = 0; p < 6; p++) {
      ctx.fillStyle = shades[p % 4];
      ctx.fillRect(0, p * ph, 256, ph - 2);
      ctx.fillStyle = '#4e2f18';
      ctx.fillRect(0, (p + 1) * ph - 2, 256, 2);
      ctx.strokeStyle = 'rgba(58,34,16,0.24)';
      ctx.lineWidth = 1.2;
      for (let g = 0; g < 8; g++) {
        const gy = p * ph + 4 + rng() * (ph - 10);
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.bezierCurveTo(85, gy + (rng() - 0.5) * 4, 170, gy + (rng() - 0.5) * 4, 256, gy);
        ctx.stroke();
      }
    }
  });
}

export function createWaterTexture() {
  return makeCanvasTexture(256, 256, (ctx) => {
    const rng = createSeededRng(42424);
    const g = ctx.createLinearGradient(0, 0, 256, 0);
    g.addColorStop(0, '#3695b3'); g.addColorStop(0.5, '#52b8cf'); g.addColorStop(1, '#3695b3');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 60; i++) {
      const x = 18 + rng() * 220, y = rng() * 256, len = 18 + rng() * 34;
      ctx.strokeStyle = rng() > 0.35 ? 'rgba(230,252,255,0.55)' : 'rgba(26,98,125,0.35)';
      ctx.lineWidth = 2 + rng() * 2;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + (rng() - 0.5) * 14, y + len * 0.5, x, y + len);
      ctx.stroke();
    }
  }, 1, 5);
}

export function createSkyGradientTexture(mode = 'sunlit') {
  return makeCanvasTexture(32, 256, (ctx) => {
    const g = ctx.createLinearGradient(0, 0, 0, 256);
    const stops =
      mode === 'rain'
        ? [[0, '#394f68'], [0.45, '#5c758d'], [0.72, '#869bab'], [1, '#627380']]
        : mode === 'sunset'
          ? [[0, '#3b376c'], [0.32, '#8b4e7c'], [0.56, '#df755d'], [0.78, '#ffb86e'], [1, '#f3c382']]
          : [[0, '#3c8bd0'], [0.4, '#6eb7e6'], [0.68, '#b9e0ec'], [0.84, '#fce6bc'], [1, '#e8cf9b']];
    for (const [pos, col] of stops) g.addColorStop(pos, col);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 32, 256);
  });
}

export class ValleyWorld3D {
  constructor(scene) {
    this.scene = scene;
    this.textures = {
      grass: createGrassTexture(),
      soilDry: createTilledSoilTexture(false),
      soilWet: createTilledSoilTexture(true),
      stone: createStoneWallTexture(),
      terracotta: createTerracottaTexture(),
      timber: createTimberTexture(),
      water: createWaterTexture(),
    };
    this.skyTextures = {
      sunlit: createSkyGradientTexture('sunlit'),
      rain: createSkyGradientTexture('rain'),
      sunset: createSkyGradientTexture('sunset'),
    };
    this.materials = this.buildSharedMaterials();
    this.worldGroup = new THREE.Group();
    this.scene.add(this.worldGroup);

    this.windmillBlades = null;
    this.waterwheel = null;
    this.loomShuttle = null;
    this.kettleBubbleSurface = null;
    this.bees = [];
    this.clouds = [];
    this.smokePuffs = [];
    this.steamPuffs = [];
    this.splashDrops = [];
    this.rainLines = null;
    this.fireflies = null;
    this.lanternGlowMeshes = [];
    this.lanternLights = [];
    this.windowEmissiveMaterials = [];
    this.festivalProps = new THREE.Group();
    this.plotBases = new Map();
    this.currentMood = 'sunlit';

    this.setupLightingAndSky();
    this.buildValleyTerrain();
    this.buildTerracePlatforms();
    this.buildBrookAndWaterwheel();
    this.buildWindmill();
    this.buildFarmhouse();
    this.buildGreenhouse();
    this.buildArtisanCourtyard();
    this.buildPastureAndFence();
    this.buildMarketWharf();
    this.buildLanternGarlands();
    this.buildTreesAndHills();
    this.buildClouds();
    this.buildWeatherParticles();
  }

  buildSharedMaterials() {
    const std = (props) => mStd(props);
    return {
      grass: std({ map: this.textures.grass, roughness: 0.92, metalness: 0.02 }),
      hillGrass: std({ color: '#649844', roughness: 0.95 }),
      distantHill: std({ color: '#58875a', roughness: 0.96 }),
      stone: std({ map: this.textures.stone, roughness: 0.88, metalness: 0.03 }),
      stucco: std({ color: '#f5ead3', roughness: 0.85 }),
      terracotta: std({ map: this.textures.terracotta, roughness: 0.72, metalness: 0.05 }),
      timber: std({ map: this.textures.timber, roughness: 0.82 }),
      darkTimber: std({ color: '#5d391e', roughness: 0.86 }),
      copper: std({ color: '#d4743b', roughness: 0.28, metalness: 0.78 }),
      brass: std({ color: '#dfb24d', roughness: 0.34, metalness: 0.7 }),
      water: std({ map: this.textures.water, color: '#6ad2e8', roughness: 0.16, metalness: 0.18, transparent: true, opacity: 0.88 }),
      soilDry: std({ map: this.textures.soilDry, roughness: 0.95 }),
      soilWet: std({ map: this.textures.soilWet, roughness: 0.56, metalness: 0.06 }),
      untilled: std({ color: '#709e47', roughness: 0.94 }),
      lockedSoil: std({ color: '#8f9e6e', roughness: 0.96 }),
      creamCloth: std({ color: '#fbf3dd', roughness: 0.85, side: THREE.DoubleSide }),
      glass: new THREE.MeshPhysicalMaterial({ color: '#b7e7f5', roughness: 0.12, metalness: 0.1, transparent: true, opacity: 0.42 }),
    };
  }

  setupLightingAndSky() {
    this.skyMat = mBas({ map: this.skyTextures.sunlit, side: THREE.BackSide, fog: false });
    this.scene.add(new THREE.Mesh(gSph(78, 28, 18), this.skyMat));
    this.scene.fog = new THREE.FogExp2('#e7d8b5', 0.01);

    this.hemiLight = new THREE.HemisphereLight('#a8dcff', '#748e42', 0.9);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight('#ffdf9e', 2.3);
    this.sunLight.position.set(16, 20, 11);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(2048, 2048);
    Object.assign(this.sunLight.shadow.camera, { near: 2, far: 62, left: -20, right: 20, top: 18, bottom: -18 });
    this.sunLight.shadow.bias = -0.0005;
    this.sunLight.shadow.normalBias = 0.03;
    this.scene.add(this.sunLight);

    this.rimLight = new THREE.DirectionalLight('#ffc98c', 0.55);
    this.rimLight.position.set(-14, 9, -12);
    this.scene.add(this.rimLight);

    this.sunDisc = placeMesh(this.scene, new THREE.CircleGeometry(3.2, 24), mBas({ color: '#fff2ba', fog: false }), [16, 15, -45]);
    this.sunDisc.lookAt(0, 0, 0);
  }

  buildValleyTerrain() {
    const M = this.materials;
    placeMesh(this.worldGroup, new THREE.PlaneGeometry(76, 76), M.grass, [0, -0.04, 0], { r: [-Math.PI / 2, 0, 0], recv: true });

    const slabMat = mStd({ color: '#d7cab1', roughness: 0.9 });
    const pathPts = [
      [-1.5, 0.01, 7.6], [-2.8, 0.01, 7.5], [-4.4, 0.01, 7.2], [-6.0, 0.01, 6.7], [-7.6, 0.01, 6.0],
      [2.1, 0.01, 1.3], [3.2, 0.01, 1.2], [5.4, 0.01, 1.1], [6.2, 0.21, 0.4], [6.8, 0.21, -0.3],
      [7.8, 0.21, 0.2], [8.6, 0.21, -0.4], [5.8, 0.01, 3.0], [6.8, 0.01, 3.8],
    ];
    pathPts.forEach((p, i) => placeMesh(this.worldGroup, gCyl(0.45 + (i % 3) * 0.09, 0.52, 0.07, 7), slabMat, p, { recv: true }));

    placeMesh(this.worldGroup, gCyl(4.6, 5.4, 1.24, 12), M.grass, [8.6, 0.58, -6.2], { cast: true, recv: true });
    placeMesh(this.worldGroup, gCyl(4.68, 5.25, 1.16, 12), M.stone, [8.6, 0.54, -6.2], { recv: true });
    placeMesh(this.worldGroup, gBox(6.3, 0.26, 5.8), M.stone, [8.1, 0.07, 0.1], { cast: true, recv: true });
    placeMesh(this.worldGroup, gBox(6.0, 0.05, 5.5), M.grass, [8.1, 0.2, 0.1], { recv: true });
  }

  buildTerracePlatforms() {
    const M = this.materials;
    const tiers = [
      { wall: [8.5, 0.24, 8.2], wp: [-1.53, -0.06, 3.52], top: [8.05, 0.08, 7.75], tp: [-1.53, 0.02, 3.52], cast: false },
      { wall: [11.6, 1.06, 5.8], wp: [-4.35, 0.47, -2.7], top: [11.15, 0.09, 5.35], tp: [-4.35, 1.0, -2.7], cast: true },
      { wall: [14.0, 2.16, 4.7], wp: [-4.8, 1.02, -7.8], top: [13.5, 0.1, 4.25], tp: [-4.8, 2.1, -7.8], cast: true },
    ];
    for (const t of tiers) {
      placeMesh(this.worldGroup, gBox(...t.wall), M.stone, t.wp, { cast: t.cast, recv: true });
      placeMesh(this.worldGroup, gBox(...t.top), M.grass, t.tp, { recv: true });
    }

    const addStairs = (x, baseY, startZ, stepH, stepD) => {
      for (let i = 0; i < 4; i++) {
        placeMesh(this.worldGroup, gBox(1.75, stepH * (i + 1), stepD), M.stone, [x, baseY + stepH * (i + 1) * 0.5, startZ - i * stepD], { cast: true, recv: true });
      }
    };
    addStairs(-1.55, 0.0, 0.48, 0.26, 0.25);
    addStairs(-2.45, 1.0, -5.25, 0.28, 0.26);

    // Cedar aqueduct irrigation channels
    for (const [x, y, z, len] of [[-1.5, 1.12, -5.45, 8.8], [-1.2, 0.16, 0.05, 8.2]]) {
      placeMesh(this.worldGroup, gBox(len, 0.18, 0.28), M.timber, [x, y, z], { cast: true });
      placeMesh(this.worldGroup, gBox(len - 0.2, 0.06, 0.16), M.water, [x, y + 0.08, z]);
    }

    // 36 raised framed soil plot beds
    const frameGeo = gBox(1.62, 0.11, 1.62);
    const padGeo = gBox(1.48, 0.14, 1.48);
    let id = 0;
    for (const tier of TERRACE_TIERS) {
      for (let r = 0; r < tier.rows; r++) {
        for (let c = 0; c < tier.cols; c++) {
          const g = new THREE.Group();
          g.position.set(Number((tier.startX + c * tier.spacing).toFixed(2)), tier.y, Number((tier.startZ + r * tier.spacing).toFixed(2)));
          const frame = placeMesh(g, frameGeo, M.darkTimber, [0, 0.04, 0], { recv: true });
          const pad = placeMesh(g, padGeo, M.untilled, [0, 0.07, 0], { recv: true, data: { kind: 'plot', plotId: id } });
          this.worldGroup.add(g);
          this.plotBases.set(id++, { group: g, pad, frame });
        }
      }
    }
  }

  buildBrookAndWaterwheel() {
    const M = this.materials;
    placeMesh(this.worldGroup, gBox(1.65, 0.12, 5.2), M.water, [2.9, 1.98, -8.8]);
    placeMesh(this.worldGroup, gBox(1.45, 2.15, 0.36), M.water, [2.95, 0.95, -5.85], { r: [0.18, 0, 0] });

    const foamMat = mStd({ color: '#e9fbff', roughness: 0.45, transparent: true, opacity: 0.86 });
    for (let i = 0; i < 6; i++) {
      placeMesh(this.worldGroup, gSph(0.28 + (i % 3) * 0.11, 10, 8), foamMat, [2.4 + i * 0.24, 0.08, -5.4 + Math.sin(i * 1.9) * 0.25], { s: [1.2, 0.42, 1.1] });
    }

    const segs = [[3.05, -4.1, 3.4, 0.08, 1.75], [3.35, -1.1, 3.5, 0.11, 1.85], [3.72, 2.0, 3.6, 0.12, 1.95], [4.18, 5.2, 3.7, 0.14, 2.05], [4.72, 8.6, 3.9, 0.15, 2.15]];
    for (const [x, z, len, rot, w] of segs) {
      placeMesh(this.worldGroup, gBox(w + 0.55, 0.14, len + 0.2), M.stone, [x, -0.05, z], { r: [0, rot, 0], recv: true });
      placeMesh(this.worldGroup, gBox(w, 0.1, len + 0.25), M.water, [x, 0.03, z], { r: [0, rot, 0], recv: true });
    }

    // Moss-capped creek boulders & river reeds
    const rockMat = mStd({ color: '#9c9586', roughness: 0.92 });
    const mossMat = mStd({ color: '#5c8a3e', roughness: 0.88 });
    const reedMat = mStd({ color: '#4d8739', roughness: 0.84 });
    const catMat = mStd({ color: '#6b3e22', roughness: 0.85 });
    for (const [rx, ry, rz, rs] of [[2.1, 0.22, -5.2, 0.48], [3.95, 0.24, -4.6, 0.54], [2.25, 0.2, -2.1, 0.4], [4.55, 0.22, -0.1, 0.44], [2.75, 0.2, 3.6, 0.42], [5.15, 0.24, 6.0, 0.46], [2.05, 1.98, -6.2, 0.42], [3.85, 1.98, -6.1, 0.46]]) {
      placeMesh(this.worldGroup, new THREE.DodecahedronGeometry(rs, 1), rockMat, [rx, ry, rz], { s: [1.22, 0.72, 1.04], cast: true, recv: true });
      placeMesh(this.worldGroup, gSph(rs * 0.65, 8, 6), mossMat, [rx, ry + rs * 0.42, rz], { s: [1.15, 0.35, 1.0] });
    }
    for (const [rx, ry, rz] of [[2.35, 0, -3.2], [4.35, 0, -2.4], [2.75, 0, 2.7], [4.95, 0, 4.4], [3.15, 0, 6.8]]) {
      for (let b = 0; b < 5; b++) {
        const ang = (b / 5) * Math.PI * 2, h = 0.65 + (b % 3) * 0.22;
        const bx = rx + Math.cos(ang) * 0.16, bz = rz + Math.sin(ang) * 0.16;
        placeMesh(this.worldGroup, gCyl(0.025, 0.04, h, 5), reedMat, [bx, ry + h * 0.5, bz], { r: [0, 0, (b - 2) * 0.08] });
        if (b % 2 === 0) placeMesh(this.worldGroup, new THREE.CapsuleGeometry(0.042, 0.14, 4, 6), catMat, [bx, ry + h + 0.05, bz]);
      }
    }

    // Turning Wooden Waterwheel + splash particles
    const wh = new THREE.Group();
    wh.position.set(2.45, 1.15, -4.5);
    placeMesh(wh, gBox(0.95, 2.2, 1.45), M.stone, [-0.75, -0.1, 0], { cast: true, recv: true });
    const wg = new THREE.Group();
    placeMesh(wg, new THREE.TorusGeometry(1.18, 0.09, 10, 24), M.darkTimber, [0, 0, 0], { r: [0, Math.PI / 2, 0], cast: true });
    placeMesh(wg, new THREE.TorusGeometry(0.92, 0.07, 8, 20), M.timber, [0, 0, 0], { r: [0, Math.PI / 2, 0] });
    placeMesh(wg, gCyl(0.22, 0.22, 0.72, 12), M.darkTimber, [0, 0, 0], { r: [0, 0, Math.PI / 2] });
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      placeMesh(wg, gBox(0.56, 0.08, 0.34), M.timber, [0, Math.cos(a) * 1.1, Math.sin(a) * 1.1], { r: [-a, 0, 0], cast: true });
      if (i % 2 === 0) placeMesh(wg, gBox(0.1, 2.3, 0.1), M.darkTimber, [0, 0, 0], { r: [a, 0, 0] });
    }
    wh.add(wg);
    this.waterwheel = wg;
    this.worldGroup.add(wh);

    const dropMat = mBas({ color: '#e4f9ff', transparent: true, opacity: 0.75 });
    for (let i = 0; i < 12; i++) {
      this.splashDrops.push(placeMesh(this.worldGroup, gSph(0.08, 6, 6), dropMat, [2.5, 0.2, -4.1], { data: { phase: i * 0.55 } }));
    }

    // Arched Timber Footbridge
    const br = new THREE.Group();
    br.position.set(3.65, 0.14, 1.2);
    br.rotation.y = -0.1;
    for (let i = -4; i <= 4; i++) {
      placeMesh(br, gBox(0.32, 0.1, 1.7), M.timber, [i * 0.34, Math.cos((i / 4) * 1.15) * 0.36, 0], { cast: true, recv: true });
    }
    for (const s of [-0.78, 0.78]) {
      for (const px of [-1.25, 0, 1.25]) placeMesh(br, gBox(0.12, 0.85, 0.12), M.darkTimber, [px, px === 0 ? 0.65 : 0.45, s], { cast: true });
      placeMesh(br, gBox(2.7, 0.09, 0.09), M.darkTimber, [0, 0.92, s], { cast: true });
    }
    this.worldGroup.add(br);
  }

  buildWindmill() {
    const M = this.materials;
    const mill = new THREE.Group();
    mill.position.set(-10.2, 2.1, -6.8);

    placeMesh(mill, gCyl(1.22, 1.85, 4.9, 14), M.stone, [0, 2.45, 0], { cast: true, recv: true });
    placeMesh(mill, gCyl(1.18, 1.32, 1.15, 14), M.stucco, [0, 4.65, 0], { cast: true });
    placeMesh(mill, gCone(1.52, 1.9, 14), M.terracotta, [0, 6.1, 0], { cast: true });
    placeMesh(mill, gCyl(0.05, 0.08, 0.65, 8), M.brass, [0, 7.2, 0]);
    placeMesh(mill, gCyl(1.92, 1.86, 0.16, 14), M.timber, [0, 2.25, 0], { cast: true });
    placeMesh(mill, gBox(0.78, 1.32, 0.24), M.darkTimber, [0.82, 0.66, 1.48], { r: [0, 0.52, 0] });

    const winMat = mStd({ color: '#ffdf8c', emissive: '#ff9d2e', emissiveIntensity: 0.45, roughness: 0.3 });
    this.windowEmissiveMaterials.push(winMat);
    placeMesh(mill, gBox(0.54, 0.68, 0.18), winMat, [0.75, 3.65, 1.16], { r: [0, 0.55, 0] });
    placeMesh(mill, gCyl(0.68, 0.68, 0.24, 16), M.stone, [2.05, 0.14, 1.35], { cast: true });

    const sackMat = mStd({ color: '#ead8b2', roughness: 0.9 });
    for (const [sx, sz] of [[1.95, 0.45], [2.38, 0.72]]) {
      placeMesh(mill, gSph(0.32, 10, 8), sackMat, [sx, 0.34, sz], { s: [0.95, 1.25, 0.85], cast: true });
    }

    // Rotating 4-sail rotor
    const pivot = new THREE.Group();
    pivot.position.set(0.92, 4.7, 1.02);
    pivot.rotation.y = 0.68;
    placeMesh(pivot, gCyl(0.26, 0.32, 0.72, 10), M.darkTimber, [0, 0, 0], { r: [Math.PI / 2, 0, 0] });

    const blades = new THREE.Group();
    blades.position.z = 0.28;
    for (let i = 0; i < 4; i++) {
      const arm = new THREE.Group();
      arm.rotation.z = (i * Math.PI) / 2;
      placeMesh(arm, gBox(0.12, 3.65, 0.12), M.darkTimber, [0, 1.82, 0], { cast: true });
      placeMesh(arm, new THREE.PlaneGeometry(0.86, 2.75), M.creamCloth, [0.46, 2.08, 0.04], { r: [0, 0.16, 0], cast: true });
      placeMesh(arm, new THREE.PlaneGeometry(0.86, 0.24), M.terracotta, [0.46, 3.24, 0.05], { r: [0, 0.16, 0] });
      blades.add(arm);
    }
    pivot.add(blades);
    mill.add(pivot);
    placeMesh(mill, gCyl(2.3, 2.3, 5.4, 10), mBas({ visible: false }), [0, 2.7, 0], { data: { kind: 'station', stationId: 'windmill' } });
    this.windmillBlades = blades;
    this.worldGroup.add(mill);
  }

  buildFarmhouse() {
    const M = this.materials;
    const h = new THREE.Group();
    h.position.set(8.6, 1.2, -6.2);
    h.rotation.y = -0.34;

    placeMesh(h, gBox(4.8, 0.65, 3.8), M.stone, [0, 0.32, 0], { cast: true, recv: true });
    placeMesh(h, gBox(4.5, 2.35, 3.5), M.stucco, [0, 1.75, 0], { cast: true, recv: true });
    for (const bx of [-2.22, 2.22]) for (const bz of [-1.72, 1.72]) placeMesh(h, gBox(0.18, 2.4, 0.18), M.darkTimber, [bx, 1.75, bz]);

    placeMesh(h, gBox(5.2, 0.22, 2.55), M.terracotta, [0, 3.45, 0.96], { r: [0.56, 0, 0], cast: true });
    placeMesh(h, gBox(5.2, 0.22, 2.55), M.terracotta, [0, 3.45, -0.96], { r: [-0.56, 0, 0], cast: true });
    placeMesh(h, gCyl(0.16, 0.16, 5.25, 8), M.terracotta, [0, 4.12, 0], { r: [0, 0, Math.PI / 2] });

    const gs = new THREE.Shape();
    gs.moveTo(-1.75, 0); gs.lineTo(1.75, 0); gs.lineTo(0, 1.18); gs.closePath();
    placeMesh(h, new THREE.ExtrudeGeometry(gs, { depth: 4.46, bevelEnabled: false }), M.stucco, [-2.23, 2.9, 0], { r: [0, Math.PI / 2, 0] });
    placeMesh(h, gBox(0.68, 1.9, 0.68), M.stone, [-1.35, 4.15, -0.5], { cast: true });

    for (let i = 0; i < 6; i++) {
      this.smokePuffs.push(placeMesh(this.worldGroup, gSph(0.24 + i * 0.05, 8, 8), mBas({ color: '#f8f2e8', transparent: true, opacity: 0.36 }), [7.35, 6.2, -6.7], { data: { phase: i * 1.05 } }));
    }

    placeMesh(h, gBox(2.2, 0.24, 1.15), M.timber, [0, 0.35, 2.25], { recv: true });
    placeMesh(h, gBox(0.92, 1.65, 0.16), M.darkTimber, [0, 1.35, 1.76]);
    placeMesh(h, gBox(0.14, 1.55, 0.14), M.darkTimber, [1.02, 1.15, 2.68]);
    placeMesh(h, gCone(0.18, 0.28, 10), M.brass, [1.02, 1.72, 2.68]);

    const winMat = mStd({ color: '#ffdf88', emissive: '#ffa133', emissiveIntensity: 0.55, roughness: 0.25 });
    this.windowEmissiveMaterials.push(winMat);
    const flowerRed = mStd({ color: '#df3d33', roughness: 0.7 });
    const leafMat = mStd({ color: '#458a3b', roughness: 0.85 });

    for (const wx of [-1.35, 1.35]) {
      placeMesh(h, gBox(0.92, 0.94, 0.16), M.darkTimber, [wx, 1.85, 1.75]);
      placeMesh(h, gBox(0.74, 0.76, 0.19), winMat, [wx, 1.85, 1.76]);
      placeMesh(h, gBox(0.96, 0.24, 0.3), M.timber, [wx, 1.24, 1.9]);
      for (let f = -1; f <= 1; f++) {
        placeMesh(h, gSph(0.15, 7, 6), leafMat, [wx + f * 0.24, 1.42, 1.92]);
        placeMesh(h, gSph(0.08, 6, 6), flowerRed, [wx + f * 0.24, 1.51, 1.96]);
      }
    }
    placeMesh(h, gBox(0.18, 0.82, 0.96), winMat, [-2.26, 1.85, 0.1]);
    this.worldGroup.add(h);
  }

  buildGreenhouse() {
    const M = this.materials;
    const gh = new THREE.Group();
    gh.position.set(-10.1, 1.0, -0.8);
    gh.rotation.y = 0.14;
    placeMesh(gh, gBox(3.6, 0.62, 4.4), M.stone, [0, 0.31, 0], { cast: true, recv: true });

    const sapMat = mStd({ color: '#58b84e', roughness: 0.75 });
    const bMat = mStd({ color: '#57b8ff', emissive: '#1e699e', emissiveIntensity: 0.2 });
    for (const bx of [-0.95, 0.95]) {
      placeMesh(gh, gBox(1.05, 0.42, 3.4), M.soilWet, [bx, 0.56, 0]);
      for (let z = -1.2; z <= 1.2; z += 0.8) {
        placeMesh(gh, gSph(0.32, 8, 7), sapMat, [bx, 0.95, z]);
        placeMesh(gh, gSph(0.11, 6, 6), bMat, [bx + 0.12, 1.15, z + 0.1]);
      }
    }
    placeMesh(gh, gBox(3.45, 1.48, 4.25), M.glass, [0, 1.35, 0]);
    placeMesh(gh, gCyl(1.74, 1.74, 4.26, 14, 1, false, 0, Math.PI), M.glass, [0, 2.08, 0], { r: [0, Math.PI / 2, Math.PI / 2] });
    for (let z = -2.1; z <= 2.15; z += 1.05) {
      placeMesh(gh, new THREE.TorusGeometry(1.76, 0.055, 6, 16, Math.PI), M.brass, [0, 2.08, z]);
      for (const sx of [-1.74, 1.74]) placeMesh(gh, gBox(0.08, 1.52, 0.08), M.brass, [sx, 1.34, z]);
    }
    this.lanternGlowMeshes.push(placeMesh(gh, gSph(0.2, 8, 8), mBas({ color: '#ffe59c' }), [0, 2.55, 0]));
    this.worldGroup.add(gh);
  }

  buildArtisanCourtyard() {
    const M = this.materials;
    // Copper Preserves Kettle
    const k = new THREE.Group();
    k.position.set(6.4, 0.2, -1.4);
    placeMesh(k, gCyl(0.92, 1.04, 0.56, 12), M.stone, [0, 0.28, 0], { cast: true, recv: true });
    placeMesh(k, gCyl(0.65, 0.65, 0.14, 10), mBas({ color: '#ff6e24' }), [0, 0.56, 0]);
    placeMesh(k, gSph(0.76, 14, 12, 0, Math.PI * 2, Math.PI * 0.25, Math.PI * 0.75), M.copper, [0, 0.98, 0], { cast: true });
    placeMesh(k, new THREE.TorusGeometry(0.56, 0.07, 8, 18), M.brass, [0, 1.48, 0], { r: [Math.PI / 2, 0, 0] });
    this.kettleBubbleSurface = placeMesh(k, new THREE.CircleGeometry(0.52, 14), mStd({ color: '#d8382c', emissive: '#6e160e', emissiveIntensity: 0.35, roughness: 0.25 }), [0, 1.42, 0], { r: [-Math.PI / 2, 0, 0] });
    placeMesh(k, gBox(0.08, 1.25, 0.14), M.timber, [0.24, 1.75, 0.12], { r: [0, 0, -0.34] });
    placeMesh(k, gBox(1.15, 0.85, 0.38), M.timber, [-1.15, 0.44, -0.55], { cast: true });
    ['#e03c32', '#f2a429', '#7753e0', '#48a4e6'].forEach((col, j) => placeMesh(k, gCyl(0.11, 0.12, 0.28, 8), mStd({ color: col, roughness: 0.22 }), [-1.5 + j * 0.24, 0.98, -0.55]));
    for (let i = 0; i < 6; i++) {
      this.steamPuffs.push(placeMesh(this.worldGroup, gSph(0.16 + i * 0.03, 7, 7), mBas({ color: '#fff8ee', transparent: true, opacity: 0.45 }), [6.4, 1.7, -1.4], { data: { phase: i * 1.1 } }));
    }
    placeMesh(k, gCyl(1.3, 1.3, 2.2, 8), mBas({ visible: false }), [0, 1.1, 0], { data: { kind: 'station', stationId: 'kettle' } });
    this.worldGroup.add(k);

    // Cedar Apiary + orbiting 3D bees
    const ap = new THREE.Group();
    ap.position.set(9.8, 0.2, -0.6);
    const cedarMat = mStd({ color: '#d49a4c', roughness: 0.72 });
    const honeyCap = mStd({ color: '#e8b954', roughness: 0.55 });
    for (const [hx, hz] of [[-0.78, -0.25], [0.05, 0.18], [0.84, -0.22]]) {
      placeMesh(ap, gBox(0.54, 0.26, 0.54), M.darkTimber, [hx, 0.13, hz]);
      placeMesh(ap, gBox(0.66, 0.42, 0.66), cedarMat, [hx, 0.48, hz], { cast: true });
      placeMesh(ap, gBox(0.62, 0.36, 0.62), honeyCap, [hx, 0.88, hz], { cast: true });
      placeMesh(ap, gCone(0.55, 0.32, 4), M.terracotta, [hx, 1.2, hz], { r: [0, Math.PI / 4, 0], cast: true });
    }
    const lavMat = mStd({ color: '#9462eb', roughness: 0.75 });
    for (let i = 0; i < 6; i++) placeMesh(ap, gCone(0.14, 0.44, 6), lavMat, [-0.9 + i * 0.36, 0.26, 0.82]);

    const beeMat = mBas({ color: '#ffd230' });
    const wingMat = mBas({ color: '#ffffff', transparent: true, opacity: 0.8 });
    for (let b = 0; b < 8; b++) {
      const bee = new THREE.Group();
      placeMesh(bee, gSph(0.065, 6, 6), beeMat, [0, 0, 0], { s: [1.3, 0.85, 0.85] });
      placeMesh(bee, gBox(0.05, 0.02, 0.18), wingMat, [0, 0.06, 0]);
      bee.userData = { angle: (b / 8) * Math.PI * 2, radius: 0.95 + (b % 3) * 0.26, height: 1.3 + (b % 4) * 0.2 };
      ap.add(bee);
      this.bees.push(bee);
    }
    placeMesh(ap, gBox(2.6, 2.0, 2.0), mBas({ visible: false }), [0, 1.0, 0], { data: { kind: 'station', stationId: 'apiary' } });
    this.worldGroup.add(ap);

    // Timber Loom Pavilion
    const lm = new THREE.Group();
    lm.position.set(7.6, 0.2, 1.8);
    lm.rotation.y = -0.22;
    for (const px of [-1.15, 1.15]) for (const pz of [-0.85, 0.85]) placeMesh(lm, gBox(0.14, 2.1, 0.14), M.darkTimber, [px, 1.05, pz], { cast: true });
    placeMesh(lm, gBox(2.75, 0.16, 2.15), M.terracotta, [0, 2.16, 0], { r: [0.08, 0, 0], cast: true });
    for (const fx of [-0.62, 0.62]) placeMesh(lm, gBox(0.12, 1.55, 0.12), M.timber, [fx, 0.82, 0]);
    placeMesh(lm, gBox(1.42, 0.12, 0.16), M.timber, [0, 1.54, 0]);
    placeMesh(lm, gBox(1.06, 1.02, 0.06), mStd({ color: '#d67442', roughness: 0.85 }), [0, 0.92, 0]);
    placeMesh(lm, gBox(1.08, 0.22, 0.08), mStd({ color: '#f3cb65', roughness: 0.8 }), [0, 0.94, 0]);
    this.loomShuttle = placeMesh(lm, gBox(0.32, 0.09, 0.18), M.brass, [0, 1.15, 0.09]);
    placeMesh(lm, gCyl(0.36, 0.28, 0.42, 10), M.timber, [1.02, 0.22, 0.48]);
    placeMesh(lm, gSph(0.32, 8, 8), M.creamCloth, [1.02, 0.46, 0.48]);
    placeMesh(lm, gBox(2.6, 2.2, 2.1), mBas({ visible: false }), [0, 1.1, 0], { data: { kind: 'station', stationId: 'loom' } });
    this.worldGroup.add(lm);
  }

  buildPastureAndFence() {
    const M = this.materials;
    const p = new THREE.Group();
    const run = (x1, z1, x2, z2, n) => {
      const len = Math.hypot(x2 - x1, z2 - z1), ang = Math.atan2(x2 - x1, z2 - z1);
      for (let i = 0; i <= n; i++) placeMesh(p, gBox(0.14, 0.92, 0.14), M.darkTimber, [x1 + (x2 - x1) * (i / n), 0.46, z1 + (z2 - z1) * (i / n)], { cast: true });
      for (const ry of [0.34, 0.68]) placeMesh(p, gBox(0.08, 0.09, len), M.timber, [(x1 + x2) / 2, ry, (z1 + z2) / 2], { r: [0, ang, 0], cast: true });
    };
    run(6.9, 3.9, 11.2, 3.9, 4); run(11.2, 3.9, 11.2, 8.5, 4); run(5.4, 8.5, 11.2, 8.5, 5); run(5.4, 3.9, 5.4, 8.5, 4);

    placeMesh(p, gBox(1.25, 0.42, 0.56), M.timber, [10.35, 0.22, 4.6], { cast: true });
    placeMesh(p, gBox(1.06, 0.06, 0.4), M.water, [10.35, 0.4, 4.6]);
    placeMesh(p, gCyl(0.45, 0.45, 0.85, 12), mStd({ color: '#e6bb54', roughness: 0.92 }), [10.2, 0.45, 7.6], { r: [0, 0, Math.PI / 2], cast: true });

    const coop = new THREE.Group();
    coop.position.set(6.15, 0, 7.85);
    coop.rotation.y = 0.55;
    placeMesh(coop, gBox(1.15, 0.88, 0.92), M.timber, [0, 0.44, 0], { cast: true });
    placeMesh(coop, gCone(0.96, 0.58, 4), M.terracotta, [0, 1.15, 0], { r: [0, Math.PI / 4, 0], cast: true });
    p.add(coop);
    this.worldGroup.add(p);
  }

  buildMarketWharf() {
    const M = this.materials;
    const w = new THREE.Group();
    w.position.set(-9.4, 0, 5.2);
    w.rotation.y = 0.38;
    placeMesh(w, gBox(3.8, 0.22, 3.0), M.stone, [0, 0.08, 0], { recv: true });
    for (const px of [-1.25, 1.25]) for (const pz of [-0.75, 0.75]) placeMesh(w, gBox(0.12, 2.05, 0.12), M.darkTimber, [px, 1.1, pz], { cast: true });
    placeMesh(w, gBox(2.65, 0.76, 0.92), M.timber, [0, 0.52, 0.35], { cast: true });
    for (let s = 0; s < 5; s++) placeMesh(w, gBox(0.56, 0.1, 1.95), s % 2 === 0 ? M.terracotta : M.creamCloth, [-1.12 + s * 0.56, 2.18, 0.05], { r: [0.22, 0, 0], cast: true });
    [[-0.78, '#efc448'], [-0.24, '#df3f32'], [0.3, '#9462eb'], [0.84, '#ea862a']].forEach(([cx, col]) => {
      placeMesh(w, gBox(0.46, 0.26, 0.46), M.darkTimber, [cx, 1.02, 0.35]);
      placeMesh(w, gSph(0.22, 8, 7), mStd({ color: col, roughness: 0.72 }), [cx, 1.18, 0.35], { s: [1.05, 0.75, 1.05] });
    });
    placeMesh(w, gBox(1.05, 0.78, 0.85), M.timber, [1.85, 0.52, 0.45], { cast: true });
    placeMesh(w, gBox(4.2, 2.4, 3.0), mBas({ visible: false }), [0, 1.2, 0], { data: { kind: 'wharf' } });
    this.worldGroup.add(w);

    const pumpMat = mStd({ color: '#ec8224', roughness: 0.65 });
    for (const pos of [[-6.8, 0.25, 5.8], [-6.2, 0.2, 6.4], [-5.2, 0.25, 7.6], [1.8, 0.25, 7.2], [2.4, 0.22, 2.3], [5.4, 0.42, 2.6], [-7.5, 1.24, -0.3], [-1.0, 2.34, -5.6]]) {
      placeMesh(this.festivalProps, gSph(0.32, 10, 8), pumpMat, pos, { s: [1.15, 0.78, 1.15], cast: true });
    }
    this.festivalProps.visible = false;
    this.worldGroup.add(this.festivalProps);
  }

  buildLanternGarlands() {
    const M = this.materials;
    this.lanternGlowMat = mStd({ color: '#ffdf8c', emissive: '#ff9d2b', emissiveIntensity: 0.65, roughness: 0.3 });
    const posts = [[-6.2, 0, 6.6], [2.4, 0, 6.2], [2.6, 0, 0.3], [5.4, 0.2, -2.5], [10.6, 0.2, -2.2], [-7.4, 1, -5.2], [1.4, 1, -5.2], [-7.8, 2.1, -5.8], [1.8, 2.1, -5.8]];
    for (const [x, y, z] of posts) {
      placeMesh(this.worldGroup, gCyl(0.06, 0.08, 2.35, 7), M.darkTimber, [x, y + 1.18, z], { cast: true });
      placeMesh(this.worldGroup, gBox(0.45, 0.07, 0.07), M.darkTimber, [x + 0.18, y + 2.24, z]);
      this.lanternGlowMeshes.push(placeMesh(this.worldGroup, gSph(0.18, 9, 8), this.lanternGlowMat, [x + 0.35, y + 2.02, z], { s: [0.95, 1.25, 0.95] }));
    }

    this.garlandGroup = new THREE.Group();
    const pairs = [
      [[-7.4, 3.15, -5.2], [1.4, 3.15, -5.2]], [[-7.8, 4.25, -5.8], [1.8, 4.25, -5.8]],
      [[2.6, 2.15, 0.3], [5.4, 2.35, -2.5]], [[5.4, 2.35, -2.5], [10.6, 2.35, -2.2]], [[-6.2, 2.2, 6.6], [-8.8, 2.2, 4.2]],
    ];
    for (const [a, b] of pairs) {
      const pts = Array.from({ length: 9 }, (_, i) => {
        const t = i / 8;
        return new THREE.Vector3(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - Math.sin(t * Math.PI) * 0.45, a[2] + (b[2] - a[2]) * t);
      });
      this.garlandGroup.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 12, 0.022, 4, false), M.darkTimber));
      for (const idx of [2, 4, 6]) {
        this.lanternGlowMeshes.push(placeMesh(this.garlandGroup, gSph(0.17, 9, 8), this.lanternGlowMat, [pts[idx].x, pts[idx].y - 0.14, pts[idx].z]));
      }
    }
    this.worldGroup.add(this.garlandGroup);

    for (const pos of [[-1.8, 3.1, 4.5], [7.6, 2.6, -0.4], [-5.0, 4.2, -5.8], [7.4, 3.4, -4.6], [-9.0, 2.6, 4.8]]) {
      const pl = new THREE.PointLight('#ff9f3f', 0.4, 14, 1.6);
      pl.position.set(...pos);
      this.worldGroup.add(pl);
      this.lanternLights.push(pl);
    }
  }

  buildTreesAndHills() {
    const M = this.materials;
    for (const [hx, hy, hz, rx, ry, rz, far] of [[-16, -1.6, -18, 12, 5.2, 8, false], [-2, -1.8, -21, 15, 6.2, 9, false], [15, -1.5, -18, 13, 5.6, 8, false], [-22, -1.4, -5, 9, 4.2, 10, false], [22, -1.4, -4, 9, 4.0, 10, false], [-8, -2.2, -31, 22, 9.2, 11, true], [14, -2.2, -32, 24, 9.8, 12, true]]) {
      placeMesh(this.worldGroup, gSph(1, 18, 12), far ? M.distantHill : M.hillGrass, [hx, hy, hz], { s: [rx, ry, rz], recv: !far });
    }
    const cypA = mStd({ color: '#396b38', roughness: 0.88 });
    const cypB = mStd({ color: '#498242', roughness: 0.88 });
    const trunkMat = mStd({ color: '#6b472b', roughness: 0.92 });
    const cSpots = [[-12.8, 2, -9.2, 1.15], [-11.8, 2, -10.4, 0.95], [-6.8, 2, -10.8, 1.05], [4.8, 1.1, -9.8, 1.2], [5.8, 1.1, -10.5, 0.95], [12.4, 1.1, -8.5, 1.15], [13.4, 0.8, -5.2, 1], [-13.4, 0.4, 1.8, 1.05], [-12.6, 0, 7.6, 0.9], [12.8, 0, 5.8, 1], [13.5, 0, 8.2, 0.88]];
    cSpots.forEach(([x, y, z, s], i) => {
      placeMesh(this.worldGroup, gCyl(0.12 * s, 0.18 * s, 0.9 * s, 7), trunkMat, [x, y + 0.45 * s, z]);
      placeMesh(this.worldGroup, gCone(0.74 * s, 4.1 * s, 9), i % 2 === 0 ? cypA : cypB, [x, y + 2.6 * s, z], { cast: true, recv: true });
    });

    const oliveMat = mStd({ color: '#6c9150', roughness: 0.86 });
    const warmMat = mStd({ color: '#d48d3b', roughness: 0.85 });
    for (const [x, y, z, s, gold] of [[-13, 1, -3.4, 1.05, false], [12.2, 0, 2.8, 0.98, false], [11.4, 0, 7.6, 0.92, true], [-11.8, 0, 3.2, 0.95, true], [2.2, 2, -11.4, 1.12, true], [-2.8, 2, -11.5, 1.05, false]]) {
      placeMesh(this.worldGroup, gCyl(0.16 * s, 0.25 * s, 1.65 * s, 7), trunkMat, [x, y + 0.82 * s, z], { cast: true });
      const mat = gold ? warmMat : oliveMat;
      for (const [px, py, pz, r] of [[0, 2.25, 0, 1.05], [-0.62, 1.95, 0.34, 0.72], [0.65, 2.0, -0.24, 0.76], [0.1, 2.55, 0.42, 0.65]]) {
        placeMesh(this.worldGroup, new THREE.DodecahedronGeometry(r * s, 1), mat, [x + px * s, y + py * s, z + pz * s], { cast: true, recv: true });
      }
    }
  }

  buildClouds() {
    this.cloudMat = mStd({ color: '#fffbf0', roughness: 0.95, transparent: true, opacity: 0.9 });
    for (const [x, y, z, s] of [[-16, 11.2, -26, 1.35], [-2, 12.2, -30, 1.6], [13, 11.4, -27, 1.38], [24, 12, -22, 1.15], [-25, 10.8, -19, 1.15]]) {
      const g = new THREE.Group();
      g.position.set(x, y, z);
      for (const [bx, by, bz, r] of [[0, 0, 0, 1.6], [-1.4, -0.25, 0.2, 1.15], [1.45, -0.2, -0.1, 1.2], [0.55, 0.55, 0.1, 1.0]]) {
        placeMesh(g, gSph(r * s, 10, 8), this.cloudMat, [bx * s, by * s, bz * s], { s: [1.25, 0.72, 0.9] });
      }
      g.userData = { speed: 0.38 + s * 0.12 };
      this.scene.add(g);
      this.clouds.push(g);
    }
  }

  buildWeatherParticles() {
    const rng = createSeededRng(202612);
    const rainPos = new Float32Array(640 * 6);
    for (let i = 0; i < 640; i++) {
      const x = (rng() - 0.5) * 34, y = rng() * 18, z = (rng() - 0.5) * 28;
      rainPos.set([x, y, z, x - 0.22, y - 1.18, z + 0.1], i * 6);
    }
    const rGeo = new THREE.BufferGeometry();
    rGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
    this.rainLines = new THREE.LineSegments(rGeo, new THREE.LineBasicMaterial({ color: '#dceeff', transparent: true, opacity: 0.72 }));
    this.rainLines.visible = false;
    this.scene.add(this.rainLines);

    const flyPos = new Float32Array(95 * 3);
    for (let i = 0; i < 95; i++) flyPos.set([(rng() - 0.5) * 24, 0.6 + rng() * 4.5, (rng() - 0.5) * 20], i * 3);
    const fGeo = new THREE.BufferGeometry();
    fGeo.setAttribute('position', new THREE.BufferAttribute(flyPos, 3));
    this.fireflies = new THREE.Points(fGeo, new THREE.PointsMaterial({ color: '#ffe573', size: 0.28, transparent: true, opacity: 0.92 }));
    this.fireflies.visible = false;
    this.scene.add(this.fireflies);
  }

  applyAtmosphere(mood, dayTime = 0.45) {
    this.currentMood = mood;
    const isRain = mood === 'rain';
    const isSunset = mood === 'sunset';
    const golden = Math.max(0, Math.min(1, (dayTime - 0.3) * 1.4));

    this.skyMat.map = this.skyTextures[mood] || this.skyTextures.sunlit;
    this.skyMat.needsUpdate = true;
    this.scene.fog.color.set(isRain ? '#6b7f92' : isSunset ? '#d98c6e' : golden > 0.4 ? '#ead2a8' : '#dcedf5');
    this.scene.fog.density = isRain ? 0.015 : isSunset ? 0.0135 : 0.0095;

    this.hemiLight.color.set(isRain ? '#8db0cc' : isSunset ? '#e69f8c' : '#a8dbff');
    this.hemiLight.groundColor.set(isRain ? '#3d523a' : isSunset ? '#5a4332' : '#759143');
    this.hemiLight.intensity = isRain ? 0.82 : isSunset ? 0.78 : 0.94;

    this.sunLight.color.set(isRain ? '#b9d2eb' : isSunset ? '#ff9954' : golden > 0.35 ? '#ffd68c' : '#fff0c4');
    this.sunLight.intensity = isRain ? 1.05 : isSunset ? 2.1 : 2.38;
    if (isRain) this.sunLight.position.set(10, 18, 9);
    else if (isSunset) this.sunLight.position.set(-18, 10, -10);
    else this.sunLight.position.set(16 - golden * 4, 19 - golden * 4, 11);

    this.rimLight.color.set(isRain ? '#ffbb73' : isSunset ? '#ffd08a' : '#ffc780');
    this.rimLight.intensity = isRain ? 0.42 : isSunset ? 0.65 : 0.58;

    this.sunDisc.visible = !isRain;
    if (isSunset) { this.sunDisc.position.set(-14, 9.5, -42); this.sunDisc.material.color.set('#ffbe66'); }
    else if (!isRain) { this.sunDisc.position.set(16, 15, -45); this.sunDisc.material.color.set('#fff3bf'); }
    this.cloudMat.color.set(isRain ? '#8093a4' : isSunset ? '#ffc199' : '#fffcf4');

    this.rainLines.visible = isRain;
    this.fireflies.visible = isSunset;
    this.festivalProps.visible = isSunset;
    this.lanternGlowMat.emissiveIntensity = isSunset ? 3.2 : isRain ? 2.4 : 0.65;
    for (const m of this.windowEmissiveMaterials) m.emissiveIntensity = isSunset ? 2.6 : isRain ? 2.1 : 0.62;
    for (const pl of this.lanternLights) pl.intensity = isSunset ? 4.6 : isRain ? 3.2 : 0.5;
  }

  syncPlots(plots) {
    for (const plot of plots) {
      const entry = this.plotBases.get(plot.id);
      if (!entry) continue;
      entry.frame.visible = plot.unlocked;
      entry.pad.material = !plot.unlocked ? this.materials.lockedSoil : !plot.tilled ? this.materials.untilled : plot.watered ? this.materials.soilWet : this.materials.soilDry;
    }
  }

  update(dt, elapsed, sim) {
    const weather = sim.getWeather();
    const mood = weather === 'rain' ? 'rain' : weather === 'sunset' || sim.dayTime > 0.78 ? 'sunset' : 'sunlit';
    if (mood !== this.currentMood || mood === 'sunlit') this.applyAtmosphere(mood, sim.dayTime);

    const millActive = sim.workshops.getStation('windmill')?.status === 'working';
    if (this.windmillBlades) this.windmillBlades.rotation.z -= dt * (millActive ? 1.25 : 0.58);
    if (this.waterwheel) this.waterwheel.rotation.x += dt * 1.45;
    this.textures.water.offset.y -= dt * 0.65;

    for (const d of this.splashDrops) {
      const t = (elapsed * 2.1 + d.userData.phase) % 1;
      d.position.set(2.55 + Math.sin(d.userData.phase * 7) * 0.45, 0.18 + Math.sin(t * Math.PI) * 0.85, -4.15 + t * 0.95);
      d.scale.setScalar(1 - t * 0.55);
    }

    const kettleBusy = sim.workshops.getStation('kettle')?.status !== 'idle';
    if (this.kettleBubbleSurface) this.kettleBubbleSurface.position.y = 1.41 + Math.sin(elapsed * 6) * 0.02;
    for (const sp of this.steamPuffs) {
      sp.visible = kettleBusy || this.currentMood !== 'sunlit';
      const t = (elapsed * 0.55 + sp.userData.phase) % 1;
      sp.position.set(6.4 + Math.sin(elapsed * 1.7 + sp.userData.phase) * 0.22, 1.65 + t * 1.65, -1.4 + Math.cos(elapsed * 1.3 + sp.userData.phase) * 0.18);
      sp.scale.setScalar(0.65 + t * 0.95);
      sp.material.opacity = (1 - t) * 0.42;
    }

    for (const puff of this.smokePuffs) {
      const t = (elapsed * 0.28 + puff.userData.phase) % 1;
      puff.position.set(7.35 + t * 1.1 + Math.sin(elapsed + puff.userData.phase) * 0.18, 5.9 + t * 2.5, -6.7 - t * 0.4);
      puff.scale.setScalar(0.6 + t * 1.45);
      puff.material.opacity = (1 - t) * 0.34;
    }

    this.bees.forEach((bee, i) => {
      const d = bee.userData, a = elapsed * (2.2 + (i % 3) * 0.4) + d.angle;
      bee.position.set(Math.cos(a) * d.radius, d.height + Math.sin(a * 2.5) * 0.18, Math.sin(a) * d.radius * 0.8);
      bee.rotation.y = -a;
    });

    if (this.loomShuttle) {
      this.loomShuttle.position.x = Math.sin(elapsed * (sim.workshops.getStation('loom')?.status === 'working' ? 5.2 : 1.4)) * 0.46;
    }
    for (const c of this.clouds) {
      c.position.x += dt * c.userData.speed;
      if (c.position.x > 32) c.position.x = -32;
    }
    if (this.rainLines.visible) {
      const pos = this.rainLines.geometry.attributes.position, a = pos.array;
      for (let i = 0; i < a.length; i += 6) {
        a[i + 1] -= dt * 16; a[i + 4] -= dt * 16; a[i] -= dt * 2.4; a[i + 3] -= dt * 2.4;
        if (a[i + 1] < 0) { a[i + 1] += 18; a[i + 4] += 18; a[i] += 2.7; a[i + 3] += 2.7; }
      }
      pos.needsUpdate = true;
    }
    if (this.fireflies.visible) {
      const pos = this.fireflies.geometry.attributes.position, a = pos.array;
      for (let i = 0; i < a.length; i += 3) a[i + 1] += Math.sin(elapsed * 2.2 + i) * dt * 0.35;
      pos.needsUpdate = true;
    }
    this.syncPlots(sim.plots);
  }
}
