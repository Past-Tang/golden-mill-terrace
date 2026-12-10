import { WORLD_H, WORLD_W } from './farm-config.js';
import { createInitialState } from './farm-state.js';
import { updateSimulation } from './farm-actions.js';
import { WorldRenderer } from './world-renderer.js';
import { PastoralAudio } from './audio-synth.js';
import { HudUI } from './hud-ui.js';
import { bindControls } from './input-controls.js';

function boot() {
  const canvas = document.getElementById('farm-canvas');
  const hudRoot = document.getElementById('hud-root');
  if (!canvas || !hudRoot) return;

  const ctx = canvas.getContext('2d');
  const state = createInitialState();
  const audio = new PastoralAudio();
  const renderer = new WorldRenderer();
  const hud = new HudUI(hudRoot, state, audio);

  function resizeCanvas() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = WORLD_W * dpr;
    canvas.height = WORLD_H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);
  bindControls(canvas, state, audio, hud);

  let lastTime = performance.now();
  let hudAccum = 0;

  function frame(now) {
    const rawDt = (now - lastTime) / 1000;
    lastTime = now;
    const dt = Math.min(0.05, Math.max(0.001, rawDt));

    updateSimulation(state, dt, audio);
    renderer.render(ctx, state);

    hudAccum += dt;
    if (hudAccum >= 0.12) {
      hudAccum = 0;
      hud.sync(false);
    }

    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
}

boot();
