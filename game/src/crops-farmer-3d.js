// Terrace of the Golden Mill — 4-Stage 3D Crop Geometry, Stylized 3D Farmer, Livestock Meshes & FX

import * as THREE from 'three';
import { CROP_CATALOG } from './season-catalog.js';

function addPart(parent, geo, mat, pos, opts = {}) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(pos[0], pos[1], pos[2]);
  if (opts.r) m.rotation.set(opts.r[0], opts.r[1], opts.r[2]);
  if (opts.s) m.scale.set(opts.s[0], opts.s[1], opts.s[2]);
  if (opts.cast) m.castShadow = true;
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

export class CropsAndFarmer3D {
  constructor(scene) {
    this.scene = scene;
    this.cropsGroup = new THREE.Group();
    this.livestockGroup = new THREE.Group();
    this.fxGroup = new THREE.Group();
    this.scene.add(this.cropsGroup, this.livestockGroup, this.fxGroup);

    this.plotVisuals = new Map();
    this.animalMeshes = new Map();
    this.particles = [];
    this.sharedMaterials = this.buildSharedMaterials();

    this.farmerRoot = this.buildFarmerModel();
    this.slashArcMesh = this.buildScytheSlashArc();
    this.targetRing = this.buildTargetHighlightRing();
    this.scene.add(this.farmerRoot, this.slashArcMesh, this.targetRing);
  }

  buildSharedMaterials() {
    const std = (props) => mStd(props);
    return {
      seedMound: std({ color: '#472916', roughness: 0.96 }),
      seedKernel: std({ color: '#efd997', roughness: 0.72 }),
      sproutGreen: std({ color: '#7ed14b', roughness: 0.72 }),
      leafDark: std({ color: '#3b8338', roughness: 0.78 }),
      leafMid: std({ color: '#559e40', roughness: 0.78 }),
      leafSage: std({ color: '#5b8a66', roughness: 0.82 }),
      stakeWood: std({ color: '#7b502c', roughness: 0.88 }),
      wheatGold: std({ color: '#f3c644', emissive: '#593d06', emissiveIntensity: 0.16, roughness: 0.62 }),
      wheatStem: std({ color: '#c8a645', roughness: 0.75 }),
      tomatoRed: std({ color: '#e5372b', roughness: 0.34, metalness: 0.06 }),
      lavenderPurple: std({ color: '#8f5ce8', emissive: '#341669', emissiveIntensity: 0.14, roughness: 0.65 }),
      lavenderLight: std({ color: '#bd96ff', roughness: 0.6 }),
      squashAmber: std({ color: '#ee8224', roughness: 0.56 }),
      frostBlue: std({ color: '#45a5eb', emissive: '#103b66', emissiveIntensity: 0.22, roughness: 0.28 }),
      saffronViolet: std({ color: '#b64ce0', roughness: 0.58 }),
      saffronStigma: std({ color: '#ff6f1a', emissive: '#782200', emissiveIntensity: 0.35, roughness: 0.4 }),
      turnipBulb: std({ color: '#f1e7fb', roughness: 0.52 }),
      turnipCrown: std({ color: '#9c63d4', roughness: 0.58 }),
      oliveFruit: std({ color: '#6e8c39', roughness: 0.35 }),
      ripeSparkle: mBas({ color: '#fff3a1', transparent: true, opacity: 0.9 }),
      woolCream: std({ color: '#faf3e4', roughness: 0.92 }),
      animalDark: std({ color: '#4a3a2f', roughness: 0.85 }),
      henRusset: std({ color: '#b96436', roughness: 0.82 }),
      henCream: std({ color: '#f0dbb8', roughness: 0.82 }),
      cowPatch: std({ color: '#6e4228', roughness: 0.84 }),
      combRed: std({ color: '#e5382e', roughness: 0.6 }),
      beakGold: std({ color: '#f2b838', roughness: 0.5 }),
      heartPink: mBas({ color: '#ff6a8a' }),
    };
  }

  buildCropMesh(cropId, stage) {
    const g = new THREE.Group();
    const M = this.sharedMaterials;
    const cfg = CROP_CATALOG[cropId] || CROP_CATALOG.sunwheat;

    if (stage === 0) {
      for (const [ox, oz] of [[-0.42, -0.38], [0, -0.38], [0.42, -0.38], [-0.24, 0.28], [0.28, 0.28]]) {
        addPart(g, gSph(0.16, 7, 5), M.seedMound, [ox, 0.15, oz], { s: [1.2, 0.45, 1.1] });
        addPart(g, gSph(0.055, 6, 5), M.seedKernel, [ox, 0.23, oz]);
      }
      return g;
    }

    if (stage === 1) {
      [[-0.38, -0.34], [0.38, -0.34], [0, 0.02], [-0.36, 0.36], [0.36, 0.36]].forEach(([ox, oz], i) => {
        addPart(g, gCyl(0.03, 0.04, 0.28, 5), M.sproutGreen, [ox, 0.26, oz]);
        for (const s of [-1, 1]) {
          addPart(g, gSph(0.12, 7, 5), M.sproutGreen, [ox + s * 0.13, 0.38, oz], { s: [1.5, 0.38, 0.85], r: [0, i * 0.6, -s * 0.45], cast: true });
        }
      });
      return g;
    }

    if (stage === 2) {
      const budMat = mStd({ color: cfg.accent, roughness: 0.55 });
      [[-0.36, -0.34], [0.36, -0.32], [-0.34, 0.34], [0.36, 0.34], [0, 0]].forEach(([ox, oz], i) => {
        if (cfg.shape === 'tomato') addPart(g, gCyl(0.03, 0.035, 0.72, 5), M.stakeWood, [ox, 0.48, oz]);
        addPart(g, new THREE.DodecahedronGeometry(0.24, 0), i % 2 === 0 ? M.leafMid : M.leafDark, [ox, 0.4, oz], { s: [1.05, 1.15, 1.05], cast: true });
        addPart(g, gSph(0.085, 7, 6), budMat, [ox + (i % 2 === 0 ? 0.06 : -0.06), 0.64, oz]);
      });
      return g;
    }

    // Stage 3: Full sculptural ripe crop identity
    if (cfg.shape === 'wheat') {
      [[-0.4, -0.4], [0, -0.42], [0.42, -0.38], [-0.42, 0.02], [0.02, 0], [0.4, 0.04], [-0.38, 0.42], [0, 0.4], [0.4, 0.4]].forEach(([cx, cz], idx) => {
        addPart(g, gCone(0.24, 0.42, 6), M.wheatStem, [cx, 0.28, cz]);
        for (let b = 0; b < 3; b++) {
          const ang = (b / 3) * Math.PI * 2 + idx * 0.7, ox = cx + Math.cos(ang) * 0.09, oz = cz + Math.sin(ang) * 0.09;
          const h = 0.74 + ((idx + b) % 3) * 0.1, lx = Math.cos(ang) * 0.22, lz = Math.sin(ang) * 0.22;
          addPart(g, gCyl(0.02, 0.032, h, 5), M.wheatStem, [ox, 0.14 + h * 0.5, oz], { r: [lz, 0, lx], cast: true });
          addPart(g, gCone(0.088, 0.34, 6), M.wheatGold, [ox - lx * 0.42, 0.26 + h, oz + lz * 0.42], { r: [lz * 1.45, 0, lx * 1.45], cast: true });
        }
      });
    } else if (cfg.shape === 'tomato') {
      for (const [ox, oz] of [[-0.36, -0.3], [0.36, -0.3], [-0.34, 0.34], [0.34, 0.34]]) {
        addPart(g, gCyl(0.035, 0.04, 1.18, 5), M.stakeWood, [ox, 0.68, oz], { cast: true });
        addPart(g, new THREE.DodecahedronGeometry(0.32, 0), M.leafDark, [ox, 0.62, oz], { s: [1, 1.35, 1], cast: true });
        for (const [fx, fy, fz] of [[0.2, 0.54, 0.14], [-0.18, 0.72, 0.16], [0.06, 0.86, -0.18]]) {
          addPart(g, gSph(0.13, 8, 7), M.tomatoRed, [ox + fx, fy, oz + fz], { cast: true });
        }
      }
    } else if (cfg.shape === 'lavender') {
      for (let gx = -1; gx <= 1; gx++) {
        for (let gz = -1; gz <= 1; gz++) {
          addPart(g, gSph(0.18, 7, 5), M.leafSage, [gx * 0.38, 0.24, gz * 0.38], { s: [1.1, 0.7, 1.1] });
          addPart(g, gCone(0.125, 0.78, 7), (gx + gz) % 2 === 0 ? M.lavenderPurple : M.lavenderLight, [gx * 0.38, 0.74, gz * 0.38], { cast: true });
        }
      }
    } else if (cfg.shape === 'squash') {
      for (const [ox, oz, rad] of [[-0.32, -0.22, 0.34], [0.34, 0.24, 0.32], [-0.26, 0.38, 0.25]]) {
        addPart(g, gCyl(rad * 1.15, rad * 1.15, 0.06, 7), M.leafDark, [ox, 0.17, oz]);
        addPart(g, gSph(rad, 10, 8), M.squashAmber, [ox, 0.16 + rad * 0.72, oz], { s: [1.15, 0.78, 1.15], cast: true });
        addPart(g, gCyl(0.04, 0.06, 0.18, 5), M.stakeWood, [ox, 0.16 + rad * 1.48, oz], { r: [0, 0, 0.24] });
      }
    } else if (cfg.shape === 'berry') {
      for (const [ox, oz] of [[-0.34, -0.3], [0.34, -0.28], [0, 0.32]]) {
        addPart(g, new THREE.DodecahedronGeometry(0.35, 1), M.leafSage, [ox, 0.46, oz], { cast: true });
        for (const [bx, by, bz] of [[0.2, 0.56, 0.18], [-0.2, 0.62, 0.14], [0.05, 0.76, -0.14], [0.16, 0.44, -0.2]]) {
          addPart(g, gSph(0.1, 7, 6), M.frostBlue, [ox + bx, by, oz + bz]);
        }
      }
    } else if (cfg.shape === 'saffron') {
      for (const [ox, oz] of [[-0.36, -0.32], [0.36, -0.32], [0, 0.02], [-0.34, 0.36], [0.34, 0.36]]) {
        addPart(g, gCone(0.18, 0.42, 6), M.leafMid, [ox, 0.32, oz]);
        addPart(g, gCyl(0.22, 0.08, 0.32, 6), M.saffronViolet, [ox, 0.62, oz], { cast: true });
        addPart(g, gSph(0.09, 7, 6), M.saffronStigma, [ox, 0.76, oz]);
      }
    } else if (cfg.shape === 'turnip') {
      for (const [ox, oz] of [[-0.35, -0.32], [0.35, -0.32], [0, 0.04], [-0.34, 0.36], [0.34, 0.36]]) {
        addPart(g, gSph(0.2, 8, 7), M.turnipBulb, [ox, 0.24, oz], { cast: true });
        addPart(g, gCyl(0.18, 0.2, 0.12, 8), M.turnipCrown, [ox, 0.34, oz]);
        addPart(g, gCone(0.22, 0.48, 6), M.sproutGreen, [ox, 0.6, oz], { cast: true });
      }
    } else {
      for (const [ox, oz] of [[-0.32, -0.24], [0.32, 0.24]]) {
        addPart(g, gCyl(0.06, 0.09, 0.56, 6), M.stakeWood, [ox, 0.38, oz], { cast: true });
        addPart(g, new THREE.DodecahedronGeometry(0.36, 1), M.leafSage, [ox, 0.78, oz], { cast: true });
        for (const [fx, fy, fz] of [[0.22, 0.74, 0.14], [-0.2, 0.84, 0.16], [0.08, 0.96, -0.18]]) {
          addPart(g, gSph(0.085, 6, 6), M.oliveFruit, [ox + fx, fy, oz + fz]);
        }
      }
    }

    addPart(g, new THREE.OctahedronGeometry(0.1, 0), M.ripeSparkle, [0.24, 1.38, 0.12], { data: { isRipeSparkle: true } });
    return g;
  }

  buildFarmerModel() {
    const root = new THREE.Group();
    const std = (c, r = 0.82) => mStd({ color: c, roughness: r });
    const skin = std('#f3c69f', 0.75), shirt = std('#faf1db'), apron = std('#4c8549', 0.84), pants = std('#455c7a', 0.86);
    const boot = std('#5c3820'), straw = std('#eec45c', 0.78), ribbon = std('#cf4830', 0.65), hair = std('#5c3b24', 0.85);

    const makeLeg = (x) => {
      const leg = new THREE.Group();
      leg.position.set(x, 0.52, 0);
      addPart(leg, new THREE.CapsuleGeometry(0.11, 0.26, 4, 8), pants, [0, -0.16, 0], { cast: true });
      addPart(leg, gBox(0.22, 0.18, 0.32), boot, [0, -0.4, 0.05], { cast: true });
      root.add(leg);
      return leg;
    };
    const legL = makeLeg(-0.18), legR = makeLeg(0.18);

    const torso = new THREE.Group();
    torso.position.y = 0.96;
    addPart(torso, new THREE.CapsuleGeometry(0.3, 0.34, 5, 10), shirt, [0, 0, 0], { cast: true });
    addPart(torso, gBox(0.46, 0.56, 0.34), apron, [0, -0.08, 0.14], { cast: true });
    addPart(torso, gCyl(0.32, 0.32, 0.1, 12), boot, [0, -0.2, 0]);

    const head = new THREE.Group();
    head.position.y = 0.54;
    addPart(head, gSph(0.28, 12, 10), skin, [0, 0, 0], { cast: true });
    addPart(head, gSph(0.29, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.62), hair, [0, 0, 0], { r: [-0.35, 0, 0] });
    const eyeMat = mBas({ color: '#2b1e16' });
    for (const ex of [-0.1, 0.1]) addPart(head, gSph(0.036, 6, 6), eyeMat, [ex, 0.02, 0.25]);
    addPart(head, gCyl(0.68, 0.72, 0.07, 16), straw, [0, 0.22, 0], { r: [-0.06, 0, 0], cast: true });
    addPart(head, gCyl(0.3, 0.38, 0.28, 14), straw, [0, 0.36, 0], { cast: true });
    addPart(head, gCyl(0.365, 0.385, 0.08, 14), ribbon, [0, 0.27, 0]);
    torso.add(head);

    const makeArm = (x) => {
      const arm = new THREE.Group();
      arm.position.set(x, 0.18, 0);
      addPart(arm, new THREE.CapsuleGeometry(0.095, 0.32, 4, 8), shirt, [0, -0.18, 0], { cast: true });
      addPart(arm, gSph(0.1, 7, 6), skin, [0, -0.4, 0]);
      torso.add(arm);
      return arm;
    };
    const armL = makeArm(-0.38), armR = makeArm(0.38);

    const socket = new THREE.Group();
    socket.position.set(0, -0.4, 0.12);
    armR.add(socket);
    const toolMeshes = this.buildHeldTools();
    Object.values(toolMeshes).forEach((m) => socket.add(m));

    root.add(torso);
    root.userData = { legL, legR, torso, armL, armR, head, toolMeshes };
    return root;
  }

  buildHeldTools() {
    const wood = mStd({ color: '#7a4b25', roughness: 0.8 });
    const steel = mStd({ color: '#d9e3eb', roughness: 0.25, metalness: 0.85 });
    const gold = mStd({ color: '#f7c844', emissive: '#784e05', emissiveIntensity: 0.28, roughness: 0.22, metalness: 0.82 });
    const copper = mStd({ color: '#d8763c', roughness: 0.28, metalness: 0.78 });
    const satchel = mStd({ color: '#d8b06c', roughness: 0.88 });

    const scythe = new THREE.Group();
    addPart(scythe, gCyl(0.048, 0.052, 1.85, 7), wood, [0, 0.06, 0.62], { r: [Math.PI / 2, 0, 0], cast: true });
    addPart(scythe, new THREE.TorusGeometry(0.72, 0.085, 7, 18, Math.PI * 0.68), gold, [-0.56, 0.06, 1.44], { s: [1.28, 0.48, 1], r: [Math.PI / 2, 0, -0.35], cast: true });

    const hoe = new THREE.Group();
    addPart(hoe, gCyl(0.04, 0.04, 1.42, 7), wood, [0, 0.04, 0.52], { r: [Math.PI / 2, 0, 0] });
    addPart(hoe, gBox(0.42, 0.26, 0.08), steel, [0, -0.1, 1.18], { r: [0.28, 0, 0], cast: true });

    const watering = new THREE.Group();
    addPart(watering, gCyl(0.22, 0.25, 0.36, 10), copper, [0, -0.08, 0.28], { cast: true });
    addPart(watering, gCyl(0.04, 0.07, 0.48, 7), copper, [0, 0.02, 0.58], { r: [Math.PI / 3, 0, 0] });
    addPart(watering, gCyl(0.09, 0.05, 0.08, 8), gold, [0, 0.14, 0.78], { r: [Math.PI / 3, 0, 0] });

    const seeds = new THREE.Group();
    addPart(seeds, gSph(0.24, 9, 8), satchel, [0, -0.06, 0.22], { s: [1, 1.15, 0.85], cast: true });
    addPart(seeds, gCyl(0.14, 0.09, 0.14, 8), gold, [0, 0.16, 0.22]);

    return { scythe, hoe, watering, seeds };
  }

  buildScytheSlashArc() {
    const g = new THREE.Group();
    addPart(g, new THREE.RingGeometry(1.18, 2.08, 24, 1, -0.65, Math.PI * 0.92), mBas({ color: '#ffd954', transparent: true, opacity: 0.78, side: THREE.DoubleSide, depthWrite: false }), [0, 0, 0], { r: [-Math.PI / 2, 0, 0] });
    addPart(g, new THREE.RingGeometry(1.62, 2.15, 24, 1, -0.55, Math.PI * 0.82), mBas({ color: '#fff8c7', transparent: true, opacity: 0.92, side: THREE.DoubleSide, depthWrite: false }), [0, 0.04, 0], { r: [-Math.PI / 2, 0, 0] });
    g.visible = false;
    return g;
  }

  buildTargetHighlightRing() {
    const g = new THREE.Group();
    addPart(g, new THREE.RingGeometry(0.76, 0.88, 4), mBas({ color: '#ffe36e', transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false }), [0, 0, 0], { r: [-Math.PI / 2, 0, Math.PI / 4] });
    g.visible = false;
    return g;
  }

  buildAnimalMesh(animal) {
    const g = new THREE.Group();
    const M = this.sharedMaterials;
    let head = null;

    if (animal.species === 'sheep') {
      for (const [px, py, pz, r] of [[0, 0.56, 0, 0.42], [-0.2, 0.58, 0.22, 0.3], [0.22, 0.58, 0.2, 0.3], [0, 0.62, -0.26, 0.34], [0, 0.74, 0.05, 0.28]]) {
        addPart(g, gSph(r, 9, 8), M.woolCream, [px, py, pz], { cast: true });
      }
      head = addPart(g, gSph(0.22, 9, 8), M.animalDark, [0, 0.62, 0.56], { s: [0.85, 0.9, 1.15], cast: true });
      for (const ex of [-0.22, 0.22]) addPart(g, gBox(0.14, 0.07, 0.09), M.animalDark, [ex, 0.65, 0.52], { r: [0, 0, ex > 0 ? -0.4 : 0.4] });
      for (const [lx, lz] of [[-0.18, 0.2], [0.18, 0.2], [-0.18, -0.22], [0.18, -0.22]]) addPart(g, gCyl(0.06, 0.05, 0.38, 6), M.animalDark, [lx, 0.19, lz], { cast: true });
    } else if (animal.species === 'hen') {
      addPart(g, gSph(0.24, 9, 8), M.henRusset, [0, 0.32, 0], { s: [0.95, 0.92, 1.2], cast: true });
      addPart(g, gCone(0.14, 0.26, 6), M.henCream, [0, 0.46, -0.26], { r: [-0.65, 0, 0] });
      head = addPart(g, gSph(0.14, 8, 7), M.henCream, [0, 0.54, 0.2]);
      addPart(g, gBox(0.05, 0.1, 0.14), M.combRed, [0, 0.68, 0.2]);
      addPart(g, gCone(0.05, 0.12, 5), M.beakGold, [0, 0.52, 0.36], { r: [Math.PI / 2, 0, 0] });
    } else {
      addPart(g, new THREE.CapsuleGeometry(0.36, 0.56, 6, 12), M.woolCream, [0, 0.68, 0], { r: [Math.PI / 2, 0, 0], cast: true });
      addPart(g, gSph(0.34, 10, 8), M.cowPatch, [0.04, 0.74, -0.1], { s: [1.12, 0.85, 0.95] });
      head = new THREE.Group();
      head.position.set(0, 0.84, 0.66);
      addPart(head, gSph(0.24, 10, 8), M.woolCream, [0, 0, 0], { s: [0.95, 0.92, 1.15], cast: true });
      addPart(head, gSph(0.18, 9, 7), mStd({ color: '#ebb9aa', roughness: 0.75 }), [0, -0.07, 0.24], { s: [1.1, 0.78, 0.85] });
      for (const sx of [-0.18, 0.18]) {
        addPart(head, gSph(0.09, 7, 6), M.cowPatch, [sx * 1.35, 0.08, -0.02], { s: [1.5, 0.55, 0.75] });
        addPart(head, gCone(0.04, 0.16, 6), M.seedKernel, [sx * 0.75, 0.22, -0.02], { r: [0, 0, sx > 0 ? -0.45 : 0.45] });
      }
      g.add(head);
      addPart(g, gCone(0.08, 0.13, 8), M.beakGold, [0, 0.48, 0.52]);
      for (const [lx, lz] of [[-0.2, 0.34], [0.2, 0.34], [-0.2, -0.34], [0.2, -0.34]]) addPart(g, new THREE.CapsuleGeometry(0.068, 0.34, 4, 7), M.animalDark, [lx, 0.26, lz], { cast: true });
    }

    const heart = addPart(g, new THREE.OctahedronGeometry(0.14, 0), M.heartPink, [0, 1.35, 0], { s: [1.2, 1.1, 0.6] });
    heart.visible = false;
    addPart(g, gBox(1.1, 1.1, 1.2), mBas({ visible: false }), [0, 0.55, 0], { data: { kind: 'animal', animalId: animal.id } });
    g.userData = { head, heart };
    return g;
  }

  spawnBurst(kind, x, y, z) {
    const cfgs = {
      till: ['#7a4d2c', 10, 2.2, 0.09], water: ['#58c9f5', 14, 2.5, 0.08], plant: ['#9ee067', 8, 1.8, 0.08],
      harvest: ['#ffd954', 22, 3.4, 0.11], pet: ['#ff6f94', 10, 2.0, 0.1], sell: ['#ffe052', 18, 3.2, 0.11],
    };
    const [color, count, speed, size] = cfgs[kind] || cfgs.harvest;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + (i % 3) * 0.25;
      const mesh = addPart(this.fxGroup, new THREE.OctahedronGeometry(size, 0), mBas({ color, transparent: true, opacity: 0.95 }), [x, y + 0.55, z]);
      this.particles.push({ mesh, vx: Math.cos(a) * (0.9 + (i % 4) * 0.45), vy: speed + (i % 3) * 0.75, vz: Math.sin(a) * (0.9 + (i % 4) * 0.45), life: 0.75 + (i % 3) * 0.15, maxLife: 0.95 });
    }
  }

  spawnHeroHarvestChaff(x, y, z) {
    const colors = ['#ffe56b', '#f2b830', '#fff8c9', '#df4f38'];
    for (let i = 0; i < 20; i++) {
      const a = -0.8 + (i / 20) * 2.5, r = 0.85 + (i % 4) * 0.38;
      const mesh = addPart(this.fxGroup, new THREE.OctahedronGeometry(0.085 + (i % 3) * 0.03, 0), mBas({ color: colors[i % 4], transparent: true, opacity: 0.95 }), [x + Math.cos(a) * r, y + 0.7 + (i % 5) * 0.26, z + Math.sin(a) * r]);
      this.particles.push({ mesh, vx: Math.cos(a) * 0.55, vy: 0.6, vz: Math.sin(a) * 0.55, life: 1.5, maxLife: 1.5 });
    }
  }

  syncCrops(plots, elapsed) {
    for (const plot of plots) {
      const sig = plot.cropId ? `${plot.cropId}:${plot.stage}` : 'empty';
      const prev = this.plotVisuals.get(plot.id);
      if (!prev || prev.signature !== sig) {
        if (prev?.mesh) this.cropsGroup.remove(prev.mesh);
        const mesh = plot.cropId ? this.buildCropMesh(plot.cropId, plot.stage) : null;
        if (mesh) { mesh.position.set(plot.x, plot.y, plot.z); this.cropsGroup.add(mesh); }
        this.plotVisuals.set(plot.id, { signature: sig, mesh });
      }
      const cur = this.plotVisuals.get(plot.id);
      if (cur?.mesh) {
        const amp = plot.stage >= 3 ? 0.055 : plot.stage === 2 ? 0.035 : 0.018;
        cur.mesh.rotation.z = Math.sin(elapsed * 2.1 + plot.id * 0.7) * amp;
        cur.mesh.rotation.x = Math.cos(elapsed * 1.6 + plot.id * 0.5) * (amp * 0.6);
        for (const ch of cur.mesh.children) {
          if (ch.userData?.isRipeSparkle) { ch.rotation.y = elapsed * 2.4 + plot.id; ch.position.y = 1.34 + Math.sin(elapsed * 3.5 + plot.id) * 0.1; }
        }
      }
    }
  }

  syncLivestock(animals, elapsed) {
    for (const a of animals) {
      let mesh = this.animalMeshes.get(a.id);
      if (!mesh) { mesh = this.buildAnimalMesh(a); this.livestockGroup.add(mesh); this.animalMeshes.set(a.id, mesh); }
      mesh.position.set(a.x, a.y + (a.state === 'walk' ? Math.abs(Math.sin(a.walkPhase)) * 0.09 : 0), a.z);
      mesh.rotation.y = a.heading;
      if (mesh.userData.head) mesh.userData.head.rotation.x = a.state === 'graze' ? 0.28 + Math.sin(elapsed * 3.2 + a.id) * 0.1 : 0;
      if (mesh.userData.heart) {
        mesh.userData.heart.visible = a.heartTimer > 0;
        if (a.heartTimer > 0) { mesh.userData.heart.position.y = 1.35 + (2.0 - a.heartTimer) * 0.35; mesh.userData.heart.rotation.y = elapsed * 3; }
      }
    }
  }

  syncFarmer(farmer, selectedTool, hoveredPlot, elapsed) {
    const f = this.farmerRoot;
    f.position.set(farmer.x, farmer.y, farmer.z);
    f.rotation.y = farmer.facing;
    const { legL, legR, torso, armL, armR, toolMeshes } = f.userData;
    const stride = farmer.isMoving ? Math.sin(farmer.walkPhase) * 0.55 : 0;
    legL.rotation.x = stride;
    legR.rotation.x = -stride;
    torso.position.y = 0.96 + (farmer.isMoving ? Math.abs(Math.sin(farmer.walkPhase)) * 0.06 : Math.sin(elapsed * 2.5) * 0.02);

    const activeKey = toolMeshes[selectedTool] ? selectedTool : 'scythe';
    for (const [k, m] of Object.entries(toolMeshes)) m.visible = k === activeKey;

    if (farmer.swingTimer > 0) {
      const t = 1 - farmer.swingTimer / farmer.swingDuration;
      const curve = Math.sin(t * Math.PI);
      armR.rotation.set(-1.15 + curve * 0.65, -1.1 + t * 2.25, 0);
      armL.rotation.x = -0.35 * curve;
      torso.rotation.y = -0.35 + t * 0.72;
      const isScythe = (farmer.swingTool || selectedTool) === 'scythe';
      this.slashArcMesh.visible = isScythe;
      if (isScythe) {
        this.slashArcMesh.position.set(farmer.x, farmer.y + 0.85, farmer.z);
        this.slashArcMesh.rotation.y = farmer.facing - Math.PI * 0.5 + t * 0.45;
        this.slashArcMesh.scale.set(0.88 + curve * 0.24, 1, 0.88 + curve * 0.24);
      }
    } else {
      armR.rotation.set(-0.38, 0.15, 0);
      armL.rotation.x = -stride * 0.4;
      torso.rotation.y = 0;
      this.slashArcMesh.visible = false;
    }

    this.targetRing.visible = Boolean(hoveredPlot?.unlocked);
    if (this.targetRing.visible) {
      this.targetRing.position.set(hoveredPlot.x, hoveredPlot.y + 0.18, hoveredPlot.z);
      const pulse = 1 + Math.sin(elapsed * 5) * 0.04;
      this.targetRing.scale.set(pulse, 1, pulse);
    }
  }

  update(dt, elapsed, sim, hoveredPlot) {
    this.syncCrops(sim.plots, elapsed);
    this.syncLivestock(sim.livestock.animals, elapsed);
    this.syncFarmer(sim.farmer, sim.selectedTool, hoveredPlot, elapsed);
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) { this.fxGroup.remove(p.mesh); this.particles.splice(i, 1); continue; }
      p.vy -= 5.8 * dt;
      p.mesh.position.set(p.mesh.position.x + p.vx * dt, Math.max(0.12, p.mesh.position.y + p.vy * dt), p.mesh.position.z + p.vz * dt);
      p.mesh.rotation.x += dt * 4;
      p.mesh.rotation.y += dt * 5;
      p.mesh.material.opacity = Math.max(0, p.life / p.maxLife);
    }
  }
}
