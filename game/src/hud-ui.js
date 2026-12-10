import {
  ALL_GOODS_ORDER,
  ANIMAL_GOODS,
  CROP_ORDER,
  CROPS,
  TOOLS,
  UPGRADES,
  formatClock,
} from './farm-config.js';
import {
  countAnimals,
  getBasketCount,
  getBasketValue,
  getItemSellPrice,
  getSeasonName,
  getTodayEvent,
  getTomorrowPreview,
} from './farm-state.js';
import { advanceToNextDay, buySeed, buyUpgrade, openEndOfDayLedger, shipBasket } from './farm-actions.js';

function svgIcon(id, size = 22) {
  const s = `width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true"`;
  switch (id) {
    case 'hoe':
      return `<svg ${s}><path d="M5 19L15 9" stroke="#8C562B" stroke-width="3" stroke-linecap="round"/><path d="M13 7L19 7L20 14L15 12Z" fill="#C4D2DA" stroke="#4D5D66" stroke-width="1.3"/></svg>`;
    case 'water':
      return `<svg ${s}><rect x="6" y="9" width="11" height="10" rx="2.5" fill="#5A9BB2" stroke="#2D5A6B" stroke-width="1.4"/><path d="M17 12L21 8" stroke="#5A9BB2" stroke-width="2.5" stroke-linecap="round"/><path d="M9 9C9 6 14 6 14 9" fill="none" stroke="#2D5A6B" stroke-width="1.8"/><circle cx="21" cy="7.5" r="1.6" fill="#9EE7FA"/></svg>`;
    case 'water_copper':
      return `<svg ${s}><rect x="6" y="9" width="11" height="10" rx="2.5" fill="#D47432" stroke="#7A3A12" stroke-width="1.4"/><path d="M17 12L21 8" stroke="#E8934A" stroke-width="2.6" stroke-linecap="round"/><path d="M9 9C9 6 14 6 14 9" fill="none" stroke="#7A3A12" stroke-width="1.8"/><circle cx="21" cy="7.5" r="2" fill="#FFE084"/></svg>`;
    case 'scythe':
      return `<svg ${s}><path d="M5 19L15 7" stroke="#8C562B" stroke-width="2.8" stroke-linecap="round"/><path d="M14 6Q22 9 16 17Q18 11 12 8Z" fill="#D5E0E6" stroke="#52626B" stroke-width="1.2"/></svg>`;
    case 'scythe_gilded':
      return `<svg ${s}><path d="M5 19L15 7" stroke="#8C562B" stroke-width="2.8" stroke-linecap="round"/><path d="M14 6Q22 9 16 17Q18 11 12 8Z" fill="#F8CA48" stroke="#966310" stroke-width="1.3"/></svg>`;
    case 'seed':
      return `<svg ${s}><rect x="5" y="5" width="14" height="15" rx="3.5" fill="#DFBE84" stroke="#7A4F2B" stroke-width="1.5"/><circle cx="12" cy="13" r="4" fill="#77B046"/><path d="M9 5L15 5" stroke="#7A4F2B" stroke-width="2"/></svg>`;
    case 'wheat':
      return `<svg ${s}><path d="M12 20V7" stroke="#BA8420" stroke-width="2"/><ellipse cx="12" cy="7" rx="3" ry="5" fill="#F2C13A"/><ellipse cx="8.5" cy="11" rx="2.3" ry="3.8" transform="rotate(-24 8.5 11)" fill="#E7B12E"/><ellipse cx="15.5" cy="11" rx="2.3" ry="3.8" transform="rotate(24 15.5 11)" fill="#E7B12E"/></svg>`;
    case 'tomato':
      return `<svg ${s}><circle cx="12" cy="13.5" r="7.2" fill="#DC3626" stroke="#8F1D13" stroke-width="1.2"/><circle cx="9.5" cy="11" r="2" fill="#FF9C8A"/><path d="M12 6.5L10 4M12 6.5L14 4M12 6.5L8 7.5M12 6.5L16 7.5" stroke="#3F843D" stroke-width="1.8" stroke-linecap="round"/></svg>`;
    case 'lavender':
      return `<svg ${s}><path d="M12 21V9" stroke="#5C8A67" stroke-width="2"/><ellipse cx="12" cy="7.5" rx="3" ry="5.5" fill="#8856DE"/><ellipse cx="8" cy="11.5" rx="2.3" ry="4" transform="rotate(-18 8 11.5)" fill="#A174EB"/><ellipse cx="16" cy="11.5" rx="2.3" ry="4" transform="rotate(18 16 11.5)" fill="#A174EB"/></svg>`;
    case 'melon':
      return `<svg ${s}><ellipse cx="12" cy="13" rx="7.8" ry="6.8" fill="#A5D962" stroke="#538A35" stroke-width="1.3"/><ellipse cx="12" cy="13" rx="3.4" ry="6.6" fill="none" stroke="#6FA33E" stroke-width="1.2"/><ellipse cx="9.5" cy="10.5" rx="2.4" ry="1.6" fill="#FBF2AF"/></svg>`;
    case 'saffron':
      return `<svg ${s}><circle cx="12" cy="10" r="3.4" fill="#C45CE0"/><circle cx="8" cy="13.5" r="3.4" fill="#B24AD0"/><circle cx="16" cy="13.5" r="3.4" fill="#B24AD0"/><path d="M12 13L10 6M12 13L12 5M12 13L14 6" stroke="#FF4C14" stroke-width="1.9" stroke-linecap="round"/></svg>`;
    case 'pumpkin':
      return `<svg ${s}><ellipse cx="8.5" cy="14" rx="4.5" ry="6" fill="#CF5F18"/><ellipse cx="15.5" cy="14" rx="4.5" ry="6" fill="#CF5F18"/><ellipse cx="12" cy="14" rx="5.2" ry="6.5" fill="#ED8326"/><path d="M12 7.5Q13 4 16 5" fill="none" stroke="#4D8032" stroke-width="2.2" stroke-linecap="round"/></svg>`;
    case 'egg':
      return `<svg ${s}><ellipse cx="12" cy="13" rx="6.2" ry="7.8" fill="#FFF4DC" stroke="#C89B5F" stroke-width="1.4"/><ellipse cx="10" cy="10" rx="1.6" ry="2.6" transform="rotate(-15 10 10)" fill="#FFFFFF"/></svg>`;
    case 'wool':
      return `<svg ${s}><circle cx="9" cy="13" r="4.5" fill="#FFF7DF" stroke="#D1AF58" stroke-width="1.2"/><circle cx="15" cy="13" r="4.5" fill="#FFF7DF" stroke="#D1AF58" stroke-width="1.2"/><circle cx="12" cy="10" r="5" fill="#FFF9E8" stroke="#D1AF58" stroke-width="1.2"/></svg>`;
    case 'sun':
      return `<svg ${s}><circle cx="12" cy="12" r="5" fill="#F6C33D"/><path d="M12 3V5.5M12 18.5V21M3 12H5.5M18.5 12H21M5.6 5.6L7.4 7.4M16.6 16.6L18.4 18.4M18.4 5.6L16.6 7.4M7.4 16.6L5.6 18.4" stroke="#F6C33D" stroke-width="2" stroke-linecap="round"/></svg>`;
    case 'rain':
      return `<svg ${s}><path d="M7 13A4 4 0 0 1 11 9A4.5 4.5 0 0 1 19 12A3 3 0 0 1 17.5 15H7.5A3 3 0 0 1 7 13Z" fill="#CFE9F5" stroke="#5A8EA6" stroke-width="1.3"/><path d="M9 17.5L8 20.5M13 17.5L12 20.5M17 17.5L16 20.5" stroke="#5BC0EB" stroke-width="2" stroke-linecap="round"/></svg>`;
    case 'coin':
      return `<svg ${s}><circle cx="12" cy="12" r="8.5" fill="#F4C23D" stroke="#A66E12" stroke-width="1.6"/><circle cx="12" cy="12" r="5.5" fill="none" stroke="#FFE98A" stroke-width="1.4"/></svg>`;
    default:
      return `<svg ${s}><circle cx="12" cy="12" r="7" fill="#E8B848"/></svg>`;
  }
}

export class HudUI {
  constructor(rootEl, state, audio) {
    this.root = rootEl;
    this.state = state;
    this.audio = audio;
    this.lastAlmanacKey = '';
    this.lastLedgerKey = '';
    this.lastHotbarKey = '';
    this.buildShell();
  }

  buildShell() {
    this.root.innerHTML = `
      <div class="hud-top-left" id="hud-top-left">
        <div class="hud-row">
          <div class="season-pill" id="hud-season-day">SPRING • DAY 1</div>
          <div class="clock-pill" id="hud-clock"></div>
          <div class="weather-pill" id="hud-weather"></div>
        </div>
        <div class="hud-row hud-stats-row">
          <div class="gold-pill" id="hud-gold">${svgIcon('coin', 18)}<span id="hud-gold-val">160g</span></div>
          <div class="meter-wrap" title="Stamina">
            <span class="meter-label">STA</span>
            <div class="meter-track"><div class="meter-fill sta-fill" id="hud-sta-fill"></div></div>
            <span class="meter-val" id="hud-sta-val">100</span>
          </div>
          <div class="meter-wrap" title="Watering Can">
            <span class="meter-label">H2O</span>
            <div class="meter-track"><div class="meter-fill water-fill" id="hud-water-fill"></div></div>
            <span class="meter-val" id="hud-water-val">24</span>
          </div>
          <div class="boom-pill" id="hud-boom"></div>
        </div>
      </div>

      <div class="hud-top-right">
        <button class="wood-btn primary-btn" id="btn-almanac" type="button">[B] Almanac &amp; Market</button>
        <button class="wood-btn" id="btn-end-day" type="button">[E] End Day</button>
        <button class="wood-btn icon-only-btn" id="btn-mute" type="button" title="Toggle Sound [M]">SFX</button>
      </div>

      <div class="hud-hint" id="hud-hint">Click or Space: Use Tool • 1-4: Tools • Q: Seeds • F: Ship Harvest • B: Calendar &amp; Upgrades</div>
      <div class="hud-toast" id="hud-toast"></div>

      <div class="hotbar-dock" id="hotbar-dock"></div>

      <aside class="almanac-drawer hidden" id="almanac-drawer"></aside>

      <section class="ledger-card hidden" id="ledger-card"></section>
    `;

    this.els = {
      seasonDay: this.root.querySelector('#hud-season-day'),
      clock: this.root.querySelector('#hud-clock'),
      weather: this.root.querySelector('#hud-weather'),
      goldVal: this.root.querySelector('#hud-gold-val'),
      staFill: this.root.querySelector('#hud-sta-fill'),
      staVal: this.root.querySelector('#hud-sta-val'),
      waterFill: this.root.querySelector('#hud-water-fill'),
      waterVal: this.root.querySelector('#hud-water-val'),
      boom: this.root.querySelector('#hud-boom'),
      hint: this.root.querySelector('#hud-hint'),
      toast: this.root.querySelector('#hud-toast'),
      hotbar: this.root.querySelector('#hotbar-dock'),
      almanac: this.root.querySelector('#almanac-drawer'),
      ledger: this.root.querySelector('#ledger-card'),
      btnAlmanac: this.root.querySelector('#btn-almanac'),
      btnEndDay: this.root.querySelector('#btn-end-day'),
      btnMute: this.root.querySelector('#btn-mute'),
    };

    this.els.btnAlmanac.addEventListener('click', (e) => {
      e.stopPropagation();
      if (this.state.ledgerOpen) return;
      this.state.almanacOpen = !this.state.almanacOpen;
      this.sync(true);
    });

    this.els.btnEndDay.addEventListener('click', (e) => {
      e.stopPropagation();
      openEndOfDayLedger(this.state, this.audio);
      this.sync(true);
    });

    this.els.btnMute.addEventListener('click', (e) => {
      e.stopPropagation();
      this.state.muted = !this.state.muted;
      this.audio.setMuted(this.state.muted);
      this.sync(true);
    });

    this.els.hotbar.addEventListener('click', (e) => {
      e.stopPropagation();
      const btn = e.target.closest('[data-action]');
      if (!btn) return;
      const act = btn.dataset.action;
      if (act === 'tool') {
        this.state.farmer.tool = btn.dataset.id;
      } else if (act === 'seed') {
        this.state.farmer.selectedSeed = btn.dataset.id;
        this.state.farmer.tool = 'seed';
      } else if (act === 'ship') {
        shipBasket(this.state, this.audio);
      }
      this.sync(true);
    });

    this.els.almanac.addEventListener('click', (e) => {
      e.stopPropagation();
      const btn = e.target.closest('[data-action]');
      if (!btn) return;
      const act = btn.dataset.action;
      if (act === 'close-almanac') {
        this.state.almanacOpen = false;
      } else if (act === 'buy-upgrade') {
        buyUpgrade(this.state, btn.dataset.id, this.audio);
      } else if (act === 'buy-seed') {
        buySeed(this.state, btn.dataset.id, Number(btn.dataset.qty || 1), this.audio);
      }
      this.sync(true);
    });

    this.els.ledger.addEventListener('click', (e) => {
      e.stopPropagation();
      const btn = e.target.closest('[data-action]');
      if (!btn) return;
      if (btn.dataset.action === 'next-day') {
        advanceToNextDay(this.state, this.audio);
        this.sync(true);
      }
    });

    this.sync(true);
  }

  sync(force = false) {
    const s = this.state;
    const today = getTodayEvent(s);
    const seasonName = getSeasonName(s).toUpperCase();

    this.els.seasonDay.textContent = `${seasonName} • DAY ${s.day}`;
    const clockIcon = s.dayClock > 0.78 || s.twilightOverride ? 'Dusk' : formatClock(s.dayClock);
    this.els.clock.innerHTML = `${svgIcon(today.weather === 'rain' ? 'rain' : 'sun', 15)}<span>${clockIcon}</span>`;

    if (today.weather === 'rain') {
      this.els.weather.className = 'weather-pill rainy';
      this.els.weather.textContent = 'RAINY · WATERED';
    } else {
      this.els.weather.className = 'weather-pill sunny';
      this.els.weather.textContent = 'SUNNY';
    }

    this.els.goldVal.textContent = `${s.coins.toLocaleString()}g`;
    this.els.staFill.style.width = `${Math.round((s.energy / s.maxEnergy) * 100)}%`;
    this.els.staVal.textContent = String(Math.round(s.energy));
    this.els.waterFill.style.width = `${Math.round((s.water / s.maxWater) * 100)}%`;
    this.els.waterVal.textContent = `${s.water}/${s.maxWater}`;

    if (today.isFestival) {
      this.els.boom.className = 'boom-pill festival';
      this.els.boom.textContent = 'FESTIVAL 2× GOLD';
    } else if (today.boomCrop) {
      this.els.boom.className = 'boom-pill active';
      this.els.boom.textContent = `${CROPS[today.boomCrop].shortName} +40%`;
    } else {
      this.els.boom.className = 'boom-pill';
      this.els.boom.textContent = s.upgrades.preserves_mill ? 'Mill +35%' : 'Calm Market';
    }

    this.els.btnMute.textContent = s.muted ? 'MUTE' : 'SFX';
    this.els.btnAlmanac.classList.toggle('active-btn', s.almanacOpen);

    // Subtle helper hint fades after player takes a few actions or opens menus
    this.els.hint.classList.toggle('hidden', s.tutorialActions >= 4 || s.almanacOpen || s.ledgerOpen);

    if (s.toast.timer > 0 && s.toast.text) {
      this.els.toast.textContent = s.toast.text;
      this.els.toast.classList.add('visible');
    } else {
      this.els.toast.classList.remove('visible');
    }

    this.renderHotbar(force);
    this.renderAlmanac(force);
    this.renderLedger(force);
  }

  renderHotbar(force) {
    const s = this.state;
    const basketVal = getBasketValue(s);
    const basketCnt = getBasketCount(s);
    const key = JSON.stringify({
      t: s.farmer.tool,
      ss: s.farmer.selectedSeed,
      u: s.upgrades,
      se: s.seeds,
      b: s.basket,
      bv: basketVal,
      open: s.ledgerOpen,
    });
    if (!force && key === this.lastHotbarKey) return;
    this.lastHotbarKey = key;

    this.els.hotbar.classList.toggle('hidden', s.ledgerOpen);

    const toolsHtml = TOOLS.map((tool) => {
      const active = s.farmer.tool === tool.id;
      let iconId = tool.id;
      let badge = '';
      if (tool.id === 'water' && s.upgrades.copper_can) {
        iconId = 'water_copper';
        badge = '3×1';
      } else if (tool.id === 'scythe' && s.upgrades.gilded_scythe) {
        iconId = 'scythe_gilded';
        badge = '3×3';
      }
      return `
        <button class="slot-btn tool-slot ${active ? 'selected' : ''}" data-action="tool" data-id="${tool.id}" title="${tool.name}: ${tool.desc}">
          <span class="slot-key">${tool.key}</span>
          ${svgIcon(iconId, 24)}
          <span class="slot-label">${tool.id === 'water' ? (s.upgrades.copper_can ? 'Copper' : 'Water') : tool.id === 'scythe' ? (s.upgrades.gilded_scythe ? 'Gilded' : 'Scythe') : tool.id === 'hoe' ? 'Hoe' : 'Seeds'}</span>
          ${badge ? `<span class="tier-badge">${badge}</span>` : ''}
        </button>
      `;
    }).join('');

    const seedsHtml = CROP_ORDER.map((cid) => {
      const crop = CROPS[cid];
      const qty = s.seeds[cid] ?? 0;
      const active = s.farmer.tool === 'seed' && s.farmer.selectedSeed === cid;
      return `
        <button class="slot-btn seed-slot ${active ? 'selected' : ''} ${qty === 0 ? 'empty' : ''}" data-action="seed" data-id="${cid}" title="${crop.name} Seeds (${crop.tag})">
          ${svgIcon(cid, 22)}
          <span class="slot-label">${crop.shortName}</span>
          <span class="qty-badge">${qty}</span>
        </button>
      `;
    }).join('');

    const heldGoods = ALL_GOODS_ORDER.filter((id) => (s.basket[id] ?? 0) > 0);
    const overflowCount = Math.max(0, heldGoods.length - 5);
    const basketHtml =
      heldGoods.length > 0
        ? heldGoods
            .slice(0, 5)
            .map((id) => {
              const info = CROPS[id] || ANIMAL_GOODS[id];
              return `
                <div class="basket-chip" title="${info.name}">
                  ${svgIcon(id, 18)}
                  <span class="basket-qty">${s.basket[id]}</span>
                </div>
              `;
            })
            .join('') +
          (overflowCount > 0 ? `<div class="basket-chip basket-more" title="${overflowCount} more item types">+${overflowCount}</div>` : '')
        : `<span class="basket-empty">Basket Empty</span>`;

    this.els.hotbar.innerHTML = `
      <div class="hotbar-group">
        <div class="group-cap">TOOLS</div>
        <div class="slot-strip">${toolsHtml}</div>
      </div>
      <div class="hotbar-divider"></div>
      <div class="hotbar-group">
        <div class="group-cap">SEEDS</div>
        <div class="slot-strip">${seedsHtml}</div>
      </div>
      <div class="hotbar-divider"></div>
      <div class="hotbar-group basket-group">
        <div class="group-cap">HARVEST BASKET (${basketCnt})</div>
        <div class="basket-row">
          <div class="basket-items">${basketHtml}</div>
          <button class="ship-btn ${basketCnt > 0 ? 'ready' : ''}" data-action="ship" type="button">
            ${svgIcon('coin', 15)}<span>${basketCnt > 0 ? `Ship +${basketVal}g [F]` : 'Ship [F]'}</span>
          </button>
        </div>
      </div>
    `;
  }

  renderAlmanac(force) {
    const s = this.state;
    this.els.almanac.classList.toggle('hidden', !s.almanacOpen || s.ledgerOpen);
    if (!s.almanacOpen || s.ledgerOpen) return;

    const key = JSON.stringify({
      day: s.day,
      season: s.seasonIndex,
      coins: s.coins,
      upg: s.upgrades,
      hens: countAnimals(s, 'hen'),
      sheep: countAnimals(s, 'sheep'),
      seeds: s.seeds,
    });
    if (!force && key === this.lastAlmanacKey) return;
    this.lastAlmanacKey = key;

    const seasonName = getSeasonName(s);
    const calHtml = s.calendar
      .map((ev) => {
        const isToday = ev.day === s.day;
        const isPast = ev.day < s.day;
        let eventTag = '<span class="cal-tag calm">Calm</span>';
        if (ev.isFestival) eventTag = '<span class="cal-tag fest">2× FEST</span>';
        else if (ev.boomCrop) eventTag = `<span class="cal-tag boom">${CROPS[ev.boomCrop].shortName}+40%</span>`;
        else if (ev.weather === 'rain') eventTag = '<span class="cal-tag rain">Auto-Water</span>';

        return `
          <div class="cal-cell ${isToday ? 'today' : ''} ${isPast ? 'past' : ''} ${ev.isFestival ? 'fest-cell' : ''}">
            <div class="cal-top">
              <span class="cal-day">D${ev.day}</span>
              ${svgIcon(ev.weather === 'rain' ? 'rain' : 'sun', 15)}
            </div>
            ${eventTag}
          </div>
        `;
      })
      .join('');

    const upgHtml = UPGRADES.map((u) => {
      let owned = !u.repeatable && Boolean(s.upgrades[u.id]);
      let countLabel = '';
      if (u.id === 'buy_hen') {
        const n = countAnimals(s, 'hen');
        countLabel = `${n}/${u.maxCount}`;
        if (n >= u.maxCount) owned = true;
      } else if (u.id === 'buy_sheep') {
        const n = countAnimals(s, 'sheep');
        countLabel = `${n}/${u.maxCount}`;
        if (n >= u.maxCount) owned = true;
      }
      const canAfford = s.coins >= u.cost;
      return `
        <div class="upg-card ${owned ? 'owned' : ''}">
          <div class="upg-head">
            <span class="upg-title">${u.name}</span>
            <span class="upg-badge">${countLabel || u.badge}</span>
          </div>
          <div class="upg-desc">${u.shortDesc}</div>
          <button class="buy-pill ${owned ? 'owned-pill' : canAfford ? 'can-buy' : 'locked-buy'}" data-action="buy-upgrade" data-id="${u.id}" ${owned ? 'disabled' : ''}>
            ${owned ? 'OWNED' : `Buy · ${u.cost}g`}
          </button>
        </div>
      `;
    }).join('');

    const seedShopHtml = CROP_ORDER.map((cid) => {
      const c = CROPS[cid];
      const liveSell = getItemSellPrice(s, cid);
      const can1 = s.coins >= c.seedCost;
      const can3 = s.coins >= c.seedCost * 3;
      const fav = c.favSeason === seasonName;
      return `
        <div class="seed-card ${fav ? 'fav-season' : ''}">
          <div class="seed-card-top">
            ${svgIcon(cid, 20)}
            <div>
              <div class="seed-name">${c.shortName}</div>
              <div class="seed-meta">${c.tag} · ${liveSell}g</div>
            </div>
          </div>
          <div class="seed-buy-row">
            <button class="mini-buy ${can1 ? 'can-buy' : 'locked-buy'}" data-action="buy-seed" data-id="${cid}" data-qty="1">+1 (${c.seedCost}g)</button>
            <button class="mini-buy ${can3 ? 'can-buy' : 'locked-buy'}" data-action="buy-seed" data-id="${cid}" data-qty="3">+3</button>
          </div>
        </div>
      `;
    }).join('');

    this.els.almanac.innerHTML = `
      <div class="almanac-header">
        <div>
          <h2>FARM ALMANAC • ${seasonName.toUpperCase()}</h2>
          <div class="almanac-sub">Gold: <strong>${s.coins.toLocaleString()}g</strong> · Plan Rain, Market Booms &amp; Upgrades</div>
        </div>
        <button class="close-btn" data-action="close-almanac" type="button">✕</button>
      </div>

      <div class="almanac-sec">
        <div class="sec-title">12-DAY SEASON CALENDAR <span>Day 12: 2× Harvest Festival</span></div>
        <div class="cal-grid">${calHtml}</div>
      </div>

      <div class="almanac-sec">
        <div class="sec-title">TOOLS, TERRACE &amp; LIVESTOCK UPGRADES</div>
        <div class="upg-grid">${upgHtml}</div>
      </div>

      <div class="almanac-sec">
        <div class="sec-title">SEED MARKET <span>★ ${seasonName} Bonus +20%</span></div>
        <div class="seed-grid">${seedShopHtml}</div>
      </div>
    `;
  }

  renderLedger(force) {
    const s = this.state;
    this.els.ledger.classList.toggle('hidden', !s.ledgerOpen);
    if (!s.ledgerOpen) return;

    const key = JSON.stringify({
      day: s.day,
      season: s.seasonIndex,
      ledger: s.dayLedger,
      coins: s.coins,
    });
    if (!force && key === this.lastLedgerKey) return;
    this.lastLedgerKey = key;

    const seasonName = getSeasonName(s);
    const tomorrow = getTomorrowPreview(s);
    const entries = Object.entries(s.dayLedger.items);

    const rowsHtml =
      entries.length > 0
        ? entries
            .map(([id, info]) => {
              const meta = CROPS[id] || ANIMAL_GOODS[id];
              return `
                <div class="ledger-line">
                  <div class="ledger-item">
                    ${svgIcon(id, 20)}
                    <span>${meta ? meta.name : id} <strong>×${info.count}</strong></span>
                    ${info.boomed ? '<span class="ledger-tag">BOOM +40%</span>' : ''}
                  </div>
                  <div class="ledger-amt">+${info.totalGold}g</div>
                </div>
              `;
            })
            .join('')
        : `<div class="ledger-empty">Quiet dusk on the terrace — crops watered today will flourish overnight!</div>`;

    const bonusBadges = [];
    if (s.dayLedger.millBonusApplied) bonusBadges.push('<span class="ledger-bonus">Preserves Mill +35%</span>');
    if (s.dayLedger.festivalBonusApplied) bonusBadges.push('<span class="ledger-bonus fest">Harvest Festival 2×!</span>');

    let nextSummary = `${tomorrow.seasonName} Day ${tomorrow.day} · `;
    nextSummary += tomorrow.event.weather === 'rain' ? 'Rainy (All crops auto-watered!)' : 'Sunny Skies';
    if (tomorrow.event.isFestival) nextSummary += ` · ${tomorrow.event.festivalName} (2× Gold!)`;
    else if (tomorrow.event.boomCrop) nextSummary += ` · Boom: ${CROPS[tomorrow.event.boomCrop].name} +40%`;

    this.els.ledger.innerHTML = `
      <div class="ledger-head">
        <div class="ledger-kicker">TWILIGHT HARVEST LEDGER</div>
        <h2>${seasonName} • Day ${s.day} Complete</h2>
      </div>
      <div class="ledger-body">
        ${rowsHtml}
      </div>
      ${bonusBadges.length ? `<div class="ledger-bonuses">${bonusBadges.join('')}</div>` : ''}
      <div class="ledger-total-row">
        <div>
          <div class="ledger-total-label">Day Earnings</div>
          <div class="ledger-treasury">Treasury: ${s.coins.toLocaleString()}g</div>
        </div>
        <div class="ledger-total-gold">+${s.dayLedger.totalGold.toLocaleString()}g</div>
      </div>
      <div class="ledger-tomorrow">
        ${svgIcon(tomorrow.event.weather === 'rain' ? 'rain' : 'sun', 18)}
        <span><strong>Tomorrow:</strong> ${nextSummary}</span>
      </div>
      <button class="wake-btn" data-action="next-day" type="button">
        Wake Up — ${tomorrow.seasonName} Day ${tomorrow.day} [Enter]
      </button>
    `;
  }
}
