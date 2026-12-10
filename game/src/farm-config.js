export const WORLD_W = 1280;
export const WORLD_H = 800;
export const TILE = 52;
export const DAYS_PER_SEASON = 12;
export const DAY_REAL_SECONDS = 105;

export const SEASONS = ['Spring', 'Summer', 'Autumn'];

export const PALETTE = {
  skyMorning: '#FBE5BE',
  skyNoon: '#CBE4ED',
  skySunset: '#E79A5A',
  meadowBase: '#95B55B',
  meadowSun: '#ADC86E',
  meadowShade: '#789A46',
  pathBase: '#DEC28E',
  pathLight: '#ECD5A6',
  pathEdge: '#B99862',
  stoneLight: '#E8DEC8',
  stoneMid: '#C9BCA0',
  stoneDark: '#8F826A',
  terracotta: '#C86442',
  terracottaLight: '#DF7F58',
  terracottaDark: '#944329',
  woodWarm: '#7C4F2B',
  woodLight: '#A87447',
  woodDark: '#4D2F18',
  soilDry: '#A87547',
  soilDryRidge: '#C18D5B',
  soilDryFurrow: '#7D512C',
  soilWet: '#5A3A22',
  soilWetRidge: '#6E492D',
  soilWetFurrow: '#3E2514',
  pondDeep: '#348996',
  pondShallow: '#58B6BE',
  pondGlint: '#C9F2EE',
  gold: '#F2BC3D',
  goldDark: '#B87E14',
  parchment: '#FBF2DC',
};

export const TERRACES = [
  {
    id: 'west',
    name: 'Sun Terrace',
    originX: 112,
    originY: 294,
    cols: 8,
    rows: 5,
    lockedByDefault: false,
    yieldMultiplier: 1,
  },
  {
    id: 'east',
    name: 'East Vineyard Terrace',
    originX: 598,
    originY: 294,
    cols: 5,
    rows: 5,
    lockedByDefault: true,
    yieldMultiplier: 2,
  },
];

export const TERRACE_BY_ID = Object.fromEntries(TERRACES.map((t) => [t.id, t]));

export const LANDMARKS = {
  farmhouse: { x: 74, y: 88, w: 188, h: 148, doorX: 168, doorY: 248, interactRadius: 62 },
  crate: { x: 282, y: 174, w: 78, h: 64, interactX: 321, interactY: 248, interactRadius: 68 },
  well: { x: 382, y: 168, w: 58, h: 58, interactX: 411, interactY: 238, interactRadius: 66 },
  windmill: { x: 678, y: 78, w: 138, h: 170, hubX: 747, hubY: 134 },
  pond: { x: 74, y: 594, w: 218, h: 100, pierX: 294, pierY: 644, interactRadius: 74 },
  pasture: { x: 908, y: 292, w: 332, h: 274, gateY1: 396, gateY2: 472 },
  coop: { x: 1106, y: 256, w: 112, h: 86 },
  hayTrough: { x: 938, y: 312, w: 78, h: 42 },
  scarecrow: { x: 486, y: 268 },
};

export const CROPS = {
  wheat: {
    id: 'wheat',
    name: 'Sun Wheat',
    shortName: 'Wheat',
    seedCost: 15,
    sellPrice: 45,
    growDays: 2,
    regrowDays: 0,
    favSeason: 'Spring',
    color: '#E7B634',
    accent: '#FFF0A0',
    leaf: '#6FA144',
    tag: '2d Fast',
  },
  tomato: {
    id: 'tomato',
    name: 'Crimson Tomato',
    shortName: 'Tomato',
    seedCost: 35,
    sellPrice: 90,
    growDays: 4,
    regrowDays: 2,
    favSeason: 'Summer',
    color: '#D93B2B',
    accent: '#FF856E',
    leaf: '#3F843D',
    tag: '4d · Regrows',
  },
  lavender: {
    id: 'lavender',
    name: 'Valley Lavender',
    shortName: 'Lavender',
    seedCost: 30,
    sellPrice: 85,
    growDays: 3,
    regrowDays: 0,
    favSeason: 'Spring',
    color: '#8856DE',
    accent: '#D1BAFF',
    leaf: '#6E9B7B',
    tag: '3d Aroma',
  },
  melon: {
    id: 'melon',
    name: 'Honey Melon',
    shortName: 'Melon',
    seedCost: 55,
    sellPrice: 195,
    growDays: 5,
    regrowDays: 0,
    favSeason: 'Summer',
    color: '#9ED45D',
    accent: '#FBF0A8',
    leaf: '#4E8F43',
    tag: '5d Sweet',
  },
  saffron: {
    id: 'saffron',
    name: 'Saffron Crocus',
    shortName: 'Saffron',
    seedCost: 70,
    sellPrice: 230,
    growDays: 4,
    regrowDays: 0,
    favSeason: 'Autumn',
    color: '#BF58DC',
    accent: '#FF5A1F',
    leaf: '#4A8A4F',
    tag: '4d Luxury',
  },
  pumpkin: {
    id: 'pumpkin',
    name: 'Amber Pumpkin',
    shortName: 'Pumpkin',
    seedCost: 65,
    sellPrice: 280,
    growDays: 6,
    regrowDays: 0,
    favSeason: 'Autumn',
    color: '#DF7420',
    accent: '#FFB95C',
    leaf: '#447F3B',
    tag: '6d Giant',
  },
};

export const CROP_ORDER = ['wheat', 'tomato', 'lavender', 'melon', 'saffron', 'pumpkin'];

export const ANIMAL_GOODS = {
  egg: {
    id: 'egg',
    name: 'Fresh Egg',
    shortName: 'Egg',
    sellPrice: 55,
    color: '#FFF5E1',
    accent: '#DFB074',
  },
  wool: {
    id: 'wool',
    name: 'Golden Fleece',
    shortName: 'Fleece',
    sellPrice: 140,
    color: '#FFF6D8',
    accent: '#E3B94E',
  },
};

export const ALL_GOODS_ORDER = [...CROP_ORDER, 'egg', 'wool'];

export const TOOLS = [
  { id: 'hoe', key: '1', name: 'Iron Hoe', desc: 'Till meadow soil' },
  { id: 'water', key: '2', name: 'Watering Can', desc: 'Water crops' },
  { id: 'scythe', key: '3', name: 'Harvest Scythe', desc: 'Reap ripe crops' },
  { id: 'seed', key: '4', name: 'Seed Satchel', desc: 'Plant selected seed' },
];

export const UPGRADES = [
  {
    id: 'copper_can',
    name: 'Copper Watering Can',
    cost: 220,
    shortDesc: 'Waters 3 tiles in a row (36 tank)',
    badge: '3×1 Arc',
    repeatable: false,
  },
  {
    id: 'gilded_scythe',
    name: 'Gilded Scythe',
    cost: 280,
    shortDesc: 'Harvests a wide 3×3 sweep at once',
    badge: '3×3 Reap',
    repeatable: false,
  },
  {
    id: 'east_terrace',
    name: 'East Vineyard Terrace',
    cost: 380,
    shortDesc: 'Unlocks 25 rich eastern plots (2× harvest yield)',
    badge: '2× Yield',
    repeatable: false,
  },
  {
    id: 'preserves_mill',
    name: 'Stone Preserves Mill',
    cost: 450,
    shortDesc: 'Boosts all shipped crops & goods +35%',
    badge: '+35% Gold',
    repeatable: false,
  },
  {
    id: 'buy_hen',
    name: 'Speckled Hen',
    cost: 180,
    shortDesc: 'Lays 1 Fresh Egg (55g) every morning',
    badge: 'Pasture',
    repeatable: true,
    maxCount: 4,
  },
  {
    id: 'buy_sheep',
    name: 'Woolly Sheep',
    cost: 320,
    shortDesc: 'Grows Golden Fleece (140g) every 2d',
    badge: 'Pasture',
    repeatable: true,
    maxCount: 3,
  },
];

const SEASON_PATTERNS = [
  {
    rainDays: [3, 7, 10],
    booms: { 2: 'wheat', 5: 'tomato', 8: 'lavender', 11: 'melon' },
    festivalName: 'Blossom Harvest Fair',
  },
  {
    rainDays: [4, 9],
    booms: { 2: 'tomato', 5: 'melon', 8: 'saffron', 10: 'lavender' },
    festivalName: 'Midsummer Golden Feast',
  },
  {
    rainDays: [3, 6, 9],
    booms: { 2: 'lavender', 5: 'saffron', 8: 'pumpkin', 11: 'melon' },
    festivalName: 'Grand Autumn Mill Gala',
  },
];

export function buildSeasonCalendar(seasonIndex) {
  const pat = SEASON_PATTERNS[seasonIndex % SEASON_PATTERNS.length];
  const days = [];
  for (let d = 1; d <= DAYS_PER_SEASON; d++) {
    const isRain = pat.rainDays.includes(d);
    const boomCrop = pat.booms[d] ?? null;
    const isFestival = d === DAYS_PER_SEASON;
    days.push({
      day: d,
      weather: isRain ? 'rain' : 'sunny',
      boomCrop,
      isFestival,
      festivalName: isFestival ? pat.festivalName : null,
    });
  }
  return days;
}

export function computePlotStage(plot) {
  if (!plot || !plot.cropId) return -1;
  const crop = CROPS[plot.cropId];
  if (!crop) return -1;
  if (plot.growthDays >= crop.growDays) return 3;
  if (plot.growthDays <= 0) return 0;
  const ratio = plot.growthDays / crop.growDays;
  return ratio < 0.48 ? 1 : 2;
}

export function formatClock(dayClock) {
  const clamped = Math.max(0, Math.min(1, dayClock));
  const totalMinutes = Math.round(6 * 60 + clamped * (14.5 * 60));
  const hours24 = Math.floor(totalMinutes / 60);
  const mins = Math.floor((totalMinutes % 60) / 5) * 5;
  const suffix = hours24 >= 12 ? 'PM' : 'AM';
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  return `${hours12}:${String(mins).padStart(2, '0')} ${suffix}`;
}
