import {
	CROP_CATALOG, CROP_ORDER, DAY_LENGTH_SECONDS, ITEM_METADATA, KEEP_CRATE_LIMIT,
	PATRON_ORDER_TEMPLATES, TOTAL_SEASON_DAYS, UPGRADE_CATALOG, getCalendarDay, getCropMarketPrice, getSeasonInfo,
} from './season-catalog.js';
import { ArtisanWorkshopSystem } from './artisan-craft.js';
import { LivestockHerdSystem } from './livestock-herd.js';

export const TOOLS = [
	{ id: 'hoe', key: '1', label: 'Iron Hoe', action: 'Till' },
	{ id: 'watering', key: '2', label: 'Copper Can', action: 'Water' },
	{ id: 'scythe', key: '3', label: 'Gilded Scythe', action: 'Harvest' },
	{ id: 'seeds', key: '4', label: 'Seed Satchel', action: 'Plant' },
	{ id: 'interact', key: '5', label: 'Farm Hand', action: 'Tend' },
	{ id: 'bell', key: '6', label: 'Dusk Bell', action: 'Sleep' },
];

export const TERRACE_TIERS = [
	{ id: 0, name: 'Lower Meadow Terrace', y: 0.0, cols: 4, rows: 4, startX: -4.2, startZ: 0.85, spacing: 1.78, unlockedByDefault: true },
	{ id: 1, name: 'Middle Sunlit Terrace', y: 1.0, cols: 4, rows: 3, startX: -5.5, startZ: -4.65, spacing: 1.78, unlockedByDefault: true },
	{ id: 2, name: 'Upper Mill Terrace', y: 2.1, cols: 4, rows: 2, startX: -5.1, startZ: -8.65, spacing: 1.78, unlockedByDefault: false },
];

export class FarmSimulation {
	constructor() {
		this.day = 1;
		this.dayTime = 0.25;
		this.gold = 140;
		this.lifetimeGold = 140;
		this.selectedTool = 'scythe';
		this.selectedSeed = 'sunwheat';
		this.keepCrateItem = 'sunwheat';
		this.upgrades = new Set();
		this.plots = [];
		this.seeds = {};
		this.harvest = {};
		this.activeOrders = [];
		this.completedOrders = 0;
		this.ledgerOpen = false;
		this.almanacOpen = false;
		this.ordersDrawerOpen = false;
		this.lastLedger = null;
		this.todayRevenue = { crops: 0, artisan: 0, livestock: 0, orders: 0, itemsSold: [] };
		this.farmer = { x: -1.4, y: 0, z: 3.1, facing: -0.45, walkPhase: 0, swingTimer: 0, swingDuration: 0.36, swingTool: 'scythe', swingTarget: null, isMoving: false };
		this.workshops = new ArtisanWorkshopSystem();
		this.livestock = new LivestockHerdSystem();
		this.events = [];

		this.initInventories();
		this.buildTerracePlots();
		this.seedStarterFarmLayout();
		this.refreshPatronOrders();
	}

	initInventories() {
		for (const id of CROP_ORDER) { this.seeds[id] = 0; this.harvest[id] = 0; }
		Object.assign(this.seeds, { sunwheat: 6, tomato: 4, lavender: 3, squash: 2, moonturnip: 3 });
		Object.assign(this.harvest, { sunwheat: 2, tomato: 1, egg: 1, wool: 0, flour: 0, honey: 0, preserves: 0, cloth: 0, milk: 0 });
	}

	buildTerracePlots() {
		this.plots = [];
		let idx = 0;
		for (const t of TERRACE_TIERS) {
			for (let r = 0; r < t.rows; r++) {
				for (let c = 0; c < t.cols; c++) {
					this.plots.push({
						id: idx++, tier: t.id, col: c, row: r,
						x: Number((t.startX + c * t.spacing).toFixed(2)), y: t.y, z: Number((t.startZ + r * t.spacing).toFixed(2)),
						unlocked: t.unlockedByDefault, tilled: false, watered: false, fertility: 1 + t.id * 0.15,
						cropId: null, stage: 0, growthPoints: 0, harvestFlash: 0,
					});
				}
			}
		}
	}

	seedStarterFarmLayout() {
		const starter = [
			[0, 'sunwheat', 3, 1], [1, 'sunwheat', 3, 1], [2, 'tomato', 2, 1], [3, 'tomato', 2, 1],
			[4, 'sunwheat', 2, 1], [5, 'lavender', 3, 1], [6, 'lavender', 1, 1], [7, 'squash', 1, 1],
			[8, 'moonturnip', 3, 1], [9, 'moonturnip', 1, 1], [10, 'sunwheat', 0, 1], [11, 'tomato', 0, 0],
			[12, null, 0, 0], [13, null, 0, 1],
			[16, 'lavender', 3, 1], [17, 'lavender', 2, 1], [18, 'squash', 2, 1], [19, 'tomato', 2, 1],
			[20, 'sunwheat', 3, 1], [21, 'sunwheat', 2, 1], [22, 'frostberry', 1, 1], [23, 'saffron', 1, 1],
		];
		for (const [i, crop, st, wat] of starter) {
			const p = this.plots[i];
			if (!p) continue;
			p.tilled = true; p.watered = Boolean(wat);
			if (crop) { p.cropId = crop; p.stage = st; p.growthPoints = (st / 3) * CROP_CATALOG[crop].growDays; }
		}
	}

	refreshPatronOrders() {
		this.activeOrders = PATRON_ORDER_TEMPLATES.map((tpl) => ({ ...tpl, requirements: { ...tpl.requirements }, fulfilled: false }));
	}

	getCalendar() { return getCalendarDay(this.day); }
	getSeason() { return getSeasonInfo(this.day); }
	getWeather() { return this.getCalendar().weather; }
	isLowTerraceFlooded() { return Boolean(this.getCalendar().highWater); }

	getGroundHeightAt(x, z) {
		if (z <= -6.0 && x <= 2.3) return 2.1;
		if (z <= -4.4 && x >= 5.2) return 1.2;
		if (z <= -0.25 && x <= 2.5) return 1.0;
		if (x >= 5.2 && z >= -3.5 && z <= 3.1) return 0.2;
		return 0.0;
	}

	getPlotAtWorld(x, z, maxDist = 1.05) {
		let best = null, bestD = maxDist;
		for (const p of this.plots) {
			const d = Math.hypot(p.x - x, p.z - z);
			if (d < bestD) { bestD = d; best = p; }
		}
		return best;
	}

	getPlotInFrontOfFarmer() {
		const rx = this.farmer.x + Math.sin(this.farmer.facing) * 1.45;
		const rz = this.farmer.z + Math.cos(this.farmer.facing) * 1.45;
		return this.getPlotAtWorld(rx, rz, 1.45) || this.getPlotAtWorld(this.farmer.x, this.farmer.z, 1.35);
	}

	addHarvestItem(itemId, qty) { this.harvest[itemId] = (this.harvest[itemId] || 0) + qty; }
	pushEvent(type, payload) { this.events.push({ type, ...payload }); if (this.events.length > 40) this.events.shift(); }
	drainEvents() { const out = this.events.slice(); this.events.length = 0; return out; }

	selectTool(toolId) { if (TOOLS.some((t) => t.id === toolId)) { this.selectedTool = toolId; return true; } return false; }
	selectSeed(cropId) { if (CROP_CATALOG[cropId]) { this.selectedSeed = cropId; this.selectedTool = 'seeds'; return true; } return false; }

	toggleKeepCrate(itemId) {
		if (!ITEM_METADATA[itemId]) return false;
		this.keepCrateItem = this.keepCrateItem === itemId ? null : itemId;
		this.pushEvent('toast', { text: this.keepCrateItem ? `Keep Crate: ${ITEM_METADATA[itemId].label} (holds up to ${KEEP_CRATE_LIMIT})` : 'Keep Crate cleared — all harvest ships at dusk.' });
		return true;
	}

	cycleKeepCrate() {
		const held = Object.keys(ITEM_METADATA).filter((id) => (this.harvest[id] || 0) > 0);
		if (!held.length) { this.keepCrateItem = null; this.pushEvent('toast', { text: 'Keep Crate cleared — harvest basket is empty.' }); return null; }
		const i = held.indexOf(this.keepCrateItem);
		this.keepCrateItem = i === -1 ? held[0] : i + 1 < held.length ? held[i + 1] : null;
		this.pushEvent('toast', { text: this.keepCrateItem ? `Keep Crate: ${ITEM_METADATA[this.keepCrateItem].label} (holds up to ${KEEP_CRATE_LIMIT})` : 'Keep Crate cleared — all harvest ships at dusk.' });
		return this.keepCrateItem;
	}

	getKeptQty(itemId) {
		if (!itemId || itemId !== this.keepCrateItem) return 0;
		return Math.min(KEEP_CRATE_LIMIT, this.harvest[itemId] || 0);
	}

	getSellableQty(itemId) {
		const have = this.harvest[itemId] || 0;
		return Math.max(0, have - this.getKeptQty(itemId));
	}

	cycleSeed(dir = 1) {
		this.selectedSeed = CROP_ORDER[(CROP_ORDER.indexOf(this.selectedSeed) + dir + CROP_ORDER.length) % CROP_ORDER.length];
		this.selectedTool = 'seeds';
		return this.selectedSeed;
	}

	buySeed(cropId, qty = 3) {
		const cfg = CROP_CATALOG[cropId];
		if (!cfg || this.gold < cfg.seedPrice * qty) return false;
		this.gold -= cfg.seedPrice * qty;
		this.seeds[cropId] = (this.seeds[cropId] || 0) + qty;
		this.pushEvent('purchase', { label: `+${qty} ${cfg.shortName} Seeds`, cost: cfg.seedPrice * qty });
		return true;
	}

	buyUpgrade(upgradeId) {
		if (this.upgrades.has(upgradeId)) return false;
		const upg = UPGRADE_CATALOG.find((u) => u.id === upgradeId);
		if (!upg || this.gold < upg.price) return false;
		this.gold -= upg.price;
		this.upgrades.add(upgradeId);
		if (upgradeId === 'upper_terrace') this.plots.forEach((p) => { if (p.tier === 2) { p.unlocked = true; p.tilled = true; } });
		if (upgradeId === 'aqueduct') this.plots.forEach((p) => { if (p.unlocked && p.tilled && p.tier <= 1) p.watered = true; });
		if (upgradeId === 'greenhouse') this.plots.forEach((p) => { if (p.unlocked && p.tilled && p.tier === 2) p.watered = true; });
		this.pushEvent('upgrade', { id: upgradeId, name: upg.name });
		return true;
	}

	performToolAt(worldX, worldZ) {
		const tool = this.selectedTool;
		const dx = worldX - this.farmer.x, dz = worldZ - this.farmer.z;
		if (Math.hypot(dx, dz) > 0.15) this.farmer.facing = Math.atan2(dx, dz);
		if (tool === 'bell') { this.endDay(); return { ok: true, action: 'sleep' }; }

		Object.assign(this.farmer, { swingTimer: this.farmer.swingDuration, swingTool: tool, swingTarget: { x: worldX, z: worldZ } });

		const st = this.workshops.findNearestStation(worldX, worldZ, 2.7);
		if (st && (tool === 'interact' || Math.hypot(st.worldPos.x - worldX, st.worldPos.z - worldZ) < 2.2)) {
			const res = this.workshops.interactWithStation(st.id, this);
			this.pushEvent('artisan', res);
			return res;
		}
		const ani = this.livestock.findNearestAnimal(worldX, worldZ, tool === 'interact' ? 2.9 : 1.55);
		if (ani && (tool === 'interact' || Math.hypot(ani.x - worldX, ani.z - worldZ) < 1.45)) {
			const res = this.livestock.interactWithAnimal(ani, this);
			this.pushEvent('livestock', res);
			return res;
		}
		if (Math.hypot(worldX + 9.4, worldZ - 5.2) < 2.6) {
			const earned = this.shipAllHarvest();
			if (earned > 0) { this.pushEvent('sell', { earned, x: -9.4, y: 1.2, z: 5.2 }); return { ok: true, action: 'sell', earned }; }
		}
		if (Math.hypot(worldX - 8.2, worldZ + 4.2) < 2.1) { this.endDay(); return { ok: true, action: 'sleep' }; }

		const plot = this.getPlotAtWorld(worldX, worldZ, 1.45);
		if (!plot) return { ok: false, action: 'miss' };
		if (!plot.unlocked) { this.pushEvent('toast', { text: 'Unlock Upper Terrace Charter in Almanac (Tab)!' }); return { ok: false, action: 'locked' }; }

		if (tool === 'hoe') {
			if (plot.tilled) return { ok: false, action: 'already_tilled' };
			plot.tilled = true;
			plot.watered = this.getWeather() === 'rain' || (this.upgrades.has('aqueduct') && plot.tier <= 1) || (this.upgrades.has('greenhouse') && plot.tier === 2);
			this.pushEvent('till', { plot });
			return { ok: true, action: 'till', plot };
		}
		if (tool === 'watering') {
			let count = 0;
			for (const t of this.getAreaPlots(plot, 0)) if (t.unlocked && t.tilled && !t.watered) { t.watered = true; count++; }
			if (count > 0 || plot.tilled) { plot.watered = true; this.pushEvent('water', { plot, count: Math.max(1, count) }); return { ok: true, action: 'water', plot, count }; }
			return { ok: false, action: 'needs_till' };
		}
		if (tool === 'seeds') {
			if (!plot.tilled) {
				this.pushEvent('toast', { text: 'Till soil with Iron Hoe (1) first!' });
				return { ok: false, action: 'needs_till' };
			}
			if (plot.cropId) return { ok: false, action: 'occupied' };
			if ((this.seeds[this.selectedSeed] || 0) <= 0) { this.pushEvent('toast', { text: `Out of ${CROP_CATALOG[this.selectedSeed].shortName} seeds — buy in Almanac (Tab)` }); return { ok: false, action: 'no_seeds' }; }
			this.seeds[this.selectedSeed] -= 1;
			plot.cropId = this.selectedSeed; plot.stage = 0; plot.growthPoints = 0;
			if (this.getWeather() === 'rain' || (this.upgrades.has('greenhouse') && plot.tier === 2)) plot.watered = true;
			this.pushEvent('plant', { plot, cropId: this.selectedSeed });
			return { ok: true, action: 'plant', plot, cropId: this.selectedSeed };
		}
		if (tool === 'scythe') {
			const totals = {};
			let picked = 0;
			const hitPlots = [];
			const hasWide = this.upgrades.has('gilded_scythe');
			for (const t of this.getAreaPlots(plot, hasWide ? 1 : 0)) {
				if (t.unlocked && t.cropId && t.stage >= 3) {
					const cfg = CROP_CATALOG[t.cropId];
					const qty = cfg.yieldMin + ((t.id + this.day) % (cfg.yieldMax - cfg.yieldMin + 1)) + (hasWide ? 1 : 0);
					this.addHarvestItem(t.cropId, qty);
					totals[t.cropId] = (totals[t.cropId] || 0) + qty;
					picked += qty;
					t.harvestFlash = 1.0;
					hitPlots.push(t);
					if (cfg.regrowDays > 0) { t.stage = 2; t.growthPoints = Math.max(0, cfg.growDays - cfg.regrowDays); }
					else { t.cropId = null; t.stage = 0; t.growthPoints = 0; }
				}
			}
			if (picked > 0) { this.pushEvent('harvest', { plot, totals, totalPicked: picked, hitPlots }); return { ok: true, action: 'harvest', totals, totalPicked: picked, hitPlots }; }
			return { ok: false, action: 'not_ripe' };
		}
		if (tool === 'interact') {
			if (plot.cropId && plot.stage >= 3) { this.selectedTool = 'scythe'; const r = this.performToolAt(plot.x, plot.z); this.selectedTool = 'interact'; return r; }
			if (plot.tilled && !plot.watered) { plot.watered = true; this.pushEvent('water', { plot, count: 1 }); return { ok: true, action: 'water', plot }; }
		}
		return { ok: false, action: 'noop' };
	}

	// Exact same-terrace grid neighborhood: radiusSteps=0 (1 plot), radiusSteps=1 (true 3x3 = up to 9 plots)
	getAreaPlots(center, radiusSteps = 0) {
		return this.plots.filter((p) => p.tier === center.tier && Math.abs(p.col - center.col) <= radiusSteps && Math.abs(p.row - center.row) <= radiusSteps);
	}

	canFulfillOrder(orderId) {
		const o = this.activeOrders.find((x) => x.id === orderId);
		return Boolean(o && !o.fulfilled && Object.entries(o.requirements).every(([id, n]) => (this.harvest[id] || 0) >= n));
	}

	fulfillOrder(orderId) {
		const o = this.activeOrders.find((x) => x.id === orderId);
		if (!o || !this.canFulfillOrder(orderId)) return false;
		for (const [id, n] of Object.entries(o.requirements)) this.harvest[id] -= n;
		o.fulfilled = true; this.completedOrders += 1;
		this.gold += o.rewardGold; this.lifetimeGold += o.rewardGold; this.todayRevenue.orders += o.rewardGold;
		this.pushEvent('order_complete', { order: o });
		return true;
	}

	estimateHarvestValue() {
		const cal = this.getCalendar();
		let total = 0;
		for (const id of Object.keys(ITEM_METADATA)) {
			const qty = this.getSellableQty(id);
			if (qty <= 0) continue;
			const m = ITEM_METADATA[id];
			let price = m.category === 'crop' ? getCropMarketPrice(id, this.day) : Math.round(m.sellPrice * cal.marketBonus);
			if (id === 'flour' && this.upgrades.has('millstone')) price = Math.round(price * 1.25);
			total += price * qty;
		}
		return total;
	}

	shipAllHarvest() {
		const cal = this.getCalendar();
		let earned = 0;
		for (const id of Object.keys(ITEM_METADATA)) {
			const qty = this.getSellableQty(id);
			if (qty <= 0) continue;
			const m = ITEM_METADATA[id];
			let price = m.category === 'crop' ? getCropMarketPrice(id, this.day) : Math.round(m.sellPrice * cal.marketBonus);
			if (id === 'flour' && this.upgrades.has('millstone')) price = Math.round(price * 1.25);
			const line = price * qty;
			earned += line;
			this.todayRevenue[m.category === 'crop' ? 'crops' : m.category] += line;
			const existing = this.todayRevenue.itemsSold.find((row) => row.itemId === id);
			if (existing) { existing.qty += qty; existing.total += line; }
			else this.todayRevenue.itemsSold.push({ itemId: id, label: m.label, qty, total: line });
			this.harvest[id] = Math.max(0, (this.harvest[id] || 0) - qty);
		}
		this.gold += earned; this.lifetimeGold += earned;
		return earned;
	}

	endDay() {
		const shippedNow = this.shipAllHarvest(), cal = this.getCalendar(), rev = this.todayRevenue;
		const keptQty = this.getKeptQty(this.keepCrateItem);
		const keptNote = keptQty > 0 ? { itemId: this.keepCrateItem, label: ITEM_METADATA[this.keepCrateItem]?.label || this.keepCrateItem, qty: keptQty } : null;
		this.lastLedger = {
			day: this.day, seasonName: this.getSeason().name, eventName: cal.event, marketBonus: cal.marketBonus,
			crops: rev.crops, artisan: rev.artisan, livestock: rev.livestock, orders: rev.orders,
			itemsSold: rev.itemsSold.slice(0, 8), totalEarned: rev.crops + rev.artisan + rev.livestock + rev.orders,
			endingGold: this.gold, lifetimeGold: this.lifetimeGold, isFestival: this.day === TOTAL_SEASON_DAYS, shippedNow, keptNote,
		};
		this.ledgerOpen = true; this.almanacOpen = false; this.ordersDrawerOpen = false;
		this.pushEvent('day_end', { ledger: this.lastLedger });
	}

	startNextDay() {
		const wasHighWater = this.isLowTerraceFlooded();
		this.ledgerOpen = false;
		this.todayRevenue = { crops: 0, artisan: 0, livestock: 0, orders: 0, itemsSold: [] };
		if (this.day >= TOTAL_SEASON_DAYS) { this.day = 1; this.refreshPatronOrders(); } else this.day += 1;
		this.dayTime = this.day === TOTAL_SEASON_DAYS ? 0.48 : 0.08;
		const w = this.getWeather(), hasAq = this.upgrades.has('aqueduct'), hasGh = this.upgrades.has('greenhouse');
		for (const p of this.plots) {
			const upperProtected = hasGh && p.tier === 2;
			const floodStalled = wasHighWater && p.tier === 0;
			if (p.cropId && !floodStalled && (p.watered || upperProtected)) {
				const cfg = CROP_CATALOG[p.cropId];
				p.growthPoints = Math.min(cfg.growDays, p.growthPoints + p.fertility * (upperProtected ? 1.35 : 1));
				const r = p.growthPoints / cfg.growDays;
				p.stage = r >= 1 ? 3 : r >= 0.62 ? 2 : r >= 0.28 ? 1 : 0;
			}
			p.watered = w === 'rain' || (hasAq && p.tilled && p.tier <= 1) || (upperProtected && p.tilled);
		}
		this.workshops.advanceOvernight();
		this.livestock.advanceMorning();
		if (this.isLowTerraceFlooded()) this.pushEvent('toast', { text: 'High Water! Creek floods Lower Terrace — Middle & Upper beds keep growing for D12 +35%!' });
		this.pushEvent('morning', { day: this.day, weather: w });
	}

	update(dt, elapsed) {
		if (this.farmer.swingTimer > 0) this.farmer.swingTimer = Math.max(0, this.farmer.swingTimer - dt);
		for (const p of this.plots) if (p.harvestFlash > 0) p.harvestFlash = Math.max(0, p.harvestFlash - dt * 1.4);
		if (!this.ledgerOpen && !this.almanacOpen) {
			this.dayTime += dt / DAY_LENGTH_SECONDS;
			if (this.dayTime >= 1.0) { this.dayTime = 1.0; this.endDay(); }
			for (const stId of this.workshops.update(dt)) this.pushEvent('artisan_ready', { stationId: stId });
			this.livestock.update(dt, elapsed);
		}
	}
}
