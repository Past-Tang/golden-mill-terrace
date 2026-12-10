// Terrace of the Golden Mill — Seasonal Crop, Livestock, Artisan, Upgrade & Calendar Catalog

export const SEASONS = [
  { id: 'spring', name: 'Spring', days: [1, 2, 3, 4], accent: '#7bc96f', skyTint: '#8ec7e8', sunColor: '#fff2cc' },
  { id: 'summer', name: 'Summer', days: [5, 6, 7, 8, 9], accent: '#f0b441', skyTint: '#6cb7e6', sunColor: '#ffe49e' },
  { id: 'autumn', name: 'Autumn', days: [10, 11, 12, 13, 14], accent: '#de783e', skyTint: '#e2a36f', sunColor: '#ffbe7d' },
];

export const TOTAL_SEASON_DAYS = 14;
export const DAY_LENGTH_SECONDS = 90;

export const CROP_CATALOG = {
  sunwheat: { id: 'sunwheat', name: 'Golden Sunwheat', shortName: 'Sunwheat', seedPrice: 12, sellPrice: 34, growDays: 2, regrowDays: 0, yieldMin: 3, yieldMax: 4, preferredSeasons: ['spring', 'summer'], seasonMultiplier: 1.25, color: '#efc448', accent: '#d68f24', shape: 'wheat', artisanStation: 'windmill' },
  tomato: { id: 'tomato', name: 'Crimson Heirloom Tomato', shortName: 'Tomato', seedPrice: 24, sellPrice: 46, growDays: 3, regrowDays: 2, yieldMin: 2, yieldMax: 3, preferredSeasons: ['summer'], seasonMultiplier: 1.35, color: '#df3f32', accent: '#ff6e52', shape: 'tomato', artisanStation: 'kettle' },
  lavender: { id: 'lavender', name: 'Royal Lavender', shortName: 'Lavender', seedPrice: 22, sellPrice: 54, growDays: 3, regrowDays: 0, yieldMin: 2, yieldMax: 3, preferredSeasons: ['spring', 'summer'], seasonMultiplier: 1.3, color: '#8f5fe8', accent: '#c29eff', shape: 'lavender', artisanStation: 'apiary' },
  squash: { id: 'squash', name: 'Amber Honey-Squash', shortName: 'Squash', seedPrice: 36, sellPrice: 96, growDays: 4, regrowDays: 0, yieldMin: 2, yieldMax: 2, preferredSeasons: ['summer', 'autumn'], seasonMultiplier: 1.4, color: '#ea862a', accent: '#ffba52', shape: 'squash', artisanStation: 'kettle' },
  frostberry: { id: 'frostberry', name: 'Frost Berry', shortName: 'Frost Berry', seedPrice: 30, sellPrice: 74, growDays: 3, regrowDays: 2, yieldMin: 2, yieldMax: 3, preferredSeasons: ['autumn'], seasonMultiplier: 1.45, color: '#4ea7e8', accent: '#9bd8ff', shape: 'berry', artisanStation: 'kettle' },
  saffron: { id: 'saffron', name: 'Saffron Crocus', shortName: 'Saffron', seedPrice: 44, sellPrice: 128, growDays: 4, regrowDays: 0, yieldMin: 2, yieldMax: 2, preferredSeasons: ['autumn'], seasonMultiplier: 1.5, color: '#b84fe0', accent: '#ff9b26', shape: 'saffron', artisanStation: 'apiary' },
  moonturnip: { id: 'moonturnip', name: 'Moon-Turnip', shortName: 'Turnip', seedPrice: 16, sellPrice: 42, growDays: 2, regrowDays: 0, yieldMin: 3, yieldMax: 4, preferredSeasons: ['spring', 'autumn'], seasonMultiplier: 1.25, color: '#e8dff5', accent: '#9f6cd6', shape: 'turnip', artisanStation: 'windmill' },
  olive: { id: 'olive', name: 'Terraced Olive', shortName: 'Olive', seedPrice: 48, sellPrice: 112, growDays: 4, regrowDays: 2, yieldMin: 2, yieldMax: 3, preferredSeasons: ['spring', 'summer', 'autumn'], seasonMultiplier: 1.3, color: '#6e8c3f', accent: '#b4c977', shape: 'olive', artisanStation: 'windmill' },
};

export const CROP_ORDER = ['sunwheat', 'tomato', 'lavender', 'squash', 'frostberry', 'saffron', 'moonturnip', 'olive'];

export const LIVESTOCK_CATALOG = {
  sheep: { id: 'sheep', name: 'Merino Sheep', produceId: 'wool', produceName: 'Merino Wool', sellPrice: 64, buyPrice: 160, cycleSeconds: 42 },
  hen: { id: 'hen', name: 'Speckled Hen', produceId: 'egg', produceName: 'Farm Egg', sellPrice: 36, buyPrice: 95, cycleSeconds: 28 },
  cow: { id: 'cow', name: 'Alpine Dairy Cow', produceId: 'milk', produceName: 'Alpine Milk', sellPrice: 78, buyPrice: 220, cycleSeconds: 48 },
};

export const ARTISAN_RECIPES = {
  windmill: { id: 'windmill', name: 'Stone Windmill', outputId: 'flour', outputName: 'Artisan Flour', acceptedInputs: ['sunwheat', 'moonturnip', 'olive'], inputCount: 2, outputCount: 2, sellPrice: 92, durationSeconds: 22, worldPos: { x: -10.2, y: 2.2, z: -6.8 }, badgeColor: '#f3d06b' },
  kettle: { id: 'kettle', name: 'Copper Preserves Kettle', outputId: 'preserves', outputName: 'Spiced Preserves', acceptedInputs: ['tomato', 'frostberry', 'squash'], inputCount: 2, outputCount: 2, sellPrice: 138, durationSeconds: 26, worldPos: { x: 6.4, y: 0.2, z: -1.4 }, badgeColor: '#e96448' },
  apiary: { id: 'apiary', name: 'Cedar Apiary', outputId: 'honey', outputName: 'Golden Honey', acceptedInputs: ['lavender', 'saffron'], inputCount: 2, outputCount: 2, sellPrice: 145, durationSeconds: 24, worldPos: { x: 9.8, y: 0.2, z: -0.6 }, badgeColor: '#f5b72f' },
  loom: { id: 'loom', name: 'Timber Loom', outputId: 'cloth', outputName: 'Valley Cloth', acceptedInputs: ['wool'], inputCount: 1, outputCount: 1, sellPrice: 165, durationSeconds: 28, worldPos: { x: 7.6, y: 0.2, z: 1.8 }, badgeColor: '#cc7b4b' },
};

export const UPGRADE_CATALOG = [
  { id: 'aqueduct', name: 'Waterwheel Aqueduct', price: 180, tag: 'Irrigation', summary: 'Auto-waters Lower & Middle terraces every morning from the mountain creek.' },
  { id: 'millstone', name: 'Windmill Millstone', price: 210, tag: 'Artisan', summary: 'Doubles Windmill milling speed and adds +25% Artisan Flour value.' },
  { id: 'kettle_copper', name: 'Hammered Copper Kettle', price: 240, tag: 'Artisan', summary: 'Yields +1 bonus jar of Spiced Preserves per simmering batch.' },
  { id: 'apiary_cedar', name: 'Cedar Apiary Expansion', price: 220, tag: 'Artisan', summary: 'Orbits extra honeybees to produce Golden Honey 35% faster.' },
  { id: 'greenhouse', name: 'Glass Greenhouse', price: 320, tag: 'Structure', summary: 'Protects crops from weather & speeds Upper Terrace growth by +35%.' },
  { id: 'upper_terrace', name: 'Upper Terrace Charter', price: 260, tag: 'Land', summary: 'Unlocks 8 high-altitude fertile plots beneath the Stone Windmill.' },
  { id: 'gilded_scythe', name: 'Gilded Wide Scythe', price: 190, tag: 'Tool', summary: 'Sweeps a 3x3 harvest arc and grants +15% bonus harvest yield.' },
];

export const SEASON_CALENDAR = [
  { day: 1, season: 'spring', weather: 'sunlit', event: 'Spring Planting', marketBonus: 1.0 },
  { day: 2, season: 'spring', weather: 'sunlit', event: 'Valley Dew', marketBonus: 1.0 },
  { day: 3, season: 'spring', weather: 'rain', event: 'Spring Rain', marketBonus: 1.0 },
  { day: 4, season: 'spring', weather: 'sunlit', event: 'Herb Fair (+25%)', marketBonus: 1.25 },
  { day: 5, season: 'summer', weather: 'sunlit', event: 'Solstice Dawn', marketBonus: 1.0 },
  { day: 6, season: 'summer', weather: 'sunlit', event: 'Warm Breeze', marketBonus: 1.0 },
  { day: 7, season: 'summer', weather: 'sunlit', event: 'Golden Mill Market (+30%)', marketBonus: 1.3 },
  { day: 8, season: 'summer', weather: 'rain', event: 'Summer Shower', marketBonus: 1.0 },
  { day: 9, season: 'summer', weather: 'sunlit', event: 'Midsummer Peak', marketBonus: 1.15 },
  { day: 10, season: 'autumn', weather: 'sunlit', event: 'Amber Leaves', marketBonus: 1.0 },
  { day: 11, season: 'autumn', weather: 'rain', event: 'Artisan Rain Day', marketBonus: 1.15 },
  { day: 12, season: 'autumn', weather: 'sunlit', event: 'Merchant Caravan (+35%)', marketBonus: 1.35 },
  { day: 13, season: 'autumn', weather: 'sunlit', event: 'Festival Eve', marketBonus: 1.2 },
  { day: 14, season: 'autumn', weather: 'sunset', event: 'Harvest Festival (2x)', marketBonus: 2.0 },
];

export const PATRON_ORDER_TEMPLATES = [
  { id: 'order_baker', patron: 'Millhouse Baker', title: 'Golden Hearth Loaf', requirements: { flour: 3, honey: 2 }, rewardGold: 240 },
  { id: 'order_innkeeper', patron: 'Terrace Innkeeper', title: 'Autumn Pantry Crate', requirements: { preserves: 2, tomato: 4, egg: 3 }, rewardGold: 295 },
  { id: 'order_weaver', patron: 'Valley Weaver', title: 'Festival Tapestry', requirements: { cloth: 2, lavender: 4 }, rewardGold: 340 },
  { id: 'order_mayor', patron: 'Mayor Aurelia', title: 'Grand Harvest Feast', requirements: { squash: 3, saffron: 2, milk: 2 }, rewardGold: 460 },
];

export const ITEM_METADATA = {
  sunwheat: { label: 'Sunwheat', short: 'Sunwheat', color: '#efc448', category: 'crop', sellPrice: 34 },
  tomato: { label: 'Tomato', short: 'Tomato', color: '#df3f32', category: 'crop', sellPrice: 46 },
  lavender: { label: 'Lavender', short: 'Lavender', color: '#8f5fe8', category: 'crop', sellPrice: 54 },
  squash: { label: 'Squash', short: 'Squash', color: '#ea862a', category: 'crop', sellPrice: 96 },
  frostberry: { label: 'Frost Berry', short: 'Berry', color: '#4ea7e8', category: 'crop', sellPrice: 74 },
  saffron: { label: 'Saffron', short: 'Saffron', color: '#c45fe6', category: 'crop', sellPrice: 128 },
  moonturnip: { label: 'Turnip', short: 'Turnip', color: '#dfd4f0', category: 'crop', sellPrice: 42 },
  olive: { label: 'Olive', short: 'Olive', color: '#789844', category: 'crop', sellPrice: 112 },
  egg: { label: 'Farm Egg', short: 'Eggs', color: '#f3d9a4', category: 'livestock', sellPrice: 36 },
  wool: { label: 'Merino Wool', short: 'Wool', color: '#f5efe2', category: 'livestock', sellPrice: 64 },
  milk: { label: 'Alpine Milk', short: 'Milk', color: '#eef7ff', category: 'livestock', sellPrice: 78 },
  flour: { label: 'Artisan Flour', short: 'Flour', color: '#f6e1aa', category: 'artisan', sellPrice: 92 },
  preserves: { label: 'Preserves', short: 'Jam', color: '#e55442', category: 'artisan', sellPrice: 138 },
  honey: { label: 'Golden Honey', short: 'Honey', color: '#f4b52c', category: 'artisan', sellPrice: 145 },
  cloth: { label: 'Valley Cloth', short: 'Cloth', color: '#d0764a', category: 'artisan', sellPrice: 165 },
};

export function getCalendarDay(day) {
  return SEASON_CALENDAR[Math.max(1, Math.min(TOTAL_SEASON_DAYS, Math.floor(day))) - 1];
}

export function getSeasonInfo(day) {
  const cal = getCalendarDay(day);
  return SEASONS.find((s) => s.id === cal.season) || SEASONS[0];
}

export function getCropMarketPrice(cropId, day) {
  const crop = CROP_CATALOG[cropId];
  if (!crop) return 20;
  const cal = getCalendarDay(day);
  const boost = crop.preferredSeasons.includes(cal.season) ? crop.seasonMultiplier : 1.0;
  return Math.round(crop.sellPrice * boost * cal.marketBonus);
}

export function formatGameClock(dayProgress) {
  const totalMinutes = Math.floor(360 + dayProgress * 900);
  return `${String(Math.floor(totalMinutes / 60) % 24).padStart(2, '0')}:${String(Math.floor((totalMinutes % 60) / 5) * 5).padStart(2, '0')}`;
}
