import { LANDMARKS, WORLD_H, WORLD_W } from './farm-config.js';
import { getBasketCount, getTodayEvent, isTerraceUnlocked } from './farm-state.js';
import { getAimedPlots } from './farm-actions.js';
import {
  buildTerrainLayer,
  drawCypressTree,
  drawFarmhouse,
  drawFenceRun,
  drawHayTrough,
  drawHenCoop,
  drawOliveTree,
  drawPond,
  drawScarecrow,
  drawShippingCrate,
  drawStoneLantern,
  drawStoneWell,
  drawWindmillSails,
  drawWindmillTower,
} from './terrain-art.js';
import { drawCropOnPlot, drawSoilPlot } from './crop-sprites.js';
import { drawAimReticle, drawAnimal, drawFarmer, drawParticlesAndPopups } from './actor-renderer.js';

const LANTERN_POSITIONS = [
  [562, 270],
  [562, 578],
  [884, 576],
  [298, 584],
];

const TREES = [
  { type: 'cypress', x: 38, y: 204, scale: 1.05 },
  { type: 'cypress', x: 54, y: 274, scale: 0.92 },
  { type: 'olive', x: 46, y: 424, scale: 1.0 },
  { type: 'cypress', x: 34, y: 556, scale: 0.96 },
  { type: 'olive', x: 44, y: 694, scale: 0.92 },
  { type: 'olive', x: 544, y: 196, scale: 0.94 },
  { type: 'cypress', x: 960, y: 186, scale: 1.02 },
  { type: 'cypress', x: 996, y: 204, scale: 0.86 },
  { type: 'olive', x: 1178, y: 206, scale: 1.05 },
  { type: 'cypress', x: 1246, y: 266, scale: 0.95 },
  { type: 'olive', x: 1244, y: 636, scale: 0.98 },
  { type: 'cypress', x: 1196, y: 678, scale: 0.9 },
];

export class WorldRenderer {
  constructor() {
    this.cachedTerrain = null;
    this.cacheKey = '';
  }

  ensureTerrain(state) {
    const key = `${state.seasonIndex}:${state.upgrades.east_terrace ? 1 : 0}`;
    if (this.cacheKey !== key) {
      this.cachedTerrain = buildTerrainLayer(state.seasonIndex, state.upgrades.east_terrace);
      this.cacheKey = key;
    }
  }

  computeDuskFactor(state) {
    if (state.twilightOverride) return 0.92;
    if (state.dayClock < 0.62) return 0;
    return Math.min(1, (state.dayClock - 0.62) / 0.36);
  }

  render(ctx, state) {
    this.ensureTerrain(state);
    const time = state.worldTime;
    const today = getTodayEvent(state);
    const dusk = this.computeDuskFactor(state);
    const isRain = today.weather === 'rain';

    // 1. Pre-rendered painterly Tuscan terrain
    ctx.drawImage(this.cachedTerrain, 0, 0);

    // 2. Animated Irrigation Pond
    drawPond(ctx, time);

    // 3. Tilled & Watered Soil Plots
    for (const plot of state.plots) {
      if (!isTerraceUnlocked(state, plot.terrace)) continue;
      drawSoilPlot(ctx, plot, time);
    }

    // 4. Crisp Aimed Tile Reticle (1x1, 3x1 Copper Can, or 3x3 Gilded Scythe)
    const aimedPlots = getAimedPlots(state);
    drawAimReticle(ctx, state, aimedPlots, time);

    // 5. Y-Sorted Depth Objects (buildings, crops, farmer, animals, fences, trees, lanterns)
    const drawList = [];

    drawList.push({
      y: LANDMARKS.farmhouse.y + LANDMARKS.farmhouse.h,
      draw: () => drawFarmhouse(ctx, dusk, today.isFestival),
    });
    drawList.push({
      y: LANDMARKS.crate.y + LANDMARKS.crate.h,
      draw: () => drawShippingCrate(ctx, getBasketCount(state), state.crateBounce),
    });
    drawList.push({
      y: LANDMARKS.well.y + LANDMARKS.well.h,
      draw: () => drawStoneWell(ctx),
    });
    drawList.push({
      y: LANDMARKS.windmill.y + LANDMARKS.windmill.h,
      draw: () => drawWindmillTower(ctx, dusk, state.upgrades.preserves_mill, today.isFestival),
    });
    drawList.push({
      y: LANDMARKS.coop.y + LANDMARKS.coop.h,
      draw: () => drawHenCoop(ctx, dusk),
    });
    drawList.push({
      y: LANDMARKS.hayTrough.y + LANDMARKS.hayTrough.h,
      draw: () => drawHayTrough(ctx),
    });
    drawList.push({
      y: LANDMARKS.scarecrow.y,
      draw: () => drawScarecrow(ctx, time),
    });

    // Pasture front bottom fence rail
    const past = LANDMARKS.pasture;
    drawList.push({
      y: past.y + past.h,
      draw: () => drawFenceRun(ctx, past.x, past.y + past.h, past.x + past.w, past.y + past.h, true),
    });

    for (const [lx, ly] of LANTERN_POSITIONS) {
      drawList.push({
        y: ly,
        draw: () => drawStoneLantern(ctx, lx, ly, dusk),
      });
    }

    for (const t of TREES) {
      drawList.push({
        y: t.y,
        draw: () =>
          t.type === 'cypress'
            ? drawCypressTree(ctx, t.x, t.y, t.scale, time)
            : drawOliveTree(ctx, t.x, t.y, t.scale, time),
      });
    }

    for (const plot of state.plots) {
      if (!plot.cropId || !isTerraceUnlocked(state, plot.terrace)) continue;
      drawList.push({
        y: plot.y + 42,
        draw: () => drawCropOnPlot(ctx, plot, time),
      });
    }

    for (const animal of state.animals) {
      drawList.push({
        y: animal.y,
        draw: () => drawAnimal(ctx, animal, time),
      });
    }

    drawList.push({
      y: state.farmer.y,
      draw: () => drawFarmer(ctx, state, time),
    });

    drawList.sort((a, b) => a.y - b.y);
    for (const item of drawList) item.draw();

    // 6. Rotating Windmill Sails (always cleanly above the mill tower)
    drawWindmillSails(ctx, state.millAngle, state.upgrades.preserves_mill);

    // 7. Gentle Chimney Smoke Wisps
    for (const s of state.smokeWisps) {
      const alpha = Math.max(0, (s.life / s.maxLife) * 0.42);
      ctx.fillStyle = `rgba(255, 250, 240, ${alpha})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 8. Rain Weather Pass
    if (isRain) {
      ctx.fillStyle = 'rgba(54, 88, 114, 0.14)';
      ctx.fillRect(0, 0, WORLD_W, WORLD_H);
      ctx.strokeStyle = 'rgba(205, 238, 252, 0.56)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (const r of state.rainDrops) {
        ctx.moveTo(r.x, r.y);
        ctx.lineTo(r.x - r.len * 0.24, r.y + r.len);
      }
      ctx.stroke();
    }

    // 9. Morning Sunbeams / Golden-Hour / Cozy Twilight Atmosphere & Lantern Glows
    this.renderAtmosphere(ctx, state, dusk, time);

    // 10. Particles & Floating Popups (crisp above lighting)
    drawParticlesAndPopups(ctx, state);
  }

  renderAtmosphere(ctx, state, dusk, time) {
    // Subtle drifting sunlit pollen motes during bright daylight
    if (dusk < 0.35) {
      ctx.save();
      for (let i = 0; i < 16; i++) {
        const px = ((i * 97 + time * (10 + (i % 4) * 3)) % (WORLD_W - 60)) + 30;
        const py = 160 + ((i * 71) % 510) + Math.sin(time * 1.4 + i) * 14;
        ctx.fillStyle = 'rgba(255, 250, 214, 0.45)';
        ctx.beginPath();
        ctx.arc(px, py, 2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    if (dusk <= 0.02) return;

    // Warm golden-hour -> amber-twilight sky & meadow wash
    const goldenPeak = Math.sin(Math.min(1, dusk * 1.15) * Math.PI);
    if (goldenPeak > 0.02) {
      ctx.fillStyle = `rgba(236, 134, 46, ${goldenPeak * 0.18})`;
      ctx.fillRect(0, 0, WORLD_W, WORLD_H);
    }

    if (dusk > 0.35) {
      const nightAmt = (dusk - 0.35) / 0.65;
      const twGrad = ctx.createLinearGradient(0, 0, 0, WORLD_H);
      twGrad.addColorStop(0, `rgba(56, 36, 88, ${nightAmt * 0.48})`);
      twGrad.addColorStop(0.26, `rgba(176, 86, 46, ${nightAmt * 0.32})`);
      twGrad.addColorStop(0.6, `rgba(92, 48, 52, ${nightAmt * 0.24})`);
      twGrad.addColorStop(1, `rgba(30, 26, 58, ${nightAmt * 0.42})`);
      ctx.fillStyle = twGrad;
      ctx.fillRect(0, 0, WORLD_W, WORLD_H);

      // Warm glowing lantern pools around farmhouse, windmill, coop & garden lanterns!
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const glowSources = [
        [LANDMARKS.farmhouse.doorX + 26, LANDMARKS.farmhouse.y + LANDMARKS.farmhouse.h - 32, 92],
        [LANDMARKS.farmhouse.x + 49, LANDMARKS.farmhouse.y + 96, 68],
        [LANDMARKS.farmhouse.x + LANDMARKS.farmhouse.w - 49, LANDMARKS.farmhouse.y + 96, 68],
        [LANDMARKS.windmill.hubX, LANDMARKS.windmill.y + 92, 82],
        [LANDMARKS.coop.x + 75, LANDMARKS.coop.y + 55, 58],
        ...LANTERN_POSITIONS.map(([lx, ly]) => [lx, ly - 22, 72]),
      ];

      for (const [gx, gy, gr] of glowSources) {
        const g = ctx.createRadialGradient(gx, gy, 4, gx, gy, gr);
        g.addColorStop(0, `rgba(255, 212, 102, ${nightAmt * 0.52})`);
        g.addColorStop(0.5, `rgba(255, 162, 64, ${nightAmt * 0.22})`);
        g.addColorStop(1, 'rgba(255, 140, 40, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(gx, gy, gr, 0, Math.PI * 2);
        ctx.fill();
      }

      // Gently drifting golden twilight fireflies!
      for (const ff of state.fireflies) {
        const fx = ff.x + Math.cos(time * ff.speed + ff.phase) * ff.radius;
        const fy = ff.y + Math.sin(time * ff.speed * 1.3 + ff.phase) * (ff.radius * 0.65);
        const blink = 0.35 + 0.65 * Math.max(0, Math.sin(time * 3.1 + ff.phase * 2));
        const fg = ctx.createRadialGradient(fx, fy, 1, fx, fy, 12);
        fg.addColorStop(0, `rgba(255, 245, 148, ${nightAmt * blink * 0.95})`);
        fg.addColorStop(0.5, `rgba(246, 206, 78, ${nightAmt * blink * 0.4})`);
        fg.addColorStop(1, 'rgba(246, 206, 78, 0)');
        ctx.fillStyle = fg;
        ctx.beginPath();
        ctx.arc(fx, fy, 12, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }
}
