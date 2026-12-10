// Terrace of the Golden Mill — Application Bootstrap & Main 3D Simulation Loop

import * as THREE from 'three';
import { ARTISAN_RECIPES, CROP_CATALOG } from './season-catalog.js';
import { FarmSimulation } from './farm-simulation.js';
import { ValleyWorld3D } from './valley-world-3d.js';
import { CropsAndFarmer3D } from './crops-farmer-3d.js';
import { ControlsAndCamera } from './controls-camera.js';
import { PastoralAudioEngine } from './pastoral-audio.js';
import { HudController } from './hud-panels.js';

export class TerraceGameApp {
  constructor() {
    this.canvas = document.getElementById('viewport-3d');

    this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.1;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(38, window.innerWidth / window.innerHeight, 0.5, 160);
    this.camera.position.set(0.4, 11.4, 21.6);
    this.camera.lookAt(-0.2, 2.25, -1.8);

    this.sim = new FarmSimulation();
    this.audio = new PastoralAudioEngine();
    this.world = new ValleyWorld3D(this.scene);
    this.actors = new CropsAndFarmer3D(this.scene);

    this.hud = new HudController(this.sim, {
      onAudioUnlock: () => this.audio.unlock(),
      onToggleMute: () => {
        const muted = this.audio.toggleMute();
        this.hud.showToast(muted ? 'Audio muted' : 'Pastoral audio enabled');
        return muted;
      },
    });

    this.controls = new ControlsAndCamera(this.canvas, this.camera, this.scene, this.sim, {
      onAudioUnlock: () => this.audio.unlock(),
      onToggleMute: () => {
        this.hud.muted = this.audio.toggleMute();
        this.hud.showToast(this.hud.muted ? 'Audio muted' : 'Pastoral audio enabled');
        this.hud.renderAll(true);
      },
      onUiChange: () => this.hud.renderAll(true),
      onActionResult: () => this.hud.renderAll(true),
    });

    window.addEventListener('resize', () => this.handleResize());
    this.lastTime = performance.now();
    this.elapsed = 0;
    this.tick(this.lastTime);
  }

  handleResize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }

  processSimulationEvents() {
    const f = this.sim.farmer;
    for (const ev of this.sim.drainEvents()) {
      if (ev.type === 'till') { this.audio.playTill(); this.actors.spawnBurst('till', ev.plot.x, ev.plot.y, ev.plot.z); }
      else if (ev.type === 'water') { this.audio.playWater(); this.actors.spawnBurst('water', ev.plot.x, ev.plot.y, ev.plot.z); }
      else if (ev.type === 'plant') { this.audio.playPlant(); this.actors.spawnBurst('plant', ev.plot.x, ev.plot.y, ev.plot.z); }
      else if (ev.type === 'harvest') {
        this.audio.playScytheHarvest();
        this.actors.spawnBurst('harvest', ev.plot.x, ev.plot.y, ev.plot.z);
        const lbl = Object.entries(ev.totals).map(([id, q]) => `+${q} ${CROP_CATALOG[id]?.shortName || id}`).join(' · ');
        this.hud.spawnWorldCallout(lbl, ev.plot.x, ev.plot.y + 2.0, ev.plot.z, 'gold');
      } else if (ev.type === 'artisan') {
        if (ev.ok && ev.action === 'collect') {
          this.audio.playCoinChime();
          this.actors.spawnBurst('harvest', ev.worldPos.x, ev.worldPos.y + 1, ev.worldPos.z);
          this.hud.spawnWorldCallout(`+${ev.qty} ${ev.itemName}`, ev.worldPos.x, ev.worldPos.y + 2.2, ev.worldPos.z, 'gold');
        } else if (ev.ok && ev.action === 'load') { this.audio.playWorkshopHum(); this.hud.showToast(`Crafting ${ev.outputName}...`); }
        else if (ev.reason) this.hud.showToast(ev.reason);
      } else if (ev.type === 'artisan_ready') {
        const r = ARTISAN_RECIPES[ev.stationId];
        this.audio.playWorkshopReady();
        if (r) this.hud.showToast(`${r.name}: ${r.outputName} Ready!`);
      } else if (ev.type === 'livestock' && ev.ok) {
        this.audio.playAnimalCall(ev.species);
        this.actors.spawnBurst('pet', ev.x, 0.6, ev.z);
        if (ev.action === 'collect') this.hud.spawnWorldCallout(`+${ev.qty} ${ev.itemName}`, ev.x, 1.5, ev.z, 'cream');
      } else if (ev.type === 'sell') {
        this.audio.playCoinChime();
        this.actors.spawnBurst('sell', ev.x ?? -9.4, ev.y ?? 1.0, ev.z ?? 5.2);
        this.hud.spawnWorldCallout(`+${ev.earned}g`, ev.x ?? -9.4, (ev.y ?? 1.0) + 1.1, ev.z ?? 5.2, 'gold');
        this.hud.showToast(`Shipped harvest for +${ev.earned}g!`);
      } else if (ev.type === 'purchase') { this.audio.playCoinChime(); this.hud.showToast(`${ev.label} (-${ev.cost}g)`); }
      else if (ev.type === 'upgrade') {
        this.audio.playScytheHarvest();
        this.actors.spawnBurst('sell', f.x, f.y + 0.8, f.z);
        this.hud.spawnWorldCallout(`Built ${ev.name}!`, f.x, f.y + 2.2, f.z, 'gold');
        this.hud.showToast(`${ev.name} built on your valley terrace!`);
      } else if (ev.type === 'order_complete') {
        this.audio.playCoinChime();
        this.actors.spawnBurst('sell', f.x, f.y + 0.8, f.z);
        this.hud.spawnWorldCallout(`+${ev.order.rewardGold}g · ${ev.order.title}`, f.x, f.y + 2.2, f.z, 'gold');
        this.hud.showToast(`Order fulfilled: +${ev.order.rewardGold}g!`);
      } else if (ev.type === 'day_end') this.audio.playDayBell();
      else if (ev.type === 'toast') this.hud.showToast(ev.text);
    }
  }

  tick(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
    this.lastTime = now;
    this.elapsed += dt;

    this.controls.update(dt);
    this.sim.update(dt, this.elapsed);
    this.processSimulationEvents();
    this.audio.setRainAmbiance(this.sim.getWeather() === 'rain');

    this.world.update(dt, this.elapsed, this.sim);
    this.actors.update(dt, this.elapsed, this.sim, this.controls.hoveredPlot);
    this.renderer.render(this.scene, this.camera);
    this.hud.renderAll(false);
    this.hud.updateWorldOverlays(dt, this.camera, window.innerWidth, window.innerHeight);

    requestAnimationFrame((t) => this.tick(t));
  }
}

new TerraceGameApp();
