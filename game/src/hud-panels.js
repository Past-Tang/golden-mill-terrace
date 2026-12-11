import * as THREE from 'three';
import {
	ARTISAN_RECIPES, CROP_CATALOG, CROP_ORDER, ITEM_METADATA, KEEP_CRATE_LIMIT,
	SEASON_CALENDAR, TOTAL_SEASON_DAYS, UPGRADE_CATALOG, formatGameClock, getCropMarketPrice,
} from './season-catalog.js';
import { TOOLS } from './farm-simulation.js';

const TOOL_SVGS = {
	hoe: `<svg viewBox="0 0 24 24" class="ico"><path d="M4 20 L15 9" stroke="#8a562a" stroke-width="2.6" stroke-linecap="round"/><path d="M13 6 L20 10 L17 13 L12 9 Z" fill="#cfdce6" stroke="#3c464f" stroke-width="1.2"/></svg>`,
	watering: `<svg viewBox="0 0 24 24" class="ico"><rect x="6" y="10" width="10" height="9" rx="2" fill="#d97a3e" stroke="#613114" stroke-width="1.3"/><path d="M16 13 L21 9" stroke="#d97a3e" stroke-width="2.4" stroke-linecap="round"/><path d="M8 10 C8 6 14 6 14 10" fill="none" stroke="#613114" stroke-width="1.7"/><circle cx="21" cy="8" r="1.6" fill="#6bd0f5"/></svg>`,
	scythe: `<svg viewBox="0 0 24 24" class="ico"><path d="M6 21 C8 14 11 9 16 5" fill="none" stroke="#7a4a21" stroke-width="2.6" stroke-linecap="round"/><path d="M15 5 C20 6 22 11 19 15 C18 11 15 9 12 8 Z" fill="#f7ca44" stroke="#80550a" stroke-width="1.2"/></svg>`,
	seeds: `<svg viewBox="0 0 24 24" class="ico"><path d="M7 11 C6 18 8 20 12 20 C16 20 18 18 17 11 L15 8 L9 8 Z" fill="#dfb974" stroke="#6c4a1d" stroke-width="1.4"/><path d="M9 8 L15 8" stroke="#c94b32" stroke-width="2.2"/><circle cx="12" cy="14" r="2.2" fill="#63a844"/></svg>`,
	interact: `<svg viewBox="0 0 24 24" class="ico"><circle cx="12" cy="12" r="7" fill="#f3d482" stroke="#785217" stroke-width="1.5"/><path d="M12 8 L12 16 M8 12 L16 12" stroke="#5b3714" stroke-width="2.2" stroke-linecap="round"/></svg>`,
	bell: `<svg viewBox="0 0 24 24" class="ico"><path d="M12 4 C8 4 6 7 6 12 L4 16 L20 16 L18 12 C18 7 16 4 12 4 Z" fill="#f0c048" stroke="#734c10" stroke-width="1.4"/><circle cx="12" cy="18.5" r="2" fill="#8f5d14"/></svg>`,
};

export function createItemDotSvg(color) {
	return `<span class="item-swatch" style="background:${color}"></span>`;
}

export class HudController {
	constructor(sim, callbacks) {
		this.sim = sim;
		this.callbacks = callbacks;
		this.floaters = [];
		this.projVec = new THREE.Vector3();
		this.lastRenderKey = '';
		this.toastTimer = 0;
		this.muted = false;
		this.harvestExpanded = false;
		this.stationBadgeEls = new Map();
		this.floodBadgeEl = null;

		this.elTopBar = document.getElementById('hud-top');
		this.elActiveOrder = document.getElementById('hud-active-order');
		this.elBottomDock = document.getElementById('hud-bottom');
		this.elOrdersDrawer = document.getElementById('orders-drawer');
		this.elAlmanacModal = document.getElementById('almanac-modal');
		this.elLedgerModal = document.getElementById('ledger-modal');
		this.elWorldOverlay = document.getElementById('world-overlay');
		this.elToast = document.getElementById('hud-toast');

		this.bindDelegatedClicks();
		this.renderAll(true);
	}

	bindDelegatedClicks() {
		document.addEventListener('click', (e) => {
			const btn = e.target.closest('[data-action]');
			if (!btn) return;
			const { action, value: val } = btn.dataset;
			this.callbacks.onAudioUnlock?.();

			if (action === 'select-tool') { this.sim.selectTool(val); if (val === 'bell') this.sim.endDay(); }
			else if (action === 'select-seed') this.sim.selectSeed(val);
			else if (action === 'toggle-keep') this.sim.toggleKeepCrate(val);
			else if (action === 'toggle-harvest-expand') this.harvestExpanded = !this.harvestExpanded;
			else if (action === 'toggle-almanac') { this.sim.almanacOpen = !this.sim.almanacOpen; if (this.sim.almanacOpen) this.sim.ordersDrawerOpen = false; }
			else if (action === 'toggle-orders') { this.sim.ordersDrawerOpen = !this.sim.ordersDrawerOpen; if (this.sim.ordersDrawerOpen) this.sim.almanacOpen = false; }
			else if (action === 'end-day') this.sim.endDay();
			else if (action === 'next-day') this.sim.startNextDay();
			else if (action === 'ship-all') {
				const earned = this.sim.shipAllHarvest();
				if (earned > 0) this.sim.pushEvent('sell', { earned, x: -9.4, y: 1.2, z: 5.2 });
				else this.showToast('Nothing above Keep Crate reserve to ship.');
			} else if (action === 'buy-seed') {
				if (!this.sim.buySeed(val, 3)) this.showToast('Not enough gold for seeds.');
			} else if (action === 'buy-upgrade') {
				if (!this.sim.buyUpgrade(val)) this.showToast('Need more gold for this upgrade.');
			} else if (action === 'deliver-order') {
				if (!this.sim.fulfillOrder(val)) this.showToast('Gather all required items to deliver this order.');
			} else if (action === 'toggle-mute') {
				this.muted = Boolean(this.callbacks.onToggleMute?.());
			} else if (action === 'close-modals') {
				this.sim.almanacOpen = false;
				this.sim.ordersDrawerOpen = false;
			}

			this.renderAll(true);
		});
	}

	showToast(text) {
		if (!this.elToast) return;
		this.elToast.textContent = text;
		this.elToast.classList.add('visible');
		this.toastTimer = 2.6;
	}

	spawnWorldCallout(text, x, y, z, accent = 'gold') {
		const el = document.createElement('div');
		el.className = `world-callout callout-${accent}`;
		el.textContent = text;
		this.elWorldOverlay.appendChild(el);
		const entry = { el, x, y, z, life: 2.2 };
		this.floaters.push(entry);
		return entry;
	}

	renderTopBar() {
		const season = this.sim.getSeason(), cal = this.sim.getCalendar();
		const wIcon = cal.highWater ? '🌊' : cal.weather === 'rain' ? '🌧' : cal.weather === 'sunset' ? '🌅' : '☀';
		const wLabel = cal.highWater ? 'High Water' : cal.weather === 'rain' ? 'Rainy' : cal.weather === 'sunset' ? 'Festival Dusk' : 'Sunlit';
		const left = TOTAL_SEASON_DAYS - this.sim.day;
		this.elTopBar.innerHTML = `<div class="top-group top-left"><span class="season-pill season-${season.id}">${season.name.toUpperCase()}</span><span class="day-counter">DAY ${this.sim.day} / ${TOTAL_SEASON_DAYS}</span><span class="divider"></span><span class="clock-pill">${formatGameClock(this.sim.dayTime)}</span><span class="weather-pill weather-${cal.weather}">${wIcon} ${wLabel}</span></div><div class="top-group top-right"><span class="gold-pill"><span class="coin-dot"></span>${this.sim.gold}g</span><span class="fest-pill">${left === 0 ? 'Harvest Festival Today!' : `Festival in ${left}d`}</span><button class="wood-btn ${this.sim.almanacOpen ? 'active' : ''}" data-action="toggle-almanac">Almanac <kbd>Tab</kbd></button><button class="wood-btn ${this.sim.ordersDrawerOpen ? 'active' : ''}" data-action="toggle-orders">Orders <kbd>O</kbd></button><button class="wood-btn accent-btn" data-action="end-day">End Day <kbd>R</kbd></button><button class="wood-btn mute-btn" data-action="toggle-mute" title="Toggle Audio (M)">${this.muted ? '🔇' : '🔊'}</button></div>`;
	}

	renderActiveOrderCard() {
		const order = !this.sim.ordersDrawerOpen && !this.sim.almanacOpen && !this.sim.ledgerOpen ? this.sim.activeOrders.find((o) => !o.fulfilled) : null;
		if (!order) { this.elActiveOrder.classList.add('hidden'); return; }
		this.elActiveOrder.classList.remove('hidden');
		const ready = this.sim.canFulfillOrder(order.id);
		const reqs = Object.entries(order.requirements).map(([id, need]) => {
			const have = this.sim.harvest[id] || 0, m = ITEM_METADATA[id] || { label: id, color: '#eab543' };
			return `<div class="order-req ${have >= need ? 'met' : ''}">${createItemDotSvg(m.color)}<span>${m.label}</span><strong>${Math.min(have, need)}/${need}</strong></div>`;
		}).join('');
		this.elActiveOrder.innerHTML = `<div class="mini-card-head"><div><div class="mini-kicker">PATRON ORDER</div><div class="mini-title">${order.title}</div></div><span class="reward-tag">+${order.rewardGold}g</span></div><div class="order-req-list">${reqs}</div>${ready ? `<button class="deliver-btn ready" data-action="deliver-order" data-value="${order.id}">Deliver Order</button>` : `<div class="mini-sub">By ${order.patron}</div>`}`;
	}

	renderBottomDock() {
		const tools = TOOLS.map((t) => `<button class="tool-slot ${this.sim.selectedTool === t.id ? 'active' : ''}" data-action="select-tool" data-value="${t.id}" title="${t.label} (${t.key})"><span class="slot-key">${t.key}</span>${TOOL_SVGS[t.id] || ''}<span class="slot-label">${t.action}</span></button>`).join('');

		const allSeeds = CROP_ORDER.filter((id) => (this.sim.seeds[id] || 0) > 0);
		const seedShown = allSeeds.slice(0, 4);
		if (allSeeds.includes(this.sim.selectedSeed) && !seedShown.includes(this.sim.selectedSeed)) seedShown[seedShown.length - 1] = this.sim.selectedSeed;
		const seedOverflow = allSeeds.length - seedShown.length;
		const seedsHtml = seedShown.length
			? seedShown.map((id) => {
				const c = CROP_CATALOG[id], active = this.sim.selectedTool === 'seeds' && this.sim.selectedSeed === id;
				return `<button class="inv-chip seed-chip ${active ? 'active' : ''}" data-action="select-seed" data-value="${id}">${createItemDotSvg(c.color)}<span class="chip-name">${c.shortName}</span><span class="chip-qty">&times;${this.sim.seeds[id]}</span></button>`;
			}).join('') + (seedOverflow > 0 ? `<span class="overflow-chip">+${seedOverflow}</span>` : '')
			: '<span class="empty-chip">Empty — buy in Almanac</span>';

		const allHarvest = Object.keys(ITEM_METADATA).filter((id) => (this.sim.harvest[id] || 0) > 0);
		if (this.sim.keepCrateItem && allHarvest.includes(this.sim.keepCrateItem)) {
			allHarvest.splice(allHarvest.indexOf(this.sim.keepCrateItem), 1);
			allHarvest.unshift(this.sim.keepCrateItem);
		}
		if (allHarvest.length <= 5) this.harvestExpanded = false;
		const harvShown = this.harvestExpanded ? allHarvest : allHarvest.slice(0, 5);
		const harvOverflow = allHarvest.length - harvShown.length;
		const expBtn = this.harvestExpanded && allHarvest.length > 5 ? '<button class="overflow-chip" data-action="toggle-harvest-expand">Less</button>' : harvOverflow > 0 ? `<button class="overflow-chip" data-action="toggle-harvest-expand">+${harvOverflow}</button>` : '';
		const harvHtml = harvShown.length
			? harvShown.map((id) => {
				const m = ITEM_METADATA[id], kept = id === this.sim.keepCrateItem;
				return `<button class="inv-chip harvest-chip ${kept ? 'kept' : ''}" data-action="toggle-keep" data-value="${id}" title="Keep up to ${KEEP_CRATE_LIMIT} overnight (K)">${createItemDotSvg(m.color)}<span class="chip-name">${m.short || m.label}</span><span class="chip-qty">&times;${this.sim.harvest[id]}</span>${kept ? '<span class="keep-pin">HOLD</span>' : ''}</button>`;
			}).join('') + expBtn
			: '<span class="empty-chip">Empty</span>';

		const estGold = this.sim.estimateHarvestValue();
		const shipLabel = estGold > 0 ? `Ship +${estGold}g` : 'Ship All';
		this.elBottomDock.innerHTML = `<div class="dock-tools"><div class="dock-caption">TOOLS &amp; ACTIONS</div><div class="tools-row">${tools}</div></div><div class="dock-divider"></div><div class="dock-inventory"><div class="inv-row"><span class="inv-tag seed-tag">SEEDS</span><div class="inv-strip">${seedsHtml}</div></div><div class="inv-row"><span class="inv-tag harvest-tag" title="Click chip or press K to hold up to ${KEEP_CRATE_LIMIT} overnight">HARVEST</span><div class="inv-strip ${this.harvestExpanded ? 'expanded' : ''}">${harvHtml}</div><button class="ship-mini-btn" data-action="ship-all">${shipLabel}</button></div></div>`;
	}

	renderOrdersDrawer() {
		if (!this.sim.ordersDrawerOpen) { this.elOrdersDrawer.classList.add('hidden'); return; }
		this.elOrdersDrawer.classList.remove('hidden');
		const cards = this.sim.activeOrders.slice(0, 3).map((order) => {
			const ok = this.sim.canFulfillOrder(order.id);
			let met = 0, tot = 0;
			const reqs = Object.entries(order.requirements).map(([id, need]) => {
				const have = this.sim.harvest[id] || 0, m = ITEM_METADATA[id] || { label: id, color: '#eab543' };
				met += Math.min(have, need); tot += need;
				return `<span class="drawer-req ${have >= need ? 'met' : ''}">${createItemDotSvg(m.color)}${m.label} <b>${Math.min(have, need)}/${need}</b></span>`;
			}).join('');
			const pct = tot ? Math.round((met / tot) * 100) : 0;
			return `<div class="drawer-order-card ${order.fulfilled ? 'done' : ''}"><div class="drawer-order-top"><div><div class="drawer-order-title">${order.title}</div><div class="drawer-order-patron">${order.patron}</div></div><span class="reward-tag">+${order.rewardGold}g</span></div><div class="drawer-reqs">${reqs}</div><div class="drawer-progress-row"><div class="progress-track"><div class="progress-fill" style="width:${order.fulfilled ? 100 : pct}%"></div></div>${order.fulfilled ? '<span class="done-badge">Delivered</span>' : `<button class="deliver-btn ${ok ? 'ready' : ''}" data-action="deliver-order" data-value="${order.id}">${ok ? 'Deliver' : `${pct}%`}</button>`}</div></div>`;
		}).join('');
		this.elOrdersDrawer.innerHTML = `<div class="drawer-header"><div><div class="panel-kicker">VALLEY BOARD</div><h2>Village Patron Orders</h2></div><button class="close-x" data-action="close-modals">&times;</button></div><div class="drawer-list">${cards}</div>`;
	}

	renderAlmanacModal() {
		if (!this.sim.almanacOpen) { this.elAlmanacModal.classList.add('hidden'); return; }
		this.elAlmanacModal.classList.remove('hidden');
		const cal = SEASON_CALENDAR.map((c) => {
			const ico = c.highWater ? '🌊' : c.weather === 'rain' ? '🌧' : c.weather === 'sunset' ? '★' : '☀';
			const bon = c.highWater ? '<span class="cal-bonus flood-tag">FLOOD</span>' : c.marketBonus > 1 ? `<span class="cal-bonus">${c.marketBonus === 2 ? '2x' : `+${Math.round((c.marketBonus - 1) * 100)}%`}</span>` : '';
			return `<div class="cal-day cal-${c.season} ${c.highWater ? 'cal-flood' : ''} ${c.day === this.sim.day ? 'today' : ''} ${c.day === 14 ? 'festival' : ''}"><div class="cal-num">D${c.day}</div><div class="cal-ico">${ico}</div>${bon}</div>`;
		}).join('');
		const crops = CROP_ORDER.map((id) => {
			const c = CROP_CATALOG[id], sell = getCropMarketPrice(id, this.sim.day), pack = c.seedPrice * 3;
			return `<div class="almanac-crop-card"><div class="crop-card-top">${createItemDotSvg(c.color)}<strong>${c.shortName}</strong><span class="crop-days">${c.growDays}d${c.regrowDays ? ' ↻' : ''}</span></div><div class="crop-stats"><span>Seed ${c.seedPrice}g</span><span class="sell-val">Sell ${sell}g</span></div><div class="crop-buy-row"><span class="owned-note">In bag: ${this.sim.seeds[id] || 0}</span><button class="buy-mini-btn ${this.sim.gold >= pack ? 'afford' : ''}" data-action="buy-seed" data-value="${id}">+3 (${pack}g)</button></div></div>`;
		}).join('');
		const upgs = UPGRADE_CATALOG.map((u) => {
			const owned = this.sim.upgrades.has(u.id);
			return `<div class="upgrade-card ${owned ? 'owned' : ''}"><div class="upg-info"><div class="upg-title-row"><strong>${u.name}</strong><span class="upg-tag">${u.tag}</span></div><div class="upg-desc">${u.summary}</div></div>${owned ? '<span class="owned-seal">Built</span>' : `<button class="buy-upg-btn ${this.sim.gold >= u.price ? 'afford' : ''}" data-action="buy-upgrade" data-value="${u.id}">Buy ${u.price}g</button>`}</div>`;
		}).join('');
		this.elAlmanacModal.innerHTML = `<div class="almanac-card"><div class="almanac-head"><div><div class="panel-kicker">GOLDEN MILL CHRONICLE</div><h2>Valley Almanac &amp; Homestead Upgrades</h2></div><div class="almanac-head-right"><span class="gold-pill"><span class="coin-dot"></span>${this.sim.gold}g</span><button class="close-x" data-action="close-modals">&times;</button></div></div><div class="forecast-banner"><span>🌊 D11 HIGH WATER (LOW TERRACE STALLS)</span><span class="forecast-arrow">&rarr;</span><span>D12 MARKET +35%</span></div><div class="calendar-strip"><div class="cal-grid">${cal}</div></div><div class="almanac-columns"><div class="almanac-col"><div class="col-heading">Terrace Crops &amp; Seed Exchange</div><div class="crop-grid">${crops}</div></div><div class="almanac-col"><div class="col-heading">Artisan Works &amp; Land Charters (7)</div><div class="upgrade-list">${upgs}</div></div></div></div>`;
	}

	renderLedgerModal() {
		if (!this.sim.ledgerOpen || !this.sim.lastLedger) { this.elLedgerModal.classList.add('hidden'); return; }
		this.elLedgerModal.classList.remove('hidden');
		const L = this.sim.lastLedger;
		const badge = L.isFestival ? '<span class="fest-mult fest-hero">★ 2x HARVEST FESTIVAL BONUS</span>' : L.marketBonus > 1 ? `<span class="fest-mult">${L.marketBonus}x ${L.eventName}</span>` : `<span class="fest-mult">${L.eventName}</span>`;
		const sold = L.itemsSold.slice(0, 6).map((s) => `<span class="sold-chip">${s.label} &times;${s.qty} <b>+${s.total}g</b></span>`).join('');
		const keptHtml = L.keptNote ? `<div class="kept-note">Keep Crate held: <b>${L.keptNote.label} &times;${L.keptNote.qty}</b> for tomorrow</div>` : '';
		this.elLedgerModal.innerHTML = `<div class="ledger-card ${L.isFestival ? 'festival-card' : ''}"><div class="ledger-head"><div class="panel-kicker">${L.seasonName.toUpperCase()} · DAY ${L.day} OF ${TOTAL_SEASON_DAYS}</div><h2>${L.isFestival ? 'Day 14 Harvest Festival Ledger' : `Day ${L.day} Dusk Harvest Ledger`}</h2>${badge}</div><div class="ledger-rows"><div class="ledger-row"><span>Terrace Crops Shipped</span><strong>+${L.crops}g</strong></div><div class="ledger-row"><span>Artisan Craft Goods</span><strong>+${L.artisan}g</strong></div><div class="ledger-row"><span>Pasture Livestock Produce</span><strong>+${L.livestock}g</strong></div><div class="ledger-row"><span>Village Patron Orders</span><strong>+${L.orders}g</strong></div></div>${sold ? `<div class="sold-summary">${sold}</div>` : ''}${keptHtml}<div class="ledger-total-box"><div><div class="total-label">DAY EARNINGS</div><div class="total-amount">+${L.totalEarned.toLocaleString('en-US')}g</div></div><div class="total-right"><div>Treasury: <b>${L.endingGold.toLocaleString('en-US')}g</b></div><div>Season Worth: <b>${L.lifetimeGold.toLocaleString('en-US')}g</b></div></div></div><button class="next-day-btn" data-action="next-day">${L.isFestival ? 'Begin New Spring Season' : `Wake Up on Day ${L.day + 1}`}</button></div>`;
	}

	renderAll(force = false) {
		const key = [this.sim.day, Math.floor(this.sim.dayTime * 36), this.sim.gold, this.sim.selectedTool, this.sim.selectedSeed, this.sim.keepCrateItem, this.harvestExpanded, this.sim.almanacOpen, this.sim.ordersDrawerOpen, this.sim.ledgerOpen, this.sim.upgrades.size, this.sim.completedOrders, this.muted, Object.values(this.sim.seeds).join(','), Object.values(this.sim.harvest).join(',')].join('|');
		if (!force && key === this.lastRenderKey) return;
		this.lastRenderKey = key;
		this.renderTopBar(); this.renderActiveOrderCard(); this.renderBottomDock();
		this.renderOrdersDrawer(); this.renderAlmanacModal(); this.renderLedgerModal();
	}

	updateWorldOverlays(dt, camera, width, height) {
		if (this.toastTimer > 0 && (this.toastTimer -= dt) <= 0) this.elToast?.classList.remove('visible');
		const hide = this.sim.almanacOpen || this.sim.ledgerOpen;
		this.elWorldOverlay.style.display = hide ? 'none' : 'block';
		if (hide) return;

		for (const st of this.sim.workshops.getAllStations()) {
			const r = ARTISAN_RECIPES[st.id];
			const show = st.status === 'ready' || st.status === 'working';
			let el = this.stationBadgeEls.get(st.id);
			if (!show) { if (el) el.style.display = 'none'; continue; }
			if (!el) { el = document.createElement('div'); el.className = 'station-badge'; this.elWorldOverlay.appendChild(el); this.stationBadgeEls.set(st.id, el); }

			const ax = st.worldPos.x + (st.id === 'windmill' ? 1.85 : 0);
			const ay = st.worldPos.y + (st.id === 'windmill' ? 2.85 : st.id === 'loom' ? 2.65 : 2.3);
			const az = st.worldPos.z + (st.id === 'windmill' ? 1.1 : 0);
			this.projVec.set(ax, ay, az).project(camera);
			const sx = (this.projVec.x * 0.5 + 0.5) * width, sy = (-this.projVec.y * 0.5 + 0.5) * height;
			if (this.projVec.z > 1 || (this.sim.ordersDrawerOpen && sx < 372 && sy < 570)) { el.style.display = 'none'; continue; }
			el.style.display = 'flex'; el.style.left = `${Math.round(sx)}px`; el.style.top = `${Math.round(sy)}px`;
			const lbl = r.outputName.split(' ').pop();
			el.className = `station-badge ${st.status === 'ready' ? 'badge-ready' : 'badge-working'}`;
			el.innerHTML = `<span class="badge-dot" style="background:${r.badgeColor}"></span><span>${st.status === 'ready' ? `${lbl} Ready!` : `${lbl} ${Math.round(st.progress * 100)}%`}</span>`;
		}

		// D11 High Water floating callout badge anchored over the flooded Lower Terrace
		if (this.sim.isLowTerraceFlooded()) {
			if (!this.floodBadgeEl) {
				this.floodBadgeEl = document.createElement('div');
				this.floodBadgeEl.className = 'flood-pill';
				this.floodBadgeEl.textContent = '🌊 Low Terrace Flooded';
				this.elWorldOverlay.appendChild(this.floodBadgeEl);
			}
			this.projVec.set(-1.3, 1.05, 3.6).project(camera);
			this.floodBadgeEl.style.display = this.projVec.z <= 1 ? 'block' : 'none';
			this.floodBadgeEl.style.left = `${Math.round((this.projVec.x * 0.5 + 0.5) * width)}px`;
			this.floodBadgeEl.style.top = `${Math.round((-this.projVec.y * 0.5 + 0.5) * height)}px`;
		} else if (this.floodBadgeEl) {
			this.floodBadgeEl.style.display = 'none';
		}

		for (let i = this.floaters.length - 1; i >= 0; i--) {
			const f = this.floaters[i];
			f.life -= dt;
			f.y += dt * 0.55;
			if (f.life <= 0) { f.el.remove(); this.floaters.splice(i, 1); continue; }
			this.projVec.set(f.x, f.y, f.z).project(camera);
			f.el.style.left = `${Math.round((this.projVec.x * 0.5 + 0.5) * width)}px`;
			f.el.style.top = `${Math.round((-this.projVec.y * 0.5 + 0.5) * height)}px`;
			f.el.style.opacity = String(Math.min(1, f.life / 0.65));
		}
	}
}
