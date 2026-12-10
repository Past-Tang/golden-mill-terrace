import {
  ALL_GOODS_ORDER,
  ANIMAL_GOODS,
  CROP_ORDER,
  CROPS,
  DAY_REAL_SECONDS,
  DAYS_PER_SEASON,
  LANDMARKS,
  SEASONS,
  TERRACE_BY_ID,
  TERRACES,
  TILE,
  UPGRADES,
  WORLD_H,
  WORLD_W,
  buildSeasonCalendar,
  computePlotStage,
} from './farm-config.js';
import {
  countAnimals,
  createAnimal,
  getBasketCount,
  getItemSellPrice,
  getPlotAtWorld,
  getPlotByGrid,
  getTodayEvent,
  isTerraceUnlocked,
} from './farm-state.js';

const FARMER_SPEED = 228;
const FARMER_REACH = 138;

export function showToast(state, text, duration = 2.4) {
  state.toast.text = text;
  state.toast.timer = duration;
}

export function spawnPopup(state, x, y, text, color = '#FFF5D6', size = 15) {
  let py = y;
  for (const existing of state.popups) {
    if (Math.abs(existing.x - x) < 120 && Math.abs(existing.y - py) < 22) {
      py = existing.y - 24;
    }
  }
  state.popups.push({
    x,
    y: py,
    vy: -42,
    text,
    color,
    size,
    life: 1.25,
    maxLife: 1.25,
  });
}

export function spawnBurst(state, x, y, kind, count = 10, color = '#E7B634') {
  for (let i = 0; i < count; i++) {
    const a = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
    const spd = kind === 'water' ? 55 + Math.random() * 80 : 38 + Math.random() * 88;
    state.particles.push({
      x: x + (Math.random() - 0.5) * 14,
      y: y + (Math.random() - 0.5) * 12,
      vx: Math.cos(a) * spd,
      vy: Math.sin(a) * spd - (kind === 'water' ? 68 : 44),
      gravity: kind === 'heart' ? -18 : kind === 'coin' ? 140 : 210,
      size: kind === 'coin' ? 5 : kind === 'water' ? 3.5 + Math.random() * 2.5 : 3 + Math.random() * 3,
      color,
      kind,
      life: 0.45 + Math.random() * 0.38,
      maxLife: 0.85,
    });
  }
}

function getCollisionBoxes(state) {
  const boxes = [
    { x: LANDMARKS.farmhouse.x + 8, y: LANDMARKS.farmhouse.y + 30, w: LANDMARKS.farmhouse.w - 16, h: LANDMARKS.farmhouse.h - 32 },
    { x: LANDMARKS.crate.x + 4, y: LANDMARKS.crate.y + 8, w: LANDMARKS.crate.w - 8, h: LANDMARKS.crate.h - 12 },
    { x: LANDMARKS.well.x + 6, y: LANDMARKS.well.y + 10, w: LANDMARKS.well.w - 12, h: LANDMARKS.well.h - 14 },
    { x: LANDMARKS.windmill.x + 20, y: LANDMARKS.windmill.y + 44, w: LANDMARKS.windmill.w - 40, h: LANDMARKS.windmill.h - 46 },
    { x: LANDMARKS.pond.x + 8, y: LANDMARKS.pond.y + 12, w: LANDMARKS.pond.w - 22, h: LANDMARKS.pond.h - 18 },
    { x: LANDMARKS.coop.x + 8, y: LANDMARKS.coop.y + 18, w: LANDMARKS.coop.w - 16, h: LANDMARKS.coop.h - 20 },
    { x: LANDMARKS.hayTrough.x + 4, y: LANDMARKS.hayTrough.y + 6, w: LANDMARKS.hayTrough.w - 8, h: LANDMARKS.hayTrough.h - 10 },
  ];

  // Pasture fences (leaving the west gate open at y: 396..472)
  const p = LANDMARKS.pasture;
  boxes.push({ x: p.x - 6, y: p.y - 6, w: 12, h: p.gateY1 - p.y + 6 });
  boxes.push({ x: p.x - 6, y: p.gateY2, w: 12, h: p.y + p.h - p.gateY2 + 6 });
  boxes.push({ x: p.x, y: p.y - 6, w: p.w, h: 12 });
  boxes.push({ x: p.x, y: p.y + p.h - 6, w: p.w, h: 12 });
  boxes.push({ x: p.x + p.w - 6, y: p.y, w: 12, h: p.h });

  if (!state.upgrades.east_terrace) {
    const east = TERRACES[1];
    boxes.push({
      x: east.originX - 10,
      y: east.originY - 10,
      w: east.cols * TILE + 20,
      h: east.rows * TILE + 20,
    });
  }

  return boxes;
}

function resolveMovement(state, nx, ny) {
  const r = 14;
  let x = Math.max(56, Math.min(WORLD_W - 56, nx));
  let y = Math.max(146, Math.min(WORLD_H - 96, ny));
  const boxes = getCollisionBoxes(state);

  for (const b of boxes) {
    const cx = Math.max(b.x, Math.min(x, b.x + b.w));
    const cy = Math.max(b.y, Math.min(y, b.y + b.h));
    const dx = x - cx;
    const dy = y - cy;
    const d2 = dx * dx + dy * dy;
    if (d2 < r * r) {
      const dist = Math.sqrt(d2) || 0.001;
      const push = r - dist;
      x += (dx / dist) * push;
      y += (dy / dist) * push;
    }
  }
  return { x, y };
}

export function getAimedPlots(state, overrideWorld = null) {
  const f = state.farmer;
  let tx = f.x + f.facingX * TILE;
  let ty = f.y + f.facingY * TILE;

  if (overrideWorld) {
    tx = overrideWorld.x;
    ty = overrideWorld.y;
  } else if (state.input.mouseActive) {
    const dx = state.input.mouseX - f.x;
    const dy = state.input.mouseY - f.y;
    const dist = Math.hypot(dx, dy);
    if (dist <= FARMER_REACH) {
      tx = state.input.mouseX;
      ty = state.input.mouseY;
    } else if (dist > 4) {
      tx = f.x + (dx / dist) * TILE * 1.1;
      ty = f.y + (dy / dist) * TILE * 1.1;
    }
  }

  const center = getPlotAtWorld(state, tx, ty);
  if (!center) return [];

  if (f.tool === 'water' && state.upgrades.copper_can) {
    const plots = [center];
    const dx = center.cx - f.x;
    const dy = center.cy - f.y;
    const useDelta = Math.hypot(dx, dy) >= 12;
    const dirX = useDelta ? dx : f.facingX;
    const dirY = useDelta ? dy : f.facingY;
    const dirCol = Math.abs(dirX) >= Math.abs(dirY) ? Math.sign(dirX || 1) : 0;
    const dirRow = dirCol === 0 ? Math.sign(dirY || 1) : 0;
    for (let step = 1; step <= 2; step++) {
      const p = getPlotByGrid(state, center.terrace, center.col + dirCol * step, center.row + dirRow * step);
      if (p) plots.push(p);
    }
    return plots;
  }

  if (f.tool === 'scythe' && state.upgrades.gilded_scythe) {
    const plots = [center];
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (dr === 0 && dc === 0) continue;
        const p = getPlotByGrid(state, center.terrace, center.col + dc, center.row + dr);
        if (p) plots.push(p);
      }
    }
    return plots;
  }

  return [center];
}

export function findAnimalAt(state, wx, wy, radius = 34) {
  let best = null;
  let bestDist = radius;
  for (const a of state.animals) {
    const d = Math.hypot(a.x - wx, a.y - wy);
    if (d < bestDist) {
      bestDist = d;
      best = a;
    }
  }
  return best;
}

export function findNearbyReadyAnimal(state, radius = 74) {
  let best = null;
  let bestDist = radius;
  for (const a of state.animals) {
    if (!a.ready) continue;
    const d = Math.hypot(a.x - state.farmer.x, a.y - state.farmer.y);
    if (d < bestDist) {
      bestDist = d;
      best = a;
    }
  }
  return best;
}

export function collectAnimalProduce(state, animal, audio) {
  if (!animal || !animal.ready) return false;
  const goodId = animal.type === 'hen' ? 'egg' : 'wool';
  const good = ANIMAL_GOODS[goodId];
  animal.ready = false;
  animal.daysSinceProduce = 0;
  animal.happyTimer = 1.4;
  state.basket[goodId] = (state.basket[goodId] ?? 0) + 1;
  state.tutorialActions++;

  spawnBurst(state, animal.x, animal.y - 12, 'heart', 8, goodId === 'egg' ? '#FFE27A' : '#FFF6DC');
  spawnPopup(state, animal.x, animal.y - 26, `+1 ${good.shortName}`, '#FFF4C2', 15);
  if (audio) audio.playAnimal(animal.type);
  return true;
}

export function refillWateringCan(state, audio) {
  const wasFull = state.water >= state.maxWater;
  state.water = state.maxWater;
  let energyGain = 0;
  if (!state.wellRestedToday && state.energy < state.maxEnergy) {
    state.wellRestedToday = true;
    energyGain = Math.min(20, state.maxEnergy - state.energy);
    state.energy += energyGain;
  }
  spawnBurst(state, state.farmer.x, state.farmer.y - 8, 'water', 14, '#7CE0F4');
  const msg = energyGain > 0 ? `Water Full · +${energyGain} Stamina` : wasFull ? 'Water Can Full' : 'Water Can Refilled!';
  spawnPopup(state, state.farmer.x, state.farmer.y - 30, msg, '#BCEEFF', 14);
  if (audio) audio.playWater();
  return true;
}

export function shipBasket(state, audio, silentWhenEmpty = false) {
  const count = getBasketCount(state);
  if (count === 0) {
    if (!silentWhenEmpty) showToast(state, 'Harvest Basket is empty — reap crops or gather eggs/fleece first!');
    return 0;
  }

  const today = getTodayEvent(state);
  let earned = 0;

  for (const id of ALL_GOODS_ORDER) {
    const qty = state.basket[id] ?? 0;
    if (qty <= 0) continue;
    const unitPrice = getItemSellPrice(state, id);
    const lineGold = qty * unitPrice;
    earned += lineGold;

    if (!state.dayLedger.items[id]) {
      state.dayLedger.items[id] = { count: 0, totalGold: 0, boomed: today.boomCrop === id };
    }
    state.dayLedger.items[id].count += qty;
    state.dayLedger.items[id].totalGold += lineGold;
    state.basket[id] = 0;
  }

  state.coins += earned;
  state.lifetimeEarned += earned;
  state.dayLedger.totalGold += earned;
  if (today.isFestival) state.dayLedger.festivalBonusApplied = true;
  if (state.upgrades.preserves_mill) state.dayLedger.millBonusApplied = true;
  state.crateBounce = 1.0;
  state.tutorialActions++;

  spawnBurst(state, LANDMARKS.crate.interactX, LANDMARKS.crate.y + 18, 'coin', 16, '#FFD24C');
  spawnPopup(state, LANDMARKS.crate.interactX, LANDMARKS.crate.y - 6, `+${earned}g Shipped!`, '#FFE169', 18);
  if (audio) audio.playCoin();
  return earned;
}

export function buySeed(state, cropId, qty, audio) {
  const crop = CROPS[cropId];
  if (!crop) return false;
  const totalCost = crop.seedCost * qty;
  if (state.coins < totalCost) {
    showToast(state, `Need ${totalCost}g for ${qty}× ${crop.name} seeds.`);
    return false;
  }
  state.coins -= totalCost;
  state.seeds[cropId] = (state.seeds[cropId] ?? 0) + qty;
  state.farmer.selectedSeed = cropId;
  state.farmer.tool = 'seed';
  spawnPopup(state, state.farmer.x, state.farmer.y - 32, `+${qty} ${crop.shortName} Seeds`, '#E8F7B5', 14);
  if (audio) audio.playBuy();
  return true;
}

export function buyUpgrade(state, upgradeId, audio) {
  const upg = UPGRADES.find((u) => u.id === upgradeId);
  if (!upg) return false;

  if (!upg.repeatable && state.upgrades[upgradeId]) {
    showToast(state, `${upg.name} already owned!`);
    return false;
  }
  if (upgradeId === 'buy_hen' && countAnimals(state, 'hen') >= upg.maxCount) {
    showToast(state, 'Hen Coop is full (4 Speckled Hens).');
    return false;
  }
  if (upgradeId === 'buy_sheep' && countAnimals(state, 'sheep') >= upg.maxCount) {
    showToast(state, 'Pasture is full (3 Woolly Sheep).');
    return false;
  }
  if (state.coins < upg.cost) {
    showToast(state, `Need ${upg.cost}g for ${upg.name}.`);
    return false;
  }

  state.coins -= upg.cost;
  if (upgradeId === 'copper_can') {
    state.upgrades.copper_can = true;
    state.maxWater = 36;
    state.water = 36;
    state.farmer.tool = 'water';
    showToast(state, 'Copper Watering Can unlocked! Waters 3 tiles in a row.');
  } else if (upgradeId === 'gilded_scythe') {
    state.upgrades.gilded_scythe = true;
    state.farmer.tool = 'scythe';
    showToast(state, 'Gilded Scythe unlocked! Sweeps a full 3×3 area.');
  } else if (upgradeId === 'east_terrace') {
    state.upgrades.east_terrace = true;
    // Prepare first column of newly opened vineyard terrace as inviting rich tilled plots
    for (let r = 0; r < 5; r++) {
      const p = getPlotByGrid(state, 'east', 0, r);
      if (p) p.tilled = true;
    }
    spawnBurst(state, 660, 420, 'coin', 22, '#FFE078');
    showToast(state, 'East Vineyard Terrace unlocked! 25 fertile new plots open.');
  } else if (upgradeId === 'preserves_mill') {
    state.upgrades.preserves_mill = true;
    spawnBurst(state, LANDMARKS.windmill.hubX, LANDMARKS.windmill.hubY, 'coin', 24, '#FFD65E');
    showToast(state, 'Stone Preserves Mill restored! +35% value on all shipped goods.');
  } else if (upgradeId === 'buy_hen') {
    const n = countAnimals(state, 'hen');
    const hen = createAnimal(state.nextAnimalId++, 'hen', 990 + n * 44, 395 + (n % 2) * 58, true);
    state.animals.push(hen);
    spawnBurst(state, hen.x, hen.y, 'heart', 12, '#FFE27A');
    showToast(state, 'A new Speckled Hen joined the pasture!');
  } else if (upgradeId === 'buy_sheep') {
    const n = countAnimals(state, 'sheep');
    const sheep = createAnimal(state.nextAnimalId++, 'sheep', 1010 + n * 58, 495 - (n % 2) * 44, true);
    state.animals.push(sheep);
    spawnBurst(state, sheep.x, sheep.y, 'heart', 12, '#FFF5D6');
    showToast(state, 'A new Woolly Sheep joined the pasture!');
  }

  if (audio) audio.playUpgrade();
  return true;
}

export function triggerToolAtPlots(state, plots, audio) {
  const f = state.farmer;
  if (!plots.length) return false;

  const anchor = plots[0];
  const startSwing = () => {
    const dx = anchor.cx - f.x;
    const dy = anchor.cy - f.y;
    if (Math.hypot(dx, dy) > 4) {
      f.facingX = dx / Math.hypot(dx, dy);
      f.facingY = dy / Math.hypot(dx, dy);
      f.swingAngle = Math.atan2(dy, dx);
    } else {
      f.swingAngle = Math.atan2(f.facingY, f.facingX);
    }
    f.swingTool = f.tool;
    f.swingDuration = f.tool === 'water' ? 0.34 : 0.26;
    f.swingTimer = f.swingDuration;
  };

  if (f.tool === 'hoe') {
    if (state.energy < 2) {
      showToast(state, 'Low stamina! Rest at the Farmhouse [E] or sip from the Well.');
      return false;
    }
    const p = anchor;
    if (p.tilled) {
      showToast(state, 'Soil is already tilled — plant seeds [4] or water [2].', 1.6);
      return false;
    }
    startSwing();
    p.tilled = true;
    p.watered = getTodayEvent(state).weather === 'rain';
    p.wobble = 1.0;
    state.energy = Math.max(0, state.energy - 2);
    state.tutorialActions++;
    spawnBurst(state, p.cx, p.cy, 'dirt', 12, '#8F5D34');
    if (audio) audio.playHoe();
    return true;
  }

  if (f.tool === 'water') {
    if (state.water <= 0) {
      showToast(state, 'Watering Can empty! Refill at the Stone Well or Irrigation Pond.');
      return false;
    }
    if (state.energy < 2) {
      showToast(state, 'Low stamina! Rest at the Farmhouse [E] to start a fresh day.');
      return false;
    }
    const tilledPlots = plots.filter((p) => p.tilled);
    if (tilledPlots.length === 0) {
      showToast(state, 'Till soil with the Iron Hoe [1] first!', 1.6);
      return false;
    }
    const dryPlots = tilledPlots.filter((p) => !p.watered);
    if (dryPlots.length === 0) {
      showToast(state, 'Already watered!', 1.4);
      return false;
    }
    startSwing();
    for (const p of dryPlots) {
      p.watered = true;
      p.wobble = 0.8;
      spawnBurst(state, p.cx, p.cy - 4, 'water', 9, '#72D9F4');
    }
    state.water = Math.max(0, state.water - 1);
    state.energy = Math.max(0, state.energy - 2);
    state.tutorialActions++;
    if (audio) audio.playWater();
    return true;
  }

  if (f.tool === 'scythe') {
    if (state.energy < 2) {
      showToast(state, 'Low stamina! Rest at the Farmhouse [E] to wake refreshed.');
      return false;
    }
    const ripePlots = plots.filter((p) => computePlotStage(p) === 3);
    if (ripePlots.length === 0) {
      return false;
    }
    startSwing();
    let harvested = 0;
    const reapedCounts = {};
    for (const p of ripePlots) {
      const crop = CROPS[p.cropId];
      const yieldQty = TERRACE_BY_ID[p.terrace]?.yieldMultiplier ?? 1;
      state.basket[p.cropId] = (state.basket[p.cropId] ?? 0) + yieldQty;
      reapedCounts[p.cropId] = (reapedCounts[p.cropId] ?? 0) + yieldQty;
      harvested += yieldQty;
      p.wobble = 1.0;

      spawnBurst(state, p.cx, p.cy - 6, 'harvest', 10, crop.color);

      if (crop.regrowDays > 0) {
        p.growthDays = Math.max(1, crop.growDays - crop.regrowDays);
      } else {
        p.cropId = null;
        p.growthDays = 0;
      }
    }
    const entries = Object.entries(reapedCounts);
    if (entries.length === 1) {
      const [cid, qty] = entries[0];
      spawnPopup(state, anchor.cx, anchor.cy - 24, `+${qty} ${CROPS[cid].shortName}`, CROPS[cid].accent, 15);
    } else {
      const summary = entries
        .slice(0, 2)
        .map(([cid, qty]) => `+${qty} ${CROPS[cid].shortName}`)
        .join(' · ');
      const suffix = entries.length > 2 ? ` (+${harvested} total)` : '';
      spawnPopup(state, anchor.cx, anchor.cy - 28, `${summary}${suffix}`, '#FFF2A8', 15);
    }
    state.energy = Math.max(0, state.energy - 2);
    state.tutorialActions++;
    if (audio) audio.playHarvest();
    return true;
  }

  if (f.tool === 'seed') {
    const p = anchor;
    const cropId = f.selectedSeed;
    const count = state.seeds[cropId] ?? 0;
    if (count <= 0) {
      const fallback = CROP_ORDER.find((id) => (state.seeds[id] ?? 0) > 0);
      if (fallback) {
        f.selectedSeed = fallback;
        showToast(state, `Switched to ${CROPS[fallback].name} seeds.`);
      } else {
        showToast(state, 'Out of seeds! Open Market [B] to stock up.');
        return false;
      }
    }
    const activeSeed = f.selectedSeed;
    if (!p.tilled) {
      showToast(state, 'Till this plot with Iron Hoe [1] before planting!', 1.8);
      return false;
    }
    if (p.cropId) {
      if (computePlotStage(p) === 3) {
        showToast(state, 'This crop is ripe! Switch to Harvest Scythe [3] to reap it.', 1.8);
      } else {
        showToast(state, 'A crop is already growing here.', 1.4);
      }
      return false;
    }
    startSwing();
    state.seeds[activeSeed]--;
    p.cropId = activeSeed;
    p.growthDays = 0;
    p.wobble = 0.9;
    state.tutorialActions++;
    spawnBurst(state, p.cx, p.cy, 'seed', 8, CROPS[activeSeed].accent);
    spawnPopup(state, p.cx, p.cy - 14, `Planted ${CROPS[activeSeed].shortName}`, '#F2F9C8', 13);
    if (audio) audio.playPlant();
    return true;
  }

  return false;
}

export function performPrimaryAction(state, audio, clickWorld = null) {
  if (state.ledgerOpen) return false;
  const f = state.farmer;

  // 1. Direct click on landmarks or distant targets -> contextual action or smooth walk-to
  if (clickWorld) {
    const { x: wx, y: wy } = clickWorld;

    // Locked East Terrace sign
    if (!state.upgrades.east_terrace) {
      const east = TERRACES[1];
      if (wx >= east.originX - 24 && wx <= east.originX + east.cols * TILE + 8 && wy >= east.originY - 12 && wy <= east.originY + east.rows * TILE + 12) {
        state.almanacOpen = true;
        showToast(state, 'Unlock East Vineyard Terrace (380g) in the Farm Almanac!');
        return true;
      }
    }

    // Farmhouse door -> End Day
    if (wx >= LANDMARKS.farmhouse.x && wx <= LANDMARKS.farmhouse.x + LANDMARKS.farmhouse.w && wy >= LANDMARKS.farmhouse.y && wy <= LANDMARKS.farmhouse.y + LANDMARKS.farmhouse.h + 18) {
      openEndOfDayLedger(state, audio);
      return true;
    }

    // Shipping crate -> Ship Harvest
    if (wx >= LANDMARKS.crate.x - 10 && wx <= LANDMARKS.crate.x + LANDMARKS.crate.w + 10 && wy >= LANDMARKS.crate.y - 10 && wy <= LANDMARKS.crate.y + LANDMARKS.crate.h + 18) {
      shipBasket(state, audio);
      return true;
    }

    // Well or Irrigation Pond -> Refill Watering Can (walk over if far!)
    const hitWell = wx >= LANDMARKS.well.x - 10 && wx <= LANDMARKS.well.x + LANDMARKS.well.w + 10 && wy >= LANDMARKS.well.y - 10 && wy <= LANDMARKS.well.y + LANDMARKS.well.h + 16;
    const hitPond = wx >= LANDMARKS.pond.x - 6 && wx <= LANDMARKS.pond.x + LANDMARKS.pond.w + 32 && wy >= LANDMARKS.pond.y - 10 && wy <= LANDMARKS.pond.y + LANDMARKS.pond.h + 12;
    if (hitWell || hitPond) {
      const rx = hitWell ? LANDMARKS.well.interactX : LANDMARKS.pond.pierX;
      const ry = hitWell ? LANDMARKS.well.interactY : LANDMARKS.pond.pierY;
      if (Math.hypot(rx - f.x, ry - f.y) <= 150) {
        refillWateringCan(state, audio);
      } else {
        f.moveTarget = { x: rx, y: ry };
        f.pendingAction = { type: 'refill', x: rx, y: ry };
      }
      return true;
    }

    // Clicking an animal directly
    const hitAnimal = findAnimalAt(state, wx, wy, 40);
    if (hitAnimal) {
      if (hitAnimal.ready) {
        if (Math.hypot(hitAnimal.x - f.x, hitAnimal.y - f.y) <= 135) {
          return collectAnimalProduce(state, hitAnimal, audio);
        }
        f.moveTarget = { x: hitAnimal.x, y: hitAnimal.y };
        f.pendingAction = { type: 'animal', animalId: hitAnimal.id };
        return true;
      }
      hitAnimal.happyTimer = 0.9;
      spawnBurst(state, hitAnimal.x, hitAnimal.y - 14, 'heart', 5, '#FFA8A8');
      if (audio) audio.playAnimal(hitAnimal.type);
      return true;
    }

    // Clicking a crop plot
    const clickedPlot = getPlotAtWorld(state, wx, wy);
    if (clickedPlot) {
      const dist = Math.hypot(clickedPlot.cx - f.x, clickedPlot.cy - f.y);
      if (dist <= FARMER_REACH) {
        const plots = getAimedPlots(state, { x: clickedPlot.cx, y: clickedPlot.cy });
        return triggerToolAtPlots(state, plots, audio);
      }
      f.moveTarget = { x: clickedPlot.cx, y: clickedPlot.cy };
      f.pendingAction = { type: 'plot', key: clickedPlot.key };
      return true;
    }

    // Click open ground -> walk toward it
    f.moveTarget = { x: wx, y: wy };
    f.pendingAction = null;
    return true;
  }

  // 2. Keyboard Space action: contextual check near farmer first
  const readyAnimal = findNearbyReadyAnimal(state, 78);
  if (readyAnimal) return collectAnimalProduce(state, readyAnimal, audio);

  if (Math.hypot(f.x - LANDMARKS.crate.interactX, f.y - LANDMARKS.crate.interactY) <= LANDMARKS.crate.interactRadius && getBasketCount(state) > 0) {
    return shipBasket(state, audio) > 0;
  }
  if (
    Math.hypot(f.x - LANDMARKS.well.interactX, f.y - LANDMARKS.well.interactY) <= LANDMARKS.well.interactRadius ||
    Math.hypot(f.x - LANDMARKS.pond.pierX, f.y - LANDMARKS.pond.pierY) <= LANDMARKS.pond.interactRadius
  ) {
    if (f.tool === 'water') return refillWateringCan(state, audio);
  }
  if (Math.hypot(f.x - LANDMARKS.farmhouse.doorX, f.y - LANDMARKS.farmhouse.doorY) <= LANDMARKS.farmhouse.interactRadius) {
    openEndOfDayLedger(state, audio);
    return true;
  }

  const aimed = getAimedPlots(state);
  return triggerToolAtPlots(state, aimed, audio);
}

export function openEndOfDayLedger(state, audio) {
  if (state.ledgerOpen) return;
  state.almanacOpen = false;
  // Auto-ship any produce still in the basket for the evening courier so nothing is wasted
  if (getBasketCount(state) > 0) {
    shipBasket(state, audio, true);
  }
  state.twilightOverride = true;
  state.ledgerOpen = true;
  if (audio) audio.playDuskChime();
}

export function advanceToNextDay(state, audio) {
  if (!state.ledgerOpen) return;

  // Advance calendar
  state.totalDaysPlayed++;
  if (state.day >= DAYS_PER_SEASON) {
    state.day = 1;
    state.seasonIndex = (state.seasonIndex + 1) % SEASONS.length;
    state.calendar = buildSeasonCalendar(state.seasonIndex);
  } else {
    state.day++;
  }

  const newToday = getTodayEvent(state);
  const rainToday = newToday.weather === 'rain';

  // Overnight crop growth
  for (const p of state.plots) {
    if (!isTerraceUnlocked(state, p.terrace)) continue;
    if (p.cropId && p.watered) {
      const crop = CROPS[p.cropId];
      if (p.growthDays < crop.growDays) {
        p.growthDays++;
      }
    }
    // Morning moisture resets unless it rains today!
    p.watered = p.tilled ? rainToday : false;
  }

  // Overnight animal production
  for (const a of state.animals) {
    if (a.type === 'hen') {
      a.ready = true;
      a.daysSinceProduce = 0;
    } else if (a.type === 'sheep') {
      if (!a.ready) {
        a.daysSinceProduce++;
        if (a.daysSinceProduce >= 2) a.ready = true;
      }
    }
  }

  // Fresh morning reset
  state.dayClock = 0.06;
  state.twilightOverride = false;
  state.ledgerOpen = false;
  state.energy = state.maxEnergy;
  state.wellRestedToday = false;
  state.farmer.x = LANDMARKS.farmhouse.doorX + 18;
  state.farmer.y = LANDMARKS.farmhouse.doorY + 24;
  state.farmer.facingX = 0;
  state.farmer.facingY = 1;
  state.farmer.moveTarget = null;
  state.farmer.pendingAction = null;

  state.dayLedger = {
    items: {},
    totalGold: 0,
    festivalBonusApplied: false,
    millBonusApplied: false,
  };

  if (rainToday) {
    showToast(state, `Rainy Morning — all tilled plots automatically watered!`, 3.4);
  } else if (newToday.isFestival) {
    showToast(state, `${newToday.festivalName}! All shipped goods earn 2× gold today!`, 3.8);
  } else if (newToday.boomCrop) {
    showToast(state, `Market Boom: ${CROPS[newToday.boomCrop].name} sells for +40% today!`, 3.2);
  } else {
    showToast(state, `Good morning! ${SEASONS[state.seasonIndex]} • Day ${state.day}`, 2.4);
  }

  if (audio) audio.playMorning();
}

export function updateSimulation(state, dt, audio) {
  state.worldTime += dt;
  const millSpeed = state.upgrades.preserves_mill ? 0.85 : 0.42;
  state.millAngle = (state.millAngle + dt * millSpeed) % (Math.PI * 2);

  if (state.toast.timer > 0) state.toast.timer = Math.max(0, state.toast.timer - dt);
  if (state.crateBounce > 0) state.crateBounce = Math.max(0, state.crateBounce - dt * 3.4);

  // Chimney smoke wisps
  if (Math.random() < dt * 2.2) {
    state.smokeWisps.push({
      x: LANDMARKS.farmhouse.x + 150 + (Math.random() - 0.5) * 6,
      y: LANDMARKS.farmhouse.y + 6,
      vx: 8 + Math.random() * 6,
      vy: -18 - Math.random() * 10,
      r: 5 + Math.random() * 4,
      life: 2.8,
      maxLife: 2.8,
    });
  }
  for (let i = state.smokeWisps.length - 1; i >= 0; i--) {
    const s = state.smokeWisps[i];
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    s.r += dt * 4.5;
    s.life -= dt;
    if (s.life <= 0) state.smokeWisps.splice(i, 1);
  }

  // Particles & floating popups
  for (let i = state.particles.length - 1; i >= 0; i--) {
    const p = state.particles[i];
    p.vy += p.gravity * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.life -= dt;
    if (p.life <= 0) state.particles.splice(i, 1);
  }
  for (let i = state.popups.length - 1; i >= 0; i--) {
    const pop = state.popups[i];
    pop.y += pop.vy * dt;
    pop.vy *= 0.94;
    pop.life -= dt;
    if (pop.life <= 0) state.popups.splice(i, 1);
  }

  // Plot wobble decay
  for (const p of state.plots) {
    if (p.wobble > 0) p.wobble = Math.max(0, p.wobble - dt * 4.2);
  }

  // Rain streaks
  if (getTodayEvent(state).weather === 'rain') {
    for (const r of state.rainDrops) {
      r.x -= r.speed * 0.22 * dt;
      r.y += r.speed * dt;
      if (r.y > WORLD_H) {
        r.y = -20;
        r.x = (r.x + WORLD_W + 180) % WORLD_W;
      }
      if (r.x < 0) r.x += WORLD_W;
    }
  }

  // Animals gently roam inside pasture even during menus (living world!)
  const past = LANDMARKS.pasture;
  for (const a of state.animals) {
    if (a.happyTimer > 0) a.happyTimer = Math.max(0, a.happyTimer - dt);
    a.moveTimer -= dt;
    if (a.moveTimer <= 0) {
      if (Math.random() < 0.45) {
        a.vx = 0;
        a.vy = 0;
        a.peckTimer = 0.8 + Math.random() * 1.1;
        a.moveTimer = 1.6 + Math.random() * 2.0;
      } else {
        const ang = Math.random() * Math.PI * 2;
        const spd = a.type === 'hen' ? 30 : 20;
        a.vx = Math.cos(ang) * spd;
        a.vy = Math.sin(ang) * spd;
        if (Math.abs(a.vx) > 2) a.facing = a.vx >= 0 ? 1 : -1;
        a.moveTimer = 1.4 + Math.random() * 1.8;
      }
    }
    if (a.peckTimer > 0) a.peckTimer = Math.max(0, a.peckTimer - dt);
    if (Math.hypot(a.vx, a.vy) > 1) {
      a.walkPhase += dt * (a.type === 'hen' ? 11 : 6.5);
      const nx = a.x + a.vx * dt;
      const ny = a.y + a.vy * dt;
      const minX = past.x + 28;
      const maxX = past.x + past.w - 30;
      const minY = past.y + 72;
      const maxY = past.y + past.h - 28;
      if (nx < minX || nx > maxX) a.vx *= -1;
      if (ny < minY || ny > maxY) a.vy *= -1;
      a.x = Math.max(minX, Math.min(maxX, nx));
      a.y = Math.max(minY, Math.min(maxY, ny));
      if (Math.abs(a.vx) > 2) a.facing = a.vx >= 0 ? 1 : -1;
    }
  }

  // Pause clock & farmer motion while Ledger or Almanac is open
  if (state.ledgerOpen || state.almanacOpen) return;

  // Advance day clock
  state.dayClock += dt / DAY_REAL_SECONDS;
  if (state.dayClock >= 1.0) {
    state.dayClock = 1.0;
    openEndOfDayLedger(state, audio);
    return;
  }

  // Farmer movement
  const f = state.farmer;
  if (f.swingTimer > 0) f.swingTimer = Math.max(0, f.swingTimer - dt);

  const keys = state.input.keys;
  let mx = 0;
  let my = 0;
  if (keys.has('KeyA') || keys.has('ArrowLeft')) mx -= 1;
  if (keys.has('KeyD') || keys.has('ArrowRight')) mx += 1;
  if (keys.has('KeyW') || keys.has('ArrowUp')) my -= 1;
  if (keys.has('KeyS') || keys.has('ArrowDown')) my += 1;

  if (mx !== 0 || my !== 0) {
    f.moveTarget = null;
    f.pendingAction = null;
    const len = Math.hypot(mx, my);
    mx /= len;
    my /= len;
    f.vx = mx * FARMER_SPEED;
    f.vy = my * FARMER_SPEED;
    f.facingX = mx;
    f.facingY = my;
    f.walkPhase += dt * 11.5;
    const next = resolveMovement(state, f.x + f.vx * dt, f.y + f.vy * dt);
    f.x = next.x;
    f.y = next.y;
  } else if (f.moveTarget) {
    const dx = f.moveTarget.x - f.x;
    const dy = f.moveTarget.y - f.y;
    const dist = Math.hypot(dx, dy);
    const stopDist = f.pendingAction ? 54 : 10;
    if (dist <= stopDist) {
      const pending = f.pendingAction;
      f.moveTarget = null;
      f.pendingAction = null;
      f.vx = 0;
      f.vy = 0;
      if (pending?.type === 'plot') {
        const plot = state.plotMap.get(pending.key);
        if (plot) triggerToolAtPlots(state, getAimedPlots(state, { x: plot.cx, y: plot.cy }), audio);
      } else if (pending?.type === 'animal') {
        const animal = state.animals.find((a) => a.id === pending.animalId);
        if (animal) collectAnimalProduce(state, animal, audio);
      } else if (pending?.type === 'refill') {
        refillWateringCan(state, audio);
      }
    } else {
      const prevX = f.x;
      const prevY = f.y;
      const ux = dx / dist;
      const uy = dy / dist;
      f.vx = ux * FARMER_SPEED;
      f.vy = uy * FARMER_SPEED;
      f.facingX = ux;
      f.facingY = uy;
      f.walkPhase += dt * 11.5;
      const next = resolveMovement(state, f.x + f.vx * dt, f.y + f.vy * dt);
      f.x = next.x;
      f.y = next.y;
      if (Math.hypot(f.x - prevX, f.y - prevY) < 0.2) {
        f.moveTarget = null;
        f.pendingAction = null;
      }
    }
  } else {
    f.vx = 0;
    f.vy = 0;
    if (state.input.mouseActive && f.swingTimer <= 0) {
      const dx = state.input.mouseX - f.x;
      const dy = state.input.mouseY - f.y;
      if (Math.hypot(dx, dy) > 12) {
        f.facingX = dx / Math.hypot(dx, dy);
        f.facingY = dy / Math.hypot(dx, dy);
      }
    }
  }
}
