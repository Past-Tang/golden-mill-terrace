import { LANDMARKS, WORLD_H, WORLD_W } from './farm-config.js';
import { getBasketCount, getTodayEvent, isTerraceUnlocked } from './farm-state.js';
import { getAimedPlots } from './farm-actions.js';
import { createSeasonTextures, drawGodRays, ellipse } from './procedural-textures.js';
import {
  buildTerrainLayer,
  drawBeehives,
  drawCypressTree,
  drawFarmhouse,
  drawFenceRun,
  drawHayTrough,
  drawHenCoop,
  drawOliveTree,
  drawPond,
  drawPreservesAnnex,
  drawScarecrow,
  drawShippingCrate,
  drawSprinkler,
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
  { type: 'olive', x: 44, y: 424, scale: 1.02, accent: true },
  { type: 'cypress', x: 34, y: 556, scale: 0.96 },
  { type: 'olive', x: 44, y: 694, scale: 0.94 },
  { type: 'olive', x: 540, y: 196, scale: 0.96, accent: true },
  { type: 'cypress', x: 960, y: 186, scale: 1.02 },
  { type: 'cypress', x: 996, y: 204, scale: 0.86 },
  { type: 'olive', x: 1178, y: 206, scale: 1.08, accent: true },
  { type: 'cypress', x: 1246, y: 266, scale: 0.95 },
  { type: 'olive', x: 1244, y: 636, scale: 1.0, accent: true },
  { type: 'cypress', x: 1196, y: 678, scale: 0.9 },
];

export class WorldRenderer {
  constructor() {
    this.cachedTerrain = null;
    this.textures = null;
    this.texSeason = -1;
    this.cacheKey = '';
  }

  ensureTerrain(ctx, state) {
    if (this.texSeason !== state.seasonIndex) {
      this.textures = createSeasonTextures(ctx, state.seasonIndex);
      this.texSeason = state.seasonIndex;
      this.cacheKey = '';
    }
    const key = `${state.seasonIndex}:${state.upgrades.east_terrace ? 1 : 0}`;
    if (this.cacheKey !== key) {
      this.cachedTerrain = buildTerrainLayer(state.seasonIndex, state.upgrades.east_terrace, this.textures);
      this.cacheKey = key;
    }
  }

  computeDuskFactor(state) {
    if (state.twilightOverride) return 0.92;
    if (state.dayClock < 0.62) return 0;
    return Math.min(1, (state.dayClock - 0.62) / 0.36);
  }

  render(ctx, state) {
    this.ensureTerrain(ctx, state);
    const time = state.worldTime;
    const today = getTodayEvent(state);
    const dusk = this.computeDuskFactor(state);
    const isRain = today.weather === 'rain';

    // 1. Hand-painted gouache terrain & flagstones
    ctx.drawImage(this.cachedTerrain, 0, 0);

    // 2. Animated Irrigation Pond
    drawPond(ctx, time);

    // 3. Connected Continuous Furrowed Soil Beds
    for (const plot of state.plots) {
      if (!isTerraceUnlocked(state, plot.terrace)) continue;
      drawSoilPlot(ctx, plot, state.plotMap, this.textures, time);
    }

    // 4. Crisp Aimed Tile Reticle
    drawAimReticle(ctx, state, getAimedPlots(state), time);

    // 5. Y-Sorted 2.5D Depth Layer
    const drawList = [
      { y: LANDMARKS.farmhouse.y + LANDMARKS.farmhouse.h, draw: () => drawFarmhouse(ctx, dusk, today.isFestival, this.textures) },
      { y: LANDMARKS.crate.y + LANDMARKS.crate.h, draw: () => drawShippingCrate(ctx, getBasketCount(state), state.crateBounce) },
      { y: LANDMARKS.well.y + LANDMARKS.well.h, draw: () => drawStoneWell(ctx, this.textures) },
      { y: LANDMARKS.windmill.y + LANDMARKS.windmill.h, draw: () => drawWindmillTower(ctx, dusk, state.upgrades.preserves_mill, today.isFestival, this.textures) },
      { y: LANDMARKS.millAnnex.y + LANDMARKS.millAnnex.h, draw: () => drawPreservesAnnex(ctx, state, time) },
      { y: LANDMARKS.coop.y + LANDMARKS.coop.h, draw: () => drawHenCoop(ctx, dusk, this.textures) },
      { y: LANDMARKS.hayTrough.y + LANDMARKS.hayTrough.h, draw: () => drawHayTrough(ctx) },
      { y: LANDMARKS.scarecrow.y, draw: () => drawScarecrow(ctx, time) },
      { y: 636, draw: () => drawBeehives(ctx, state, time) },
      {
        y: LANDMARKS.pasture.y + LANDMARKS.pasture.h,
        draw: () => drawFenceRun(ctx, LANDMARKS.pasture.x, LANDMARKS.pasture.y + LANDMARKS.pasture.h, LANDMARKS.pasture.x + LANDMARKS.pasture.w, LANDMARKS.pasture.y + LANDMARKS.pasture.h, true),
      },
      { y: state.farmer.y, draw: () => drawFarmer(ctx, state, time) },
    ];

    if (state.upgrades.sprinklers) {
      for (const sp of LANDMARKS.sprinklers) {
        if (!isTerraceUnlocked(state, sp.terrace)) continue;
        drawList.push({ y: sp.y + 18, draw: () => drawSprinkler(ctx, sp.x, sp.y, state.sprinklerPhase, !isRain) });
      }
    }

    for (const [lx, ly] of LANTERN_POSITIONS) drawList.push({ y: ly, draw: () => drawStoneLantern(ctx, lx, ly, dusk) });
    for (const t of TREES) {
      drawList.push({
        y: t.y,
        draw: () =>
          t.type === 'cypress'
            ? drawCypressTree(ctx, t.x, t.y, t.scale, time, state.seasonIndex)
            : drawOliveTree(ctx, t.x, t.y, t.scale, time, this.textures.theme, t.accent),
      });
    }
    for (const plot of state.plots) {
      if (!plot.cropId || !isTerraceUnlocked(state, plot.terrace)) continue;
      drawList.push({ y: plot.y + 42, draw: () => drawCropOnPlot(ctx, plot, time) });
    }
    for (const animal of state.animals) drawList.push({ y: animal.y, draw: () => drawAnimal(ctx, animal, time) });

    drawList.sort((a, b) => a.y - b.y);
    for (const item of drawList) item.draw();

    // 6. Rotating Windmill Sails
    drawWindmillSails(ctx, state.millAngle, state.upgrades.preserves_mill);

    // 7. Chimney & Preserves Cauldron Steam Wisps
    for (const s of state.smokeWisps) {
      const alpha = Math.max(0, (s.life / s.maxLife) * 0.44);
      ctx.fillStyle = `rgba(${s.color || '255,250,240'}, ${alpha})`;
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
    }

    // 8. Seasonal Drifting Blossoms / Summer Sun-Motes / Autumn Crimson Maple Leaves!
    this.renderSeasonalDrifters(ctx, state, dusk, time);

    // 9. Rain Weather Streaks & Ground Puddle Ripples
    if (isRain) {
      ctx.fillStyle = state.seasonIndex === 2 ? 'rgba(64, 58, 78, 0.2)' : 'rgba(46, 78, 108, 0.18)';
      ctx.fillRect(0, 0, WORLD_W, WORLD_H);
      ctx.strokeStyle = 'rgba(216, 244, 255, 0.62)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (const r of state.rainDrops) {
        ctx.moveTo(r.x, r.y);
        ctx.lineTo(r.x - r.len * 0.25, r.y + r.len);
      }
      ctx.stroke();

      ctx.strokeStyle = 'rgba(210, 242, 255, 0.5)';
      ctx.lineWidth = 1.4;
      for (const rp of state.ripples) {
        ctx.globalAlpha = (1 - rp.t) * 0.65;
        ctx.beginPath();
        ctx.ellipse(rp.x, rp.y, 4 + rp.t * 14, 1.8 + rp.t * 6, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }

    // 10. Volumetric Golden God-Rays & Twilight Lantern Glows + Fireflies
    drawGodRays(ctx, this.textures.theme, dusk, isRain);
    this.renderAtmosphere(ctx, state, dusk, time);

    // 11. Particles & Floating Popups
    drawParticlesAndPopups(ctx, state);
  }

  renderSeasonalDrifters(ctx, state, dusk, time) {
    if (dusk > 0.6) return;
    ctx.save();
    for (let i = 0; i < state.drifters.length; i++) {
      const d = state.drifters[i];
      if (state.seasonIndex === 0) {
        // Spring cherry/almond blossom petals
        ellipse(ctx, d.x, d.y, d.size, d.size * 0.55, i % 2 === 0 ? 'rgba(255, 224, 234, 0.85)' : 'rgba(255, 250, 232, 0.82)', time * 1.8 + d.phase);
      } else if (state.seasonIndex === 1) {
        // Summer sunlit pollen motes
        ellipse(ctx, d.x, d.y, d.size * 0.6, d.size * 0.6, 'rgba(255, 248, 196, 0.62)');
      } else {
        // Autumn crimson & amber maple leaves!
        const leafCol = i % 3 === 0 ? '#DC4626' : i % 3 === 1 ? '#EE8A2B' : '#F6C23E';
        ellipse(ctx, d.x, d.y, d.size * 1.25, d.size * 0.72, leafCol, Math.sin(time * 2 + d.phase) * 1.4);
      }
    }
    ctx.restore();
  }

  renderAtmosphere(ctx, state, dusk, time) {
    if (dusk <= 0.02) return;
    const goldenPeak = Math.sin(Math.min(1, dusk * 1.15) * Math.PI);
    if (goldenPeak > 0.02) {
      ctx.fillStyle = `rgba(236, 134, 46, ${goldenPeak * 0.19})`;
      ctx.fillRect(0, 0, WORLD_W, WORLD_H);
    }
    if (dusk > 0.35) {
      const nightAmt = (dusk - 0.35) / 0.65;
      const twGrad = ctx.createLinearGradient(0, 0, 0, WORLD_H);
      twGrad.addColorStop(0, `rgba(42, 30, 82, ${nightAmt * 0.54})`);
      twGrad.addColorStop(0.28, `rgba(176, 82, 42, ${nightAmt * 0.32})`);
      twGrad.addColorStop(0.62, `rgba(74, 44, 62, ${nightAmt * 0.28})`);
      twGrad.addColorStop(1, `rgba(24, 22, 56, ${nightAmt * 0.48})`);
      ctx.fillStyle = twGrad;
      ctx.fillRect(0, 0, WORLD_W, WORLD_H);

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const glowSources = [
        [LANDMARKS.farmhouse.doorX + 26, LANDMARKS.farmhouse.y + LANDMARKS.farmhouse.h - 32, 96],
        [LANDMARKS.farmhouse.x + 49, LANDMARKS.farmhouse.y + 96, 70],
        [LANDMARKS.farmhouse.x + LANDMARKS.farmhouse.w - 49, LANDMARKS.farmhouse.y + 96, 70],
        [LANDMARKS.windmill.hubX, LANDMARKS.windmill.y + 92, 86],
        [LANDMARKS.coop.x + 75, LANDMARKS.coop.y + 55, 62],
        ...LANTERN_POSITIONS.map(([lx, ly]) => [lx, ly - 22, 76]),
      ];
      if (state.upgrades.preserves_mill) {
        glowSources.push([LANDMARKS.millAnnex.x + 42, LANDMARKS.millAnnex.y + 48, 72]);
      }

      for (const [gx, gy, gr] of glowSources) {
        const g = ctx.createRadialGradient(gx, gy, 4, gx, gy, gr);
        g.addColorStop(0, `rgba(255, 212, 102, ${nightAmt * 0.56})`);
        g.addColorStop(0.5, `rgba(255, 162, 64, ${nightAmt * 0.24})`);
        g.addColorStop(1, 'rgba(255, 140, 40, 0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(gx, gy, gr, 0, Math.PI * 2); ctx.fill();
      }

      for (const ff of state.fireflies) {
        const fx = ff.x + Math.cos(time * ff.speed + ff.phase) * ff.radius;
        const fy = ff.y + Math.sin(time * ff.speed * 1.3 + ff.phase) * (ff.radius * 0.65);
        const blink = 0.35 + 0.65 * Math.max(0, Math.sin(time * 3.1 + ff.phase * 2));
        const fg = ctx.createRadialGradient(fx, fy, 1, fx, fy, 13);
        fg.addColorStop(0, `rgba(255, 245, 148, ${nightAmt * blink * 0.96})`);
        fg.addColorStop(0.5, `rgba(246, 206, 78, ${nightAmt * blink * 0.42})`);
        fg.addColorStop(1, 'rgba(246, 206, 78, 0)');
        ctx.fillStyle = fg;
        ctx.beginPath(); ctx.arc(fx, fy, 13, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }
  }
}
