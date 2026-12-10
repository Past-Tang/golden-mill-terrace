import {
  ALL_GOODS_ORDER, ARTISAN_GOODS, CROP_ORDER, CROPS, DAY_REAL_SECONDS, DAYS_PER_SEASON,
  LANDMARKS, SEASONS, TERRACE_BY_ID, TERRACES, TILE, UPGRADES, WORLD_H, WORLD_W,
  buildSeasonCalendar, computePlotStage,
} from './farm-config.js';
import {
  countAnimals, createAnimal, getBasketCount, getItemSellPrice,
  getPlotAtWorld, getPlotByGrid, getTodayEvent, isTerraceUnlocked,
} from './farm-state.js';

const FARMER_SPEED = 232;
const FARMER_REACH = 140;
const inRect = (x, y, r, pad = 0) => x >= r.x - pad && x <= r.x + r.w + pad && y >= r.y - pad && y <= r.y + r.h + pad;

export function showToast(state, text, duration = 2.4) {
  state.toast.text = text;
  state.toast.timer = duration;
}

export function spawnPopup(state, x, y, text, color = '#FFF5D6', size = 15) {
  let py = y;
  for (const ex of state.popups) {
    if (Math.abs(ex.x - x) < 120 && Math.abs(ex.y - py) < 22) py = ex.y - 24;
  }
  state.popups.push({ x, y: py, vy: -42, text, color, size, life: 1.25, maxLife: 1.25 });
}

export function spawnBurst(state, x, y, kind, count = 10, color = '#E7B634') {
  for (let i = 0; i < count; i++) {
    const a = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
    const spd = (kind === 'water' ? 52 : 34) + Math.random() * 80;
    state.particles.push({
      x: x + (Math.random() - 0.5) * 14,
      y: y + (Math.random() - 0.5) * 12,
      vx: Math.cos(a) * spd,
      vy: Math.sin(a) * spd - (kind === 'water' ? 66 : 44),
      gravity: kind === 'heart' || kind === 'feather' ? -14 : kind === 'coin' ? 140 : 210,
      size: kind === 'coin' ? 5 : 3.2 + Math.random() * 2.6,
      color,
      kind,
      life: 0.48 + Math.random() * 0.42,
      maxLife: 0.9,
    });
  }
}

function getCollisionBoxes(state) {
  const L = LANDMARKS;
  const p = L.pasture;
  const boxes = [
    { x: L.farmhouse.x + 8, y: L.farmhouse.y + 30, w: L.farmhouse.w - 16, h: L.farmhouse.h - 32 },
    { x: L.crate.x + 4, y: L.crate.y + 8, w: L.crate.w - 8, h: L.crate.h - 12 },
    { x: L.well.x + 6, y: L.well.y + 10, w: L.well.w - 12, h: L.well.h - 14 },
    { x: L.windmill.x + 20, y: L.windmill.y + 44, w: L.windmill.w - 40, h: L.windmill.h - 46 },
    { x: L.pond.x + 8, y: L.pond.y + 12, w: L.pond.w - 22, h: L.pond.h - 18 },
    { x: L.coop.x + 8, y: L.coop.y + 18, w: L.coop.w - 16, h: L.coop.h - 20 },
    { x: L.hayTrough.x + 4, y: L.hayTrough.y + 6, w: L.hayTrough.w - 8, h: L.hayTrough.h - 10 },
    { x: p.x - 6, y: p.y - 6, w: 12, h: p.gateY1 - p.y + 6 },
    { x: p.x - 6, y: p.gateY2, w: 12, h: p.y + p.h - p.gateY2 + 6 },
    { x: p.x, y: p.y - 6, w: p.w, h: 12 },
    { x: p.x, y: p.y + p.h - 6, w: p.w, h: 12 },
    { x: p.x + p.w - 6, y: p.y, w: 12, h: p.h },
  ];
  if (state.upgrades.preserves_mill) {
    boxes.push({ x: L.millAnnex.x + 4, y: L.millAnnex.y + 10, w: L.millAnnex.w - 8, h: L.millAnnex.h - 12 });
  }
  if (!state.upgrades.east_terrace) {
    const east = TERRACES[1];
    boxes.push({ x: east.originX - 10, y: east.originY - 10, w: east.cols * TILE + 20, h: east.rows * TILE + 20 });
  }
  return boxes;
}

function resolveMovement(state, nx, ny) {
  const r = 14;
  let x = Math.max(56, Math.min(WORLD_W - 56, nx));
  let y = Math.max(146, Math.min(WORLD_H - 96, ny));
  for (const b of getCollisionBoxes(state)) {
    const dx = x - Math.max(b.x, Math.min(x, b.x + b.w));
    const dy = y - Math.max(b.y, Math.min(y, b.y + b.h));
    const d2 = dx * dx + dy * dy;
    if (d2 < r * r) {
      const dist = Math.sqrt(d2) || 0.001;
      x += (dx / dist) * (r - dist);
      y += (dy / dist) * (r - dist);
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
    if (dist <= FARMER_REACH) { tx = state.input.mouseX; ty = state.input.mouseY; }
    else if (dist > 4) { tx = f.x + (dx / dist) * TILE * 1.1; ty = f.y + (dy / dist) * TILE * 1.1; }
  }

  const center = getPlotAtWorld(state, tx, ty);
  if (!center) return [];

  if (f.tool === 'water' && state.upgrades.copper_can) {
    const plots = [center];
    const dx = center.cx - f.x;
    const dy = center.cy - f.y;
    const dirX = Math.hypot(dx, dy) >= 12 ? dx : f.facingX;
    const dirY = Math.hypot(dx, dy) >= 12 ? dy : f.facingY;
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

export function applySprinklerWatering(state) {
  if (!state.upgrades.sprinklers) return;
  for (const sp of LANDMARKS.sprinklers) {
    if (!isTerraceUnlocked(state, sp.terrace)) continue;
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        const p = getPlotByGrid(state, sp.terrace, sp.centerCol + dc, sp.centerRow + dr);
        if (p && p.tilled) p.watered = true;
      }
    }
  }
}

export function collectAnimalProduce(state, animal, audio) {
  if (!animal) return false;
  animal.happyTimer = 1.4;
  if (animal.ready) {
    const goodId = animal.type === 'hen' ? 'egg' : 'wool';
    animal.ready = false;
    animal.daysSinceProduce = 0;
    state.basket[goodId] = (state.basket[goodId] ?? 0) + 1;
    state.tutorialActions++;
    spawnBurst(state, animal.x, animal.y - 12, 'heart', 6, '#FF8E88');
    spawnBurst(state, animal.x, animal.y - 6, 'feather', 6, goodId === 'egg' ? '#F6D7AE' : '#FFF8E2');
    spawnPopup(state, animal.x, animal.y - 26, `+1 ${ARTISAN_GOODS[goodId].shortName}`, '#FFF4C2', 15);
  } else {
    spawnBurst(state, animal.x, animal.y - 14, 'heart', 5, '#FF9490');
    spawnBurst(state, animal.x, animal.y - 8, 'feather', 4, animal.type === 'hen' ? '#F2D2A6' : '#FFF8E4');
  }
  if (audio) audio.playAnimal(animal.type);
  return true;
}

export function collectBeehiveHoney(state, idx, audio) {
  const hive = state.beehives[idx];
  const pos = LANDMARKS.beehives[idx];
  if (!hive?.active || !hive.ready) return false;
  hive.ready = false;
  hive.daysWaited = 0;
  state.basket.honey = (state.basket.honey ?? 0) + 1;
  state.tutorialActions++;
  spawnBurst(state, pos.x, pos.y - 18, 'coin', 10, '#FFD44D');
  spawnPopup(state, pos.x, pos.y - 34, '+1 Golden Honey', '#FFE87A', 15);
  if (audio) audio.playHarvest();
  return true;
}

export function interactPreservesMill(state, audio) {
  if (!state.upgrades.preserves_mill) {
    state.almanacOpen = true;
    showToast(state, 'Unlock Stone Preserves Mill (420g) in the Farm Almanac!');
    return false;
  }
  const m = state.millArtisan;
  const ax = LANDMARKS.millAnnex.x + 37;
  const ay = LANDMARKS.millAnnex.y + 18;
  if (m.ready) {
    m.ready = false; m.busy = false; m.progress = 0; m.sourceCrop = null;
    state.basket.preserves = (state.basket.preserves ?? 0) + 1;
    state.tutorialActions++;
    spawnBurst(state, ax, ay, 'coin', 12, '#FF8C66');
    spawnPopup(state, ax, ay - 16, '+1 Artisan Preserves!', '#FFD68A', 15);
    if (audio) audio.playHarvest();
    return true;
  }
  if (m.busy) {
    showToast(state, `Simmering preserves (${Math.round(m.progress * 100)}%)...`, 1.6);
    return false;
  }
  const cropId = [...CROP_ORDER]
    .sort((a, b) => getItemSellPrice(state, a) - getItemSellPrice(state, b))
    .find((cid) => (state.basket[cid] ?? 0) > 0);
  if (!cropId) { showToast(state, 'Harvest a crop first to craft Artisan Preserves (340g)!'); return false; }
  state.basket[cropId]--;
  m.busy = true; m.progress = 0; m.sourceCrop = cropId;
  spawnBurst(state, ax, ay, 'harvest', 10, CROPS[cropId].color);
  spawnPopup(state, ax, ay - 14, `Simmering ${CROPS[cropId].shortName}...`, '#FFE6A8', 14);
  if (audio) audio.playPlant();
  return true;
}

export function refillWateringCan(state, audio) {
  const wasFull = state.water >= state.maxWater;
  state.water = state.maxWater;
  let gain = 0;
  if (!state.wellRestedToday && state.energy < state.maxEnergy) {
    state.wellRestedToday = true;
    gain = Math.min(20, state.maxEnergy - state.energy);
    state.energy += gain;
  }
  spawnBurst(state, state.farmer.x, state.farmer.y - 8, 'water', 14, '#7CE0F4');
  spawnPopup(state, state.farmer.x, state.farmer.y - 30, gain > 0 ? `Water Full · +${gain} STA` : wasFull ? 'Water Can Full' : 'Water Refilled!', '#BCEEFF', 14);
  if (audio) audio.playWater();
  return true;
}

export function shipBasket(state, audio, silentWhenEmpty = false) {
  if (getBasketCount(state) === 0) {
    if (!silentWhenEmpty) showToast(state, 'Harvest Basket is empty — reap crops, honey, or eggs first!');
    return 0;
  }
  const today = getTodayEvent(state);
  let earned = 0;
  for (const id of ALL_GOODS_ORDER) {
    const qty = state.basket[id] ?? 0;
    if (qty <= 0) continue;
    const lineGold = qty * getItemSellPrice(state, id);
    earned += lineGold;
    const row = state.dayLedger.items[id] || (state.dayLedger.items[id] = { count: 0, totalGold: 0, boomed: today.boomCrop === id });
    row.count += qty;
    row.totalGold += lineGold;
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
  const cost = crop.seedCost * qty;
  if (state.coins < cost) { showToast(state, `Need ${cost}g for ${qty}× ${crop.name} seeds.`); return false; }
  state.coins -= cost;
  state.seeds[cropId] = (state.seeds[cropId] ?? 0) + qty;
  state.farmer.selectedSeed = cropId;
  state.farmer.tool = 'seed';
  spawnPopup(state, state.farmer.x, state.farmer.y - 32, `+${qty} ${crop.shortName} Seeds`, '#E8F7B5', 14);
  if (audio) audio.playBuy();
  return true;
}

export function buyUpgrade(state, id, audio) {
  const upg = UPGRADES.find((u) => u.id === id);
  if (!upg || (!upg.repeatable && state.upgrades[id])) return false;
  if (id === 'buy_hen' && countAnimals(state, 'hen') >= upg.maxCount) return false;
  if (id === 'buy_sheep' && countAnimals(state, 'sheep') >= upg.maxCount) return false;
  if (state.coins < upg.cost) { showToast(state, `Need ${upg.cost}g for ${upg.name}.`); return false; }
  state.coins -= upg.cost;
  if (id === 'copper_can') { state.upgrades.copper_can = true; state.maxWater = 36; state.water = 36; state.farmer.tool = 'water'; }
  else if (id === 'gilded_scythe') { state.upgrades.gilded_scythe = true; state.farmer.tool = 'scythe'; }
  else if (id === 'east_terrace') {
    state.upgrades.east_terrace = true;
    for (let r = 0; r < 5; r++) { const p = getPlotByGrid(state, 'east', 0, r); if (p) p.tilled = true; }
    applySprinklerWatering(state);
    spawnBurst(state, 660, 420, 'coin', 22, '#FFE078');
  } else if (id === 'sprinklers') {
    state.upgrades.sprinklers = true;
    applySprinklerWatering(state);
    for (const sp of LANDMARKS.sprinklers) spawnBurst(state, sp.x, sp.y, 'water', 16, '#7CE4FA');
  } else if (id === 'preserves_mill') {
    state.upgrades.preserves_mill = true;
    state.millArtisan.ready = true;
    spawnBurst(state, LANDMARKS.millAnnex.x + 36, LANDMARKS.millAnnex.y + 20, 'coin', 22, '#FFD65E');
  } else if (id === 'apiary') {
    state.upgrades.apiary = true;
    state.beehives[1].active = true;
    state.beehives[1].ready = true;
    spawnBurst(state, LANDMARKS.beehives[1].x, LANDMARKS.beehives[1].y - 12, 'coin', 16, '#FFE066');
  } else {
    const isHen = id === 'buy_hen';
    const n = countAnimals(state, isHen ? 'hen' : 'sheep');
    const a = createAnimal(state.nextAnimalId++, isHen ? 'hen' : 'sheep', (isHen ? 990 : 1010) + n * 48, isHen ? 395 + (n % 2) * 58 : 495 - (n % 2) * 44, true);
    state.animals.push(a);
    spawnBurst(state, a.x, a.y, 'heart', 10, '#FF8E88');
  }
  showToast(state, `${upg.name} unlocked!`);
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
    const d = Math.hypot(dx, dy);
    if (d > 4) { f.facingX = dx / d; f.facingY = dy / d; f.swingAngle = Math.atan2(dy, dx); }
    else f.swingAngle = Math.atan2(f.facingY, f.facingX);
    f.swingTool = f.tool;
    f.swingDuration = f.tool === 'water' ? 0.34 : 0.26;
    f.swingTimer = f.swingDuration;
  };

  if (f.tool === 'hoe') {
    if (state.energy < 2) { showToast(state, 'Low stamina! Rest at Farmhouse [E].'); return false; }
    if (anchor.tilled) { showToast(state, 'Already tilled — plant [4] or water [2].', 1.4); return false; }
    startSwing();
    anchor.tilled = true;
    anchor.watered = getTodayEvent(state).weather === 'rain';
    anchor.wobble = 1.0;
    state.energy = Math.max(0, state.energy - 2);
    state.tutorialActions++;
    spawnBurst(state, anchor.cx, anchor.cy, 'dirt', 12, '#8F5D34');
    if (audio) audio.playHoe();
    return true;
  }

  if (f.tool === 'water') {
    if (state.water <= 0) { showToast(state, 'Watering Can empty! Refill at Well or Pond.'); return false; }
    if (state.energy < 2) { showToast(state, 'Low stamina! Rest at Farmhouse [E].'); return false; }
    const tilled = plots.filter((p) => p.tilled);
    if (!tilled.length) { showToast(state, 'Till soil with Iron Hoe [1] first!', 1.5); return false; }
    const dry = tilled.filter((p) => !p.watered);
    if (!dry.length) { showToast(state, 'Already watered!', 1.3); return false; }
    startSwing();
    for (const p of dry) { p.watered = true; p.wobble = 0.8; spawnBurst(state, p.cx, p.cy - 4, 'water', 9, '#72D9F4'); }
    state.water = Math.max(0, state.water - 1);
    state.energy = Math.max(0, state.energy - 2);
    state.tutorialActions++;
    if (audio) audio.playWater();
    return true;
  }

  if (f.tool === 'scythe') {
    if (state.energy < 2) { showToast(state, 'Low stamina! Rest at Farmhouse [E].'); return false; }
    const ripe = plots.filter((p) => computePlotStage(p) === 3);
    if (!ripe.length) return false;
    startSwing();
    let total = 0;
    const counts = {};
    for (const p of ripe) {
      const crop = CROPS[p.cropId];
      const qty = TERRACE_BY_ID[p.terrace]?.yieldMultiplier ?? 1;
      state.basket[p.cropId] = (state.basket[p.cropId] ?? 0) + qty;
      counts[p.cropId] = (counts[p.cropId] ?? 0) + qty;
      total += qty;
      p.wobble = 1.0;
      spawnBurst(state, p.cx, p.cy - 6, 'harvest', 10, crop.color);
      if (crop.regrowDays > 0) p.growthDays = Math.max(1, crop.growDays - crop.regrowDays);
      else { p.cropId = null; p.growthDays = 0; }
    }
    const entries = Object.entries(counts);
    const label = entries.length === 1
      ? `+${entries[0][1]} ${CROPS[entries[0][0]].shortName}`
      : `${entries.slice(0, 2).map(([cid, q]) => `+${q} ${CROPS[cid].shortName}`).join(' · ')}${entries.length > 2 ? ` (+${total})` : ''}`;
    spawnPopup(state, anchor.cx, anchor.cy - 26, label, entries.length === 1 ? CROPS[entries[0][0]].accent : '#FFF2A8', 15);
    state.energy = Math.max(0, state.energy - 2);
    state.tutorialActions++;
    if (audio) audio.playHarvest();
    return true;
  }

  if (f.tool === 'seed') {
    if ((state.seeds[f.selectedSeed] ?? 0) <= 0) {
      const fb = CROP_ORDER.find((id) => (state.seeds[id] ?? 0) > 0);
      if (!fb) { showToast(state, 'Out of seeds! Open Market [B].'); return false; }
      f.selectedSeed = fb;
    }
    const seedId = f.selectedSeed;
    if (!anchor.tilled) { showToast(state, 'Till plot with Iron Hoe [1] first!', 1.5); return false; }
    if (anchor.cropId) { showToast(state, computePlotStage(anchor) === 3 ? 'Ripe — reap with Scythe [3]!' : 'Already growing here.', 1.4); return false; }
    startSwing();
    state.seeds[seedId]--;
    anchor.cropId = seedId;
    anchor.growthDays = 0;
    anchor.wobble = 0.9;
    state.tutorialActions++;
    spawnBurst(state, anchor.cx, anchor.cy, 'seed', 8, CROPS[seedId].accent);
    spawnPopup(state, anchor.cx, anchor.cy - 14, `Planted ${CROPS[seedId].shortName}`, '#F2F9C8', 13);
    if (audio) audio.playPlant();
    return true;
  }
  return false;
}

function walkOrAct(f, tx, ty, reach, actNow, pending) {
  if (Math.hypot(tx - f.x, ty - f.y) <= reach) return actNow();
  f.moveTarget = { x: tx, y: ty };
  f.pendingAction = pending;
  return true;
}

export function performPrimaryAction(state, audio, clickWorld = null) {
  if (state.ledgerOpen) return false;
  const f = state.farmer;
  const L = LANDMARKS;

  if (clickWorld) {
    const { x: wx, y: wy } = clickWorld;
    if (!state.upgrades.east_terrace) {
      const e = TERRACES[1];
      if (wx >= e.originX - 18 && wx <= e.originX + e.cols * TILE + 8 && wy >= e.originY - 12 && wy <= e.originY + e.rows * TILE + 12) {
        state.almanacOpen = true;
        showToast(state, 'Unlock East Vineyard Terrace (380g) in the Farm Almanac!');
        return true;
      }
    }
    if (inRect(wx, wy, L.farmhouse, 4)) { openEndOfDayLedger(state, audio); return true; }
    if (inRect(wx, wy, L.crate, 10)) { shipBasket(state, audio); return true; }
    if (inRect(wx, wy, L.millAnnex, 12)) {
      return walkOrAct(f, L.millAnnex.interactX, L.millAnnex.interactY, 165, () => interactPreservesMill(state, audio), { type: 'mill' });
    }
    for (let i = 0; i < L.beehives.length; i++) {
      const hb = L.beehives[i];
      if (state.beehives[i]?.active && Math.hypot(wx - hb.x, wy - (hb.y - 22)) <= 44) {
        return walkOrAct(f, hb.x, hb.y - 26, 145, () => collectBeehiveHoney(state, i, audio), { type: 'hive', index: i });
      }
    }
    const hitWell = inRect(wx, wy, L.well, 10);
    const hitPond = wx >= L.pond.x - 6 && wx <= L.pond.x + L.pond.w + 32 && wy >= L.pond.y - 10 && wy <= L.pond.y + L.pond.h + 12;
    if (hitWell || hitPond) {
      return walkOrAct(f, hitWell ? L.well.interactX : L.pond.pierX, hitWell ? L.well.interactY : L.pond.pierY, 150, () => refillWateringCan(state, audio), { type: 'refill' });
    }
    const hitAnimal = state.animals.find((a) => Math.hypot(a.x - wx, a.y - wy) < 38);
    if (hitAnimal) {
      return walkOrAct(f, hitAnimal.x, hitAnimal.y, 135, () => collectAnimalProduce(state, hitAnimal, audio), { type: 'animal', animalId: hitAnimal.id });
    }
    const plot = getPlotAtWorld(state, wx, wy);
    if (plot) {
      return walkOrAct(f, plot.cx, plot.cy, FARMER_REACH, () => triggerToolAtPlots(state, getAimedPlots(state, { x: plot.cx, y: plot.cy }), audio), { type: 'plot', key: plot.key });
    }
    f.moveTarget = { x: wx, y: wy };
    f.pendingAction = null;
    return true;
  }

  const readyAnimal = state.animals.find((a) => a.ready && Math.hypot(a.x - f.x, a.y - f.y) < 78);
  if (readyAnimal) return collectAnimalProduce(state, readyAnimal, audio);
  for (let i = 0; i < L.beehives.length; i++) {
    if (state.beehives[i].active && state.beehives[i].ready && Math.hypot(L.beehives[i].x - f.x, L.beehives[i].y - f.y) < 74) {
      return collectBeehiveHoney(state, i, audio);
    }
  }
  if (state.upgrades.preserves_mill && Math.hypot(L.millAnnex.interactX - f.x, L.millAnnex.interactY - f.y) < L.millAnnex.interactRadius) {
    return interactPreservesMill(state, audio);
  }
  if (Math.hypot(f.x - L.crate.interactX, f.y - L.crate.interactY) <= L.crate.interactRadius && getBasketCount(state) > 0) {
    return shipBasket(state, audio) > 0;
  }
  if (f.tool === 'water' && (Math.hypot(f.x - L.well.interactX, f.y - L.well.interactY) <= L.well.interactRadius || Math.hypot(f.x - L.pond.pierX, f.y - L.pond.pierY) <= L.pond.interactRadius)) {
    return refillWateringCan(state, audio);
  }
  if (Math.hypot(f.x - L.farmhouse.doorX, f.y - L.farmhouse.doorY) <= L.farmhouse.interactRadius) {
    openEndOfDayLedger(state, audio);
    return true;
  }
  return triggerToolAtPlots(state, getAimedPlots(state), audio);
}

export function openEndOfDayLedger(state, audio) {
  if (state.ledgerOpen) return;
  state.almanacOpen = false;
  if (getBasketCount(state) > 0) shipBasket(state, audio, true);
  state.twilightOverride = true;
  state.ledgerOpen = true;
  if (audio) audio.playDuskChime();
}

export function advanceToNextDay(state, audio) {
  if (!state.ledgerOpen) return;
  state.totalDaysPlayed++;
  if (state.day >= DAYS_PER_SEASON) {
    state.day = 1;
    state.seasonIndex = (state.seasonIndex + 1) % SEASONS.length;
    state.calendar = buildSeasonCalendar(state.seasonIndex);
  } else state.day++;

  const newToday = getTodayEvent(state);
  const rainToday = newToday.weather === 'rain';
  for (const p of state.plots) {
    if (!isTerraceUnlocked(state, p.terrace)) continue;
    if (p.cropId && p.watered && p.growthDays < CROPS[p.cropId].growDays) p.growthDays++;
    p.watered = p.tilled ? rainToday : false;
  }
  applySprinklerWatering(state);

  for (const a of state.animals) {
    if (a.type === 'hen') { a.ready = true; a.daysSinceProduce = 0; }
    else if (!a.ready && ++a.daysSinceProduce >= 2) a.ready = true;
  }
  for (const h of state.beehives) {
    if (h.active && !h.ready && ++h.daysWaited >= (state.upgrades.apiary ? 1 : 2)) h.ready = true;
  }
  if (state.millArtisan.busy) { state.millArtisan.busy = false; state.millArtisan.ready = true; state.millArtisan.progress = 1; }

  state.dayClock = 0.06;
  state.twilightOverride = false;
  state.ledgerOpen = false;
  state.energy = state.maxEnergy;
  state.wellRestedToday = false;
  state.farmer.x = LANDMARKS.farmhouse.doorX + 18;
  state.farmer.y = LANDMARKS.farmhouse.doorY + 24;
  state.farmer.facingX = 0; state.farmer.facingY = 1;
  state.farmer.moveTarget = null; state.farmer.pendingAction = null;
  state.dayLedger = { items: {}, totalGold: 0, festivalBonusApplied: false, millBonusApplied: false };

  if (rainToday) showToast(state, 'Rainy Morning — all tilled plots automatically watered!', 3.2);
  else if (newToday.isFestival) showToast(state, `${newToday.festivalName}! All shipped goods earn 2× gold!`, 3.6);
  else if (newToday.boomCrop) showToast(state, `Market Boom: ${CROPS[newToday.boomCrop].name} +40% today!`, 3.0);
  else showToast(state, `Good morning! ${SEASONS[state.seasonIndex]} • Day ${state.day}`, 2.2);
  if (audio) audio.playMorning();
}

function moveFarmer(state, ux, uy, dt) {
  const f = state.farmer;
  f.vx = ux * FARMER_SPEED;
  f.vy = uy * FARMER_SPEED;
  f.facingX = ux;
  f.facingY = uy;
  f.walkPhase += dt * 11.5;
  const next = resolveMovement(state, f.x + f.vx * dt, f.y + f.vy * dt);
  const moved = Math.hypot(next.x - f.x, next.y - f.y);
  f.x = next.x;
  f.y = next.y;
  return moved;
}

export function updateSimulation(state, dt, audio) {
  state.worldTime += dt;
  state.millAngle = (state.millAngle + dt * (state.upgrades.preserves_mill ? 0.92 : 0.44)) % (Math.PI * 2);
  state.sprinklerPhase = (state.sprinklerPhase + dt * 1.45) % (Math.PI * 2);
  if (state.toast.timer > 0) state.toast.timer = Math.max(0, state.toast.timer - dt);
  if (state.crateBounce > 0) state.crateBounce = Math.max(0, state.crateBounce - dt * 3.4);

  if (state.millArtisan.busy && !state.ledgerOpen) {
    state.millArtisan.progress = Math.min(1, state.millArtisan.progress + dt / state.millArtisan.duration);
    if (state.millArtisan.progress >= 1) { state.millArtisan.busy = false; state.millArtisan.ready = true; if (audio) audio.playBuy(); }
  }

  if (Math.random() < dt * 2.4) {
    state.smokeWisps.push({ x: LANDMARKS.farmhouse.x + 150 + (Math.random() - 0.5) * 6, y: LANDMARKS.farmhouse.y + 4, vx: 8 + Math.random() * 6, vy: -18 - Math.random() * 10, r: 5 + Math.random() * 4, color: '255,250,240', life: 2.8, maxLife: 2.8 });
  }
  if (state.upgrades.preserves_mill && Math.random() < dt * 3.0) {
    state.smokeWisps.push({ x: LANDMARKS.millAnnex.x + 36 + (Math.random() - 0.5) * 8, y: LANDMARKS.millAnnex.y + 18, vx: (Math.random() - 0.5) * 8, vy: -22 - Math.random() * 10, r: 4 + Math.random() * 3, color: state.millArtisan.busy ? '255,222,168' : '255,244,220', life: 1.9, maxLife: 1.9 });
  }
  for (let i = state.smokeWisps.length - 1; i >= 0; i--) {
    const s = state.smokeWisps[i]; s.x += s.vx * dt; s.y += s.vy * dt; s.r += dt * 4.2;
    if ((s.life -= dt) <= 0) state.smokeWisps.splice(i, 1);
  }
  for (const d of state.drifters) {
    d.x = (d.x + d.speed * dt + 20) % (WORLD_W + 40) - 20;
    d.y += Math.sin(state.worldTime * 1.6 + d.phase) * 14 * dt + (state.seasonIndex === 2 ? 18 : 6) * dt;
    if (d.y > WORLD_H - 60) d.y = 80;
  }
  for (let i = state.particles.length - 1; i >= 0; i--) {
    const p = state.particles[i]; p.vy += p.gravity * dt; p.x += p.vx * dt; p.y += p.vy * dt;
    if ((p.life -= dt) <= 0) state.particles.splice(i, 1);
  }
  for (let i = state.popups.length - 1; i >= 0; i--) {
    const pop = state.popups[i]; pop.y += pop.vy * dt; pop.vy *= 0.94;
    if ((pop.life -= dt) <= 0) state.popups.splice(i, 1);
  }
  for (const p of state.plots) if (p.wobble > 0) p.wobble = Math.max(0, p.wobble - dt * 4.2);

  if (getTodayEvent(state).weather === 'rain') {
    for (const r of state.rainDrops) {
      r.x = (r.x - r.speed * 0.22 * dt + WORLD_W) % WORLD_W;
      if ((r.y += r.speed * dt) > WORLD_H) { r.y = -20; r.x = (r.x + 180) % WORLD_W; }
    }
    for (const rp of state.ripples) rp.t = (rp.t + dt * 0.85) % 1;
  }

  const past = LANDMARKS.pasture;
  for (const a of state.animals) {
    if (a.happyTimer > 0) a.happyTimer = Math.max(0, a.happyTimer - dt);
    if ((a.moveTimer -= dt) <= 0) {
      if (Math.random() < 0.45) { a.vx = 0; a.vy = 0; a.peckTimer = 0.8 + Math.random(); a.moveTimer = 1.6 + Math.random() * 2; }
      else {
        const ang = Math.random() * Math.PI * 2; const spd = a.type === 'hen' ? 30 : 20;
        a.vx = Math.cos(ang) * spd; a.vy = Math.sin(ang) * spd;
        if (Math.abs(a.vx) > 2) a.facing = a.vx >= 0 ? 1 : -1;
        a.moveTimer = 1.4 + Math.random() * 1.8;
      }
    }
    if (a.peckTimer > 0) a.peckTimer = Math.max(0, a.peckTimer - dt);
    if (Math.hypot(a.vx, a.vy) > 1) {
      a.walkPhase += dt * (a.type === 'hen' ? 11 : 6.5);
      const nx = a.x + a.vx * dt; const ny = a.y + a.vy * dt;
      if (nx < past.x + 28 || nx > past.x + past.w - 30) a.vx *= -1;
      if (ny < past.y + 72 || ny > past.y + past.h - 28) a.vy *= -1;
      a.x = Math.max(past.x + 28, Math.min(past.x + past.w - 30, nx));
      a.y = Math.max(past.y + 72, Math.min(past.y + past.h - 28, ny));
      if (Math.abs(a.vx) > 2) a.facing = a.vx >= 0 ? 1 : -1;
    }
  }

  if (state.ledgerOpen || state.almanacOpen) return;
  if ((state.dayClock += dt / DAY_REAL_SECONDS) >= 1.0) { state.dayClock = 1.0; openEndOfDayLedger(state, audio); return; }

  const f = state.farmer;
  if (f.swingTimer > 0) f.swingTimer = Math.max(0, f.swingTimer - dt);
  const k = state.input.keys;
  const mx = (k.has('KeyD') || k.has('ArrowRight') ? 1 : 0) - (k.has('KeyA') || k.has('ArrowLeft') ? 1 : 0);
  const my = (k.has('KeyS') || k.has('ArrowDown') ? 1 : 0) - (k.has('KeyW') || k.has('ArrowUp') ? 1 : 0);

  if (mx || my) {
    f.moveTarget = null; f.pendingAction = null;
    const len = Math.hypot(mx, my);
    moveFarmer(state, mx / len, my / len, dt);
  } else if (f.moveTarget) {
    const dx = f.moveTarget.x - f.x; const dy = f.moveTarget.y - f.y;
    const dist = Math.hypot(dx, dy);
    if (dist <= (f.pendingAction ? 56 : 10)) {
      const pend = f.pendingAction;
      f.moveTarget = null; f.pendingAction = null; f.vx = 0; f.vy = 0;
      if (pend?.type === 'plot') { const p = state.plotMap.get(pend.key); if (p) triggerToolAtPlots(state, getAimedPlots(state, { x: p.cx, y: p.cy }), audio); }
      else if (pend?.type === 'animal') { const a = state.animals.find((x) => x.id === pend.animalId); if (a) collectAnimalProduce(state, a, audio); }
      else if (pend?.type === 'refill') refillWateringCan(state, audio);
      else if (pend?.type === 'hive') collectBeehiveHoney(state, pend.index, audio);
      else if (pend?.type === 'mill') interactPreservesMill(state, audio);
    } else if (moveFarmer(state, dx / dist, dy / dist, dt) < 0.2) {
      f.moveTarget = null; f.pendingAction = null;
    }
  } else {
    f.vx = 0; f.vy = 0;
    if (state.input.mouseActive && f.swingTimer <= 0) {
      const dx = state.input.mouseX - f.x; const dy = state.input.mouseY - f.y;
      const d = Math.hypot(dx, dy);
      if (d > 12) { f.facingX = dx / d; f.facingY = dy / d; }
    }
  }
}
