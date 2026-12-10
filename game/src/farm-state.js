import {
  ALL_GOODS_ORDER,
  ANIMAL_GOODS,
  CROP_ORDER,
  CROPS,
  DAYS_PER_SEASON,
  SEASONS,
  TERRACES,
  TILE,
  buildSeasonCalendar,
} from './farm-config.js';

function createPlots() {
  const plots = [];
  const plotMap = new Map();

  for (const terrace of TERRACES) {
    for (let row = 0; row < terrace.rows; row++) {
      for (let col = 0; col < terrace.cols; col++) {
        const key = `${terrace.id}:${col}:${row}`;
        const plot = {
          key,
          terrace: terrace.id,
          col,
          row,
          x: terrace.originX + col * TILE,
          y: terrace.originY + row * TILE,
          cx: terrace.originX + col * TILE + TILE * 0.5,
          cy: terrace.originY + row * TILE + TILE * 0.5,
          tilled: false,
          watered: false,
          cropId: null,
          growthDays: 0,
          wobble: 0,
        };
        plots.push(plot);
        plotMap.set(key, plot);
      }
    }
  }

  return { plots, plotMap };
}

function seedStarterGarden(plotMap) {
  const setPlot = (col, row, cropId, growthDays, watered) => {
    const p = plotMap.get(`west:${col}:${row}`);
    if (!p) return;
    p.tilled = true;
    p.watered = watered;
    p.cropId = cropId;
    p.growthDays = growthDays;
  };

  // Row 0: Ripe Sun Wheat (ready to harvest immediately!) + blossoming Lavender
  for (let c = 0; c < 4; c++) setPlot(c, 0, 'wheat', 2, true);
  setPlot(4, 0, 'lavender', 3, true);
  setPlot(5, 0, 'lavender', 2, true);

  // Row 1: Mid-growth Crimson Tomatoes + ripe Tomato ready to sample
  setPlot(0, 1, 'tomato', 4, true);
  setPlot(1, 1, 'tomato', 4, true);
  setPlot(2, 1, 'tomato', 2, true);
  setPlot(3, 1, 'tomato', 2, false);
  setPlot(4, 1, 'melon', 3, true);
  setPlot(5, 1, 'melon', 2, false);

  // Row 2: Sprouting Lavender & Saffron + dry tilled plots ready for water/planting
  setPlot(0, 2, 'lavender', 1, false);
  setPlot(1, 2, 'lavender', 1, false);
  setPlot(2, 2, 'saffron', 2, true);
  setPlot(3, 2, 'saffron', 1, false);
  setPlot(4, 2, 'pumpkin', 2, true);
  setPlot(5, 2, 'wheat', 0, false);

  // Row 3: Freshly tilled dry plots awaiting seeds
  for (let c = 0; c < 4; c++) setPlot(c, 3, null, 0, false);
}

export function createAnimal(id, type, x, y, ready = false) {
  const angle = (id * 2.1) % (Math.PI * 2);
  return {
    id,
    type, // 'hen' | 'sheep'
    x,
    y,
    vx: 0,
    vy: 0,
    facing: Math.cos(angle) >= 0 ? 1 : -1,
    moveTimer: 1.2 + (id % 3) * 0.7,
    peckTimer: 0,
    walkPhase: id * 1.4,
    ready,
    daysSinceProduce: ready ? 0 : 1,
    happyTimer: 0,
  };
}

function createFireflies() {
  const list = [];
  for (let i = 0; i < 24; i++) {
    list.push({
      x: 90 + ((i * 157) % 1100),
      y: 230 + ((i * 97) % 450),
      phase: i * 0.9,
      speed: 0.6 + (i % 5) * 0.2,
      radius: 14 + (i % 4) * 7,
    });
  }
  return list;
}

export function createInitialState() {
  const { plots, plotMap } = createPlots();
  seedStarterGarden(plotMap);

  const seeds = {};
  for (const id of CROP_ORDER) seeds[id] = 0;
  seeds.wheat = 6;
  seeds.tomato = 4;
  seeds.lavender = 3;
  seeds.melon = 2;
  seeds.saffron = 1;
  seeds.pumpkin = 1;

  const basket = {};
  for (const id of ALL_GOODS_ORDER) basket[id] = 0;

  const calendar = buildSeasonCalendar(0);

  return {
    seasonIndex: 0,
    day: 1,
    totalDaysPlayed: 1,
    dayClock: 0.12, // ~07:45 AM crisp morning
    twilightOverride: false,
    calendar,

    coins: 160,
    lifetimeEarned: 0,
    energy: 100,
    maxEnergy: 100,
    wellRestedToday: false,
    water: 24,
    maxWater: 24,

    upgrades: {
      copper_can: false,
      gilded_scythe: false,
      east_terrace: false,
      preserves_mill: false,
    },

    seeds,
    basket,
    plots,
    plotMap,

    animals: [
      createAnimal(1, 'hen', 1020, 412, true),
      createAnimal(2, 'hen', 1126, 464, false),
      createAnimal(3, 'sheep', 1048, 496, true),
    ],
    nextAnimalId: 4,

    farmer: {
      x: 560,
      y: 356,
      vx: 0,
      vy: 0,
      facingX: -1,
      facingY: 0,
      walkPhase: 0,
      tool: 'scythe',
      selectedSeed: 'wheat',
      swingTimer: 0,
      swingDuration: 0.28,
      swingTool: 'scythe',
      swingAngle: Math.PI,
      moveTarget: null,
      pendingAction: null,
    },

    input: {
      keys: new Set(),
      mouseX: 460,
      mouseY: 320,
      mouseActive: false,
    },

    almanacOpen: false,
    ledgerOpen: false,
    muted: false,
    tutorialActions: 0,

    dayLedger: {
      items: {}, // itemId -> { count, totalGold, boomed }
      totalGold: 0,
      festivalBonusApplied: false,
      millBonusApplied: false,
    },

    worldTime: 0,
    millAngle: 0.35,
    particles: [],
    popups: [],
    smokeWisps: [],
    rainDrops: Array.from({ length: 70 }, (_, i) => ({
      x: (i * 193) % 1280,
      y: (i * 107) % 800,
      speed: 440 + (i % 5) * 45,
      len: 14 + (i % 4) * 4,
    })),
    fireflies: createFireflies(),
    toast: { text: '', timer: 0 },
    crateBounce: 0,
  };
}

export function getSeasonName(state) {
  return SEASONS[state.seasonIndex % SEASONS.length];
}

export function getTodayEvent(state) {
  return state.calendar[state.day - 1] ?? state.calendar[0];
}

export function getTomorrowPreview(state) {
  if (state.day < DAYS_PER_SEASON) {
    const nextEvent = state.calendar[state.day];
    return {
      seasonName: getSeasonName(state),
      day: state.day + 1,
      event: nextEvent,
    };
  }
  const nextSeasonIdx = (state.seasonIndex + 1) % SEASONS.length;
  const nextCal = buildSeasonCalendar(nextSeasonIdx);
  return {
    seasonName: SEASONS[nextSeasonIdx],
    day: 1,
    event: nextCal[0],
  };
}

export function getPlotByGrid(state, terrace, col, row) {
  return state.plotMap.get(`${terrace}:${col}:${row}`) ?? null;
}

export function getPlotAtWorld(state, wx, wy) {
  for (const t of TERRACES) {
    if (t.id === 'east' && !state.upgrades.east_terrace) continue;
    const col = Math.floor((wx - t.originX) / TILE);
    const row = Math.floor((wy - t.originY) / TILE);
    if (col >= 0 && col < t.cols && row >= 0 && row < t.rows) {
      return state.plotMap.get(`${t.id}:${col}:${row}`) ?? null;
    }
  }
  return null;
}

export function isTerraceUnlocked(state, terraceId) {
  return terraceId === 'west' || Boolean(state.upgrades.east_terrace);
}

export function getItemSellPrice(state, itemId) {
  const crop = CROPS[itemId];
  const good = ANIMAL_GOODS[itemId];
  const base = crop ? crop.sellPrice : good ? good.sellPrice : 0;
  if (!base) return 0;

  let mult = 1.0;
  const today = getTodayEvent(state);
  const seasonName = getSeasonName(state);

  if (crop && crop.favSeason === seasonName) mult *= 1.2;
  if (crop && today.boomCrop === itemId) mult *= 1.4;
  if (state.upgrades.preserves_mill) mult *= 1.35;
  if (today.isFestival) mult *= 2.0;

  return Math.round(base * mult);
}

export function getBasketCount(state) {
  let total = 0;
  for (const id of ALL_GOODS_ORDER) total += state.basket[id] ?? 0;
  return total;
}

export function getBasketValue(state) {
  let total = 0;
  for (const id of ALL_GOODS_ORDER) {
    const qty = state.basket[id] ?? 0;
    if (qty > 0) total += qty * getItemSellPrice(state, id);
  }
  return total;
}

export function countAnimals(state, type) {
  let n = 0;
  for (const a of state.animals) if (a.type === type) n++;
  return n;
}
