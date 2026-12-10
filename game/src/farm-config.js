export const WORLD_W = 1280;
export const WORLD_H = 800;
export const TILE = 52;
export const DAYS_PER_SEASON = 12;
export const DAY_REAL_SECONDS = 105;

export const SEASONS = ['Spring', 'Summer', 'Autumn'];

export const PALETTE = {
  terracotta: '#C8603C',
  terracottaLight: '#E28258',
  terracottaDark: '#8F3E23',
  woodWarm: '#7B4D29',
  woodLight: '#A87446',
  woodDark: '#4A2B14',
  soilDry: '#A67244',
  soilDryRidge: '#BF8A58',
  soilDryFurrow: '#784C28',
  soilWet: '#54351E',
  soilWetRidge: '#6A452A',
  soilWetFurrow: '#382010',
  gold: '#F4BE3B',
  parchment: '#FBF2DC',
};

export const TERRACES = [
  { id: 'west', name: 'Sun Terrace', originX: 112, originY: 294, cols: 8, rows: 5, lockedByDefault: false, yieldMultiplier: 1 },
  { id: 'east', name: 'East Vineyard Terrace', originX: 598, originY: 294, cols: 5, rows: 5, lockedByDefault: true, yieldMultiplier: 2 },
];

export const TERRACE_BY_ID = Object.fromEntries(TERRACES.map((t) => [t.id, t]));

export const LANDMARKS = {
  farmhouse: { x: 74, y: 86, w: 188, h: 148, doorX: 168, doorY: 248, interactRadius: 62 },
  crate: { x: 282, y: 172, w: 78, h: 64, interactX: 321, interactY: 248, interactRadius: 68 },
  well: { x: 382, y: 166, w: 58, h: 58, interactX: 411, interactY: 238, interactRadius: 66 },
  windmill: { x: 630, y: 76, w: 138, h: 170, hubX: 699, hubY: 132 },
  millAnnex: { x: 750, y: 168, w: 74, h: 72, interactX: 786, interactY: 248, interactRadius: 72 },
  pond: { x: 74, y: 594, w: 218, h: 100, pierX: 294, pierY: 644, interactRadius: 74 },
  beehives: [
    { id: 0, x: 356, y: 628, radius: 58 },
    { id: 1, x: 408, y: 632, radius: 58 },
  ],
  sprinklers: [
    { terrace: 'west', centerCol: 2, centerRow: 2, x: 112 + 2.5 * TILE, y: 294 + 2.5 * TILE },
    { terrace: 'east', centerCol: 2, centerRow: 2, x: 598 + 2.5 * TILE, y: 294 + 2.5 * TILE },
  ],
  pasture: { x: 908, y: 292, w: 332, h: 274, gateY1: 396, gateY2: 472 },
  coop: { x: 1106, y: 256, w: 112, h: 86 },
  hayTrough: { x: 938, y: 312, w: 78, h: 42 },
  scarecrow: { x: 486, y: 268 },
};

export const CROPS = {
  wheat: { id: 'wheat', name: 'Sun Wheat', shortName: 'Wheat', seedCost: 15, sellPrice: 45, growDays: 2, regrowDays: 0, favSeason: 'Spring', color: '#E8B634', accent: '#FFF0A0', tag: '2d Fast' },
  tomato: { id: 'tomato', name: 'Crimson Tomato', shortName: 'Tomato', seedCost: 35, sellPrice: 90, growDays: 4, regrowDays: 2, favSeason: 'Summer', color: '#D93B2B', accent: '#FF856E', tag: '4d · Regrows' },
  lavender: { id: 'lavender', name: 'Valley Lavender', shortName: 'Lavender', seedCost: 30, sellPrice: 85, growDays: 3, regrowDays: 0, favSeason: 'Spring', color: '#8856DE', accent: '#D1BAFF', tag: '3d Aroma' },
  melon: { id: 'melon', name: 'Honey Melon', shortName: 'Melon', seedCost: 55, sellPrice: 195, growDays: 5, regrowDays: 0, favSeason: 'Summer', color: '#9ED45D', accent: '#FBF0A8', tag: '5d Sweet' },
  saffron: { id: 'saffron', name: 'Saffron Crocus', shortName: 'Saffron', seedCost: 70, sellPrice: 230, growDays: 4, regrowDays: 0, favSeason: 'Autumn', color: '#BF58DC', accent: '#FF5A1F', tag: '4d Luxury' },
  pumpkin: { id: 'pumpkin', name: 'Amber Pumpkin', shortName: 'Pumpkin', seedCost: 65, sellPrice: 280, growDays: 6, regrowDays: 0, favSeason: 'Autumn', color: '#DF7420', accent: '#FFB95C', tag: '6d Giant' },
};

export const CROP_ORDER = ['wheat', 'tomato', 'lavender', 'melon', 'saffron', 'pumpkin'];

export const ARTISAN_GOODS = {
  egg: { id: 'egg', name: 'Fresh Egg', shortName: 'Egg', sellPrice: 55, color: '#FFF5E1', accent: '#DFB074' },
  wool: { id: 'wool', name: 'Golden Fleece', shortName: 'Fleece', sellPrice: 140, color: '#FFF6D8', accent: '#E3B94E' },
  honey: { id: 'honey', name: 'Golden Honey', shortName: 'Honey', sellPrice: 165, color: '#F7B733', accent: '#FFE680' },
  preserves: { id: 'preserves', name: 'Artisan Preserves', shortName: 'Preserves', sellPrice: 340, color: '#D9434F', accent: '#FFD180' },
};

export const ALL_GOODS_ORDER = [...CROP_ORDER, 'egg', 'wool', 'honey', 'preserves'];

export const TOOLS = [
  { id: 'hoe', key: '1', name: 'Iron Hoe', desc: 'Till meadow soil' },
  { id: 'water', key: '2', name: 'Watering Can', desc: 'Water crops' },
  { id: 'scythe', key: '3', name: 'Harvest Scythe', desc: 'Reap ripe crops' },
  { id: 'seed', key: '4', name: 'Seed Satchel', desc: 'Plant selected seed' },
];

export const UPGRADES = [
  { id: 'copper_can', name: 'Copper Watering Can', cost: 220, shortDesc: 'Waters 3 tiles in a row (36 tank)', badge: '3×1 Arc', repeatable: false },
  { id: 'gilded_scythe', name: 'Gilded Scythe', cost: 280, shortDesc: 'Harvests a wide 3×3 sweep at once', badge: '3×3 Reap', repeatable: false },
  { id: 'east_terrace', name: 'East Vineyard Terrace', cost: 380, shortDesc: 'Unlocks 25 rich eastern plots (2× harvest yield)', badge: '2× Yield', repeatable: false },
  { id: 'sprinklers', name: 'Brass Sprinklers', cost: 300, shortDesc: 'Auto-waters 3×3 beds on both terraces daily', badge: 'Auto 3×3', repeatable: false },
  { id: 'preserves_mill', name: 'Stone Preserves Mill', cost: 420, shortDesc: 'Crafts Artisan Preserves (340g) + +25% gold', badge: 'Craft +25%', repeatable: false },
  { id: 'apiary', name: 'Cedar Beehives', cost: 240, shortDesc: '2nd hive & daily Golden Honey (165g)', badge: '2× Honey', repeatable: false },
  { id: 'buy_hen', name: 'Speckled Hen', cost: 180, shortDesc: 'Lays 1 Fresh Egg (55g) every morning', badge: 'Pasture', repeatable: true, maxCount: 4 },
  { id: 'buy_sheep', name: 'Woolly Sheep', cost: 320, shortDesc: 'Grows Golden Fleece (140g) every 2d', badge: 'Pasture', repeatable: true, maxCount: 3 },
];

const SEASON_PATTERNS = [
  { rainDays: [3, 7, 10], booms: { 2: 'wheat', 5: 'tomato', 8: 'lavender', 11: 'melon' }, festivalName: 'Blossom Harvest Fair' },
  { rainDays: [4, 9], booms: { 2: 'tomato', 5: 'melon', 8: 'saffron', 10: 'lavender' }, festivalName: 'Midsummer Golden Feast' },
  { rainDays: [3, 6, 9], booms: { 2: 'lavender', 5: 'saffron', 8: 'pumpkin', 11: 'melon' }, festivalName: 'Grand Autumn Mill Gala' },
];

export function buildSeasonCalendar(seasonIndex) {
  const pat = SEASON_PATTERNS[seasonIndex % SEASON_PATTERNS.length];
  return Array.from({ length: DAYS_PER_SEASON }, (_, i) => {
    const day = i + 1;
    const isFestival = day === DAYS_PER_SEASON;
    return {
      day,
      weather: pat.rainDays.includes(day) ? 'rain' : 'sunny',
      boomCrop: pat.booms[day] ?? null,
      isFestival,
      festivalName: isFestival ? pat.festivalName : null,
    };
  });
}

export function computePlotStage(plot) {
  if (!plot || !plot.cropId) return -1;
  const crop = CROPS[plot.cropId];
  if (!crop) return -1;
  if (plot.growthDays >= crop.growDays) return 3;
  if (plot.growthDays <= 0) return 0;
  return plot.growthDays / crop.growDays < 0.48 ? 1 : 2;
}

export function formatClock(dayClock) {
  const totalMinutes = Math.round(360 + Math.max(0, Math.min(1, dayClock)) * 870);
  const hours24 = Math.floor(totalMinutes / 60);
  const mins = Math.floor((totalMinutes % 60) / 5) * 5;
  return `${hours24 % 12 || 12}:${String(mins).padStart(2, '0')} ${hours24 >= 12 ? 'PM' : 'AM'}`;
}
