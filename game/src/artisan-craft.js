// Terrace of the Golden Mill — Artisan Workshop & Waterwheel Aqueduct Processing Engine

import { ARTISAN_RECIPES } from './season-catalog.js';

export class ArtisanWorkshopSystem {
  constructor() {
    this.stations = {};
    for (const [key, r] of Object.entries(ARTISAN_RECIPES)) {
      this.stations[key] = { id: key, name: r.name, status: 'idle', inputItem: null, progress: 0, duration: r.durationSeconds, outputQty: r.outputCount, worldPos: { ...r.worldPos } };
    }
  }

  getStation(id) { return this.stations[id] || null; }
  getAllStations() { return Object.values(this.stations); }

  findNearestStation(x, z, maxDist = 3.2) {
    let best = null, bestD = maxDist;
    for (const st of Object.values(this.stations)) {
      const d = Math.hypot(st.worldPos.x - x, st.worldPos.z - z);
      if (d < bestD) { bestD = d; best = st; }
    }
    return best;
  }

  computeDuration(id, upgrades) {
    let dur = ARTISAN_RECIPES[id].durationSeconds;
    if (id === 'windmill' && upgrades.has('millstone')) dur *= 0.55;
    if (id === 'apiary' && upgrades.has('apiary_cedar')) dur *= 0.65;
    return Math.max(8, dur);
  }

  computeOutputQty(id, upgrades) {
    return ARTISAN_RECIPES[id].outputCount + (id === 'kettle' && upgrades.has('kettle_copper') ? 1 : 0);
  }

  interactWithStation(id, sim) {
    const st = this.stations[id], r = ARTISAN_RECIPES[id];
    if (!st || !r) return { ok: false, reason: 'Unknown station' };
    if (st.status === 'ready') {
      const qty = st.outputQty;
      sim.addHarvestItem(r.outputId, qty);
      st.status = 'idle'; st.progress = 0; st.inputItem = null;
      return { ok: true, action: 'collect', stationId: id, itemId: r.outputId, itemName: r.outputName, qty, worldPos: st.worldPos };
    }
    if (st.status === 'working') return { ok: false, action: 'busy', stationId: id, reason: `${r.name} crafting (${Math.round(st.progress * 100)}%)` };
    for (const cand of r.acceptedInputs) {
      if ((sim.harvest[cand] || 0) >= r.inputCount) {
        sim.harvest[cand] -= r.inputCount;
        st.status = 'working'; st.inputItem = cand; st.progress = 0;
        st.duration = this.computeDuration(id, sim.upgrades);
        st.outputQty = this.computeOutputQty(id, sim.upgrades);
        return { ok: true, action: 'load', stationId: id, inputItem: cand, outputName: r.outputName, worldPos: st.worldPos };
      }
    }
    return { ok: false, action: 'missing_input', stationId: id, reason: `Need ${r.inputCount}x ${r.acceptedInputs.join(' / ')}` };
  }

  update(dt) {
    const done = [];
    for (const st of Object.values(this.stations)) {
      if (st.status === 'working' && (st.progress += dt / Math.max(1, st.duration)) >= 1) {
        st.progress = 1; st.status = 'ready'; done.push(st.id);
      }
    }
    return done;
  }

  advanceOvernight() {
    for (const st of Object.values(this.stations)) if (st.status === 'working') { st.progress = 1; st.status = 'ready'; }
  }

  setStationPreset(id, status, progress = 0, inputItem = null, outputQty = 2) {
    const st = this.stations[id];
    if (st) Object.assign(st, { status, progress, inputItem, outputQty });
  }
}
