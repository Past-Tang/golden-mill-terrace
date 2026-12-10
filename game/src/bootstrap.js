// Terrace of the Golden Mill — Application Bootstrap, Main Loop & Deterministic Showcase Scenarios

import * as THREE from 'three';
import { CROP_CATALOG } from './season-catalog.js';
import { FarmSimulation } from './farm-simulation.js';
import { ValleyWorld3D } from './valley-world-3d.js';
import { CropsAndFarmer3D } from './crops-farmer-3d.js';
import { ControlsAndCamera } from './controls-camera.js';
import { PastoralAudioEngine } from './pastoral-audio.js';
import { HudController } from './hud-panels.js';

const SHOWCASE_CROPS = [
  [0,'sunwheat',3],[1,'sunwheat',3],[2,'tomato',3],[3,'tomato',3],[4,'sunwheat',3],[5,'lavender',3],[6,'tomato',2],[7,'squash',3],
  [8,'lavender',2],[9,'sunwheat',2],[10,'moonturnip',1],[11,'tomato',1],[12,'sunwheat',1],[13,'sunwheat',0],[14,'tomato',0],[15,null,0],
  [16,'lavender',3],[17,'lavender',3],[18,'squash',3],[19,'squash',3],[20,'sunwheat',3],[21,'tomato',3],[22,'frostberry',3],[23,'saffron',3],
  [24,'moonturnip',3],[25,'olive',3],[26,'lavender',2],[27,'frostberry',2],[28,'sunwheat',3],[29,'sunwheat',3],[30,'olive',3],[31,'saffron',3],
  [32,'lavender',3],[33,'sunwheat',3],[34,'squash',3],[35,'frostberry',3],
];

export function applyShotScenario(shotMode, sim, world, actor3d, controls, hud) {
  if (!shotMode) return;
  ['upper_terrace', 'aqueduct', 'gilded_scythe'].forEach((u) => sim.upgrades.add(u));
  for (const p of sim.plots) { p.unlocked = true; p.tilled = true; p.watered = true; p.cropId = null; p.stage = 0; }
  for (const [idx, cropId, stage] of SHOWCASE_CROPS) {
    if (sim.plots[idx]) { sim.plots[idx].cropId = cropId; sim.plots[idx].stage = stage; }
  }

  if (shotMode === 'cover') {
    Object.assign(sim, { day: 7, dayTime: 0.62, gold: 340, selectedTool: 'scythe', selectedSeed: 'sunwheat' });
    sim.seeds = { sunwheat: 6, tomato: 5, lavender: 4, squash: 3, moonturnip: 4, frostberry: 2, saffron: 1, olive: 1 };
    sim.harvest = { sunwheat: 9, tomato: 6, lavender: 5, flour: 4, honey: 3, egg: 4, wool: 2, preserves: 2 };
    Object.assign(sim.farmer, { x: -2.0, y: 0, z: 3.25, facing: 0.68, swingTool: 'scythe', swingTimer: sim.farmer.swingDuration * 0.45 });
    sim.workshops.setStationPreset('windmill', 'ready', 1, 'sunwheat', 2);
    sim.workshops.setStationPreset('kettle', 'working', 0.72, 'tomato', 2);
    sim.workshops.setStationPreset('apiary', 'ready', 1, 'lavender', 2);
    sim.workshops.setStationPreset('loom', 'idle', 0, null, 1);
    hud.showAllStationBadges = false;
    controls.hoveredPlot = sim.plots[5];
    controls.setCameraPreset([0.4, 11.4, 21.8], [-0.2, 2.35, -1.8]);
    world.applyAtmosphere('sunlit', sim.dayTime);
    actor3d.spawnHeroHarvestChaff(-1.35, 0.3, 2.85);
    hud.clearCallouts();
    hud.spawnWorldCallout('+4 Sunwheat · +3 Tomato', -1.25, 2.55, 2.75, 'gold', true);
  } else if (shotMode === 'rain') {
    Object.assign(sim, { day: 11, dayTime: 0.48, gold: 585, selectedTool: 'interact', ordersDrawerOpen: true });
    sim.seeds = { sunwheat: 4, tomato: 4, lavender: 5, frostberry: 4, saffron: 2, squash: 2, moonturnip: 2, olive: 1 };
    sim.harvest = { sunwheat: 5, tomato: 6, lavender: 6, flour: 4, honey: 3, preserves: 2, cloth: 1, egg: 4, wool: 2 };
    Object.assign(sim.farmer, { x: 5.4, y: 0.2, z: 0.4, facing: 1.15, swingTimer: 0 });
    sim.workshops.setStationPreset('windmill', 'ready', 1, 'sunwheat', 2);
    sim.workshops.setStationPreset('kettle', 'working', 0.82, 'tomato', 3);
    sim.workshops.setStationPreset('apiary', 'ready', 1, 'lavender', 2);
    sim.workshops.setStationPreset('loom', 'working', 0.65, 'wool', 1);
    hud.showAllStationBadges = true;
    controls.hoveredPlot = null;
    controls.setCameraPreset([1.2, 11.6, 20.4], [-0.4, 2.15, -2.2]);
    world.applyAtmosphere('rain', sim.dayTime);
    hud.clearCallouts();
  } else if (shotMode === 'almanac') {
    Object.assign(sim, { day: 7, dayTime: 0.34, gold: 640, almanacOpen: true, ordersDrawerOpen: false });
    sim.seeds = { sunwheat: 8, tomato: 5, lavender: 4, squash: 3, moonturnip: 4 };
    sim.harvest = { sunwheat: 6, tomato: 4, flour: 3, honey: 2, egg: 3 };
    sim.upgrades.clear(); sim.upgrades.add('aqueduct'); sim.upgrades.add('gilded_scythe');
    hud.showAllStationBadges = false;
    controls.setCameraPreset([-0.6, 11.8, 22.0], [0, 2.3, -1.8]);
    world.applyAtmosphere('sunlit', 0.32);
    hud.clearCallouts();
  } else if (shotMode === 'festival') {
    Object.assign(sim, { day: 14, dayTime: 0.88, gold: 1920, lifetimeGold: 3460, selectedTool: 'scythe', selectedSeed: 'squash', ledgerOpen: true, almanacOpen: false, ordersDrawerOpen: false });
    sim.seeds = { squash: 5, saffron: 4, frostberry: 4, olive: 3 };
    sim.harvest = { squash: 6, saffron: 4, flour: 5, honey: 4, cloth: 3 };
    ['millstone', 'kettle_copper', 'apiary_cedar', 'greenhouse'].forEach((u) => sim.upgrades.add(u));
    Object.assign(sim.farmer, { x: -5.6, y: 0, z: 5.4, facing: -0.65, swingTimer: 0 });
    sim.lastLedger = {
      day: 14, seasonName: 'Autumn', eventName: 'Harvest Festival (2x)', marketBonus: 2.0,
      crops: 540, artisan: 480, livestock: 220, orders: 240, totalEarned: 1480, endingGold: 1920, lifetimeGold: 3460, isFestival: true, shippedNow: 1240,
      itemsSold: [
        { itemId: 'squash', label: 'Honey-Squash', qty: 4, total: 260 }, { itemId: 'flour', label: 'Artisan Flour', qty: 4, total: 240 },
        { itemId: 'honey', label: 'Golden Honey', qty: 3, total: 240 }, { itemId: 'saffron', label: 'Saffron Crocus', qty: 2, total: 280 },
      ],
    };
    hud.showAllStationBadges = false;
    controls.hoveredPlot = null;
    controls.setCameraPreset([-2.2, 10.2, 20.6], [-2.0, 2.55, -2.2]);
    world.applyAtmosphere('sunset', 0.9);
    hud.clearCallouts();
  }
  hud.renderAll(true);
}

export class TerraceGameApp {
  constructor() {
    this.canvas = document.getElementById('viewport-3d');
    this.shotMode = new URLSearchParams(window.location.search).get('shot');
    this.freezeForShot = Boolean(this.shotMode);

    this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.1;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(38, window.innerWidth / window.innerHeight, 0.5, 160);
    this.camera.position.set(0.4, 11.6, 21.8);
    this.camera.lookAt(-0.2, 2.3, -1.8);

    this.sim = new FarmSimulation();
    this.audio = new PastoralAudioEngine();
    this.world = new ValleyWorld3D(this.scene);
    this.actors = new CropsAndFarmer3D(this.scene);

    this.hud = new HudController(this.sim, {
      onAudioUnlock: () => this.audio.unlock(),
      onToggleMute: () => this.hud.showToast(this.audio.toggleMute() ? 'Audio muted' : 'Pastoral audio enabled'),
      onPurchase: () => this.audio.playCoinChime(),
      onSell: (earned) => {
        this.audio.playCoinChime();
        this.actors.spawnBurst('sell', -9.4, 0.9, 5.2);
        this.hud.spawnWorldCallout(`+${earned}g`, -9.4, 2.2, 5.2, 'gold');
      },
    });

    this.controls = new ControlsAndCamera(this.canvas, this.camera, this.scene, this.sim, {
      onAudioUnlock: () => this.audio.unlock(),
      onToggleMute: () => this.audio.toggleMute(),
      onUiChange: () => this.hud.renderAll(true),
      onActionResult: () => this.hud.renderAll(true),
    });

    if (this.shotMode) applyShotScenario(this.shotMode, this.sim, this.world, this.actors, this.controls, this.hud);
    window.addEventListener('resize', () => this.handleResize());
    window.__TERRACE_GAME__ = this;

    this.lastTime = performance.now();
    this.elapsed = 12.4;
    this.frameCount = 0;
    this.tick(this.lastTime);
  }

  handleResize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }

  processSimulationEvents() {
    for (const ev of this.sim.drainEvents()) {
      if (ev.type === 'till') { this.audio.playTill(); this.actors.spawnBurst('till', ev.plot.x, ev.plot.y, ev.plot.z); }
      else if (ev.type === 'water') { this.audio.playWater(); this.actors.spawnBurst('water', ev.plot.x, ev.plot.y, ev.plot.z); }
      else if (ev.type === 'plant') { this.audio.playPlant(); this.actors.spawnBurst('plant', ev.plot.x, ev.plot.y, ev.plot.z); }
      else if (ev.type === 'harvest') {
        this.audio.playScytheHarvest();
        this.actors.spawnBurst('harvest', ev.plot.x, ev.plot.y, ev.plot.z);
        const label = Object.entries(ev.totals).map(([id, q]) => `+${q} ${CROP_CATALOG[id]?.shortName || id}`).join(' · ');
        this.hud.spawnWorldCallout(label, ev.plot.x, ev.plot.y + 1.85, ev.plot.z, 'gold');
      } else if (ev.type === 'artisan') {
        if (ev.ok && ev.action === 'collect') {
          this.audio.playCoinChime();
          this.actors.spawnBurst('harvest', ev.worldPos.x, ev.worldPos.y + 1, ev.worldPos.z);
          this.hud.spawnWorldCallout(`+${ev.qty} ${ev.itemName}`, ev.worldPos.x, ev.worldPos.y + 2.2, ev.worldPos.z, 'gold');
        } else if (ev.ok && ev.action === 'load') { this.audio.playWorkshopHum(); this.hud.showToast(`Crafting ${ev.outputName}...`); }
        else if (ev.reason) this.hud.showToast(ev.reason);
      } else if (ev.type === 'livestock' && ev.ok) {
        this.audio.playAnimalCall(ev.species);
        this.actors.spawnBurst('pet', ev.x, 0.6, ev.z);
        if (ev.action === 'collect') this.hud.spawnWorldCallout(`+${ev.qty} ${ev.itemName}`, ev.x, 1.5, ev.z, 'cream');
      } else if (ev.type === 'day_end') this.audio.playDayBell();
      else if (ev.type === 'toast') this.hud.showToast(ev.text);
    }
  }

  tick(now) {
    const rawDt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
    this.lastTime = now;
    const dt = this.freezeForShot ? 0 : rawDt;
    this.elapsed += dt;

    if (!this.freezeForShot) {
      this.controls.update(dt);
      this.sim.update(dt, this.elapsed);
      this.processSimulationEvents();
      this.audio.setRainAmbiance(this.sim.getWeather() === 'rain');
    }
    this.world.update(dt, this.elapsed, this.sim);
    this.actors.update(dt, this.elapsed, this.sim, this.controls.hoveredPlot);
    this.renderer.render(this.scene, this.camera);
    this.hud.renderAll(false);
    this.hud.updateWorldOverlays(dt, this.camera, window.innerWidth, window.innerHeight);

    if (++this.frameCount === 2) document.body.dataset.ready = 'true';
    requestAnimationFrame((t) => this.tick(t));
  }
}

new TerraceGameApp();
