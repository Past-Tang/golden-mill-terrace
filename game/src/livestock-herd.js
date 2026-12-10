// Terrace of the Golden Mill — Autonomous Pasture Livestock Herd AI & Produce System

import { LIVESTOCK_CATALOG } from './season-catalog.js';

export const PASTURE_BOUNDS = { minX: 5.8, maxX: 10.6, minZ: 4.3, maxZ: 8.1, groundY: 0.0 };

export class LivestockHerdSystem {
  constructor() {
    this.animals = [];
    this.nextId = 1;
    this.seedInitialHerd();
  }

  seedInitialHerd() {
    this.animals = []; this.nextId = 1;
    [['sheep', 6.8, 5.4, 0.7], ['sheep', 9.2, 6.7, -1.9], ['hen', 6.4, 7.2, 1.4], ['hen', 8.1, 4.9, 2.5], ['cow', 9.3, 5.1, -2.4]]
      .forEach(([sp, x, z, h]) => this.addAnimal(sp, x, z, h));
  }

  addAnimal(species, x, z, heading = 0) {
    const spec = LIVESTOCK_CATALOG[species];
    if (!spec) return null;
    const id = this.nextId++;
    const animal = {
      id, species, name: spec.name, produceId: spec.produceId, produceName: spec.produceName,
      x, y: PASTURE_BOUNDS.groundY, z, heading, targetX: x, targetZ: z, state: 'graze',
      stateTimer: 1.5 + (id % 4) * 0.9, walkPhase: id * 1.1,
      produceTimer: spec.cycleSeconds * 0.55, produceReady: id % 2 === 1, heartTimer: 0, pettedToday: false,
    };
    this.animals.push(animal);
    return animal;
  }

  update(dt, seedT = 0) {
    const B = PASTURE_BOUNDS;
    for (const a of this.animals) {
      const spec = LIVESTOCK_CATALOG[a.species];
      if (a.heartTimer > 0) a.heartTimer = Math.max(0, a.heartTimer - dt);
      if (!a.produceReady) {
        a.produceTimer += dt * (a.pettedToday ? 1.35 : 1);
        if (a.produceTimer >= spec.cycleSeconds) { a.produceTimer = spec.cycleSeconds; a.produceReady = true; }
      }
      a.stateTimer -= dt;
      if (a.state === 'graze') {
        a.walkPhase += dt * 1.4;
        if (a.stateTimer <= 0) {
          a.targetX = B.minX + 0.5 + (Math.sin((a.id * 19.7 + seedT * 0.37) * 1.7) * 0.5 + 0.5) * (B.maxX - B.minX - 1);
          a.targetZ = B.minZ + 0.5 + (Math.cos((a.id * 31.3 + seedT * 0.51) * 1.3) * 0.5 + 0.5) * (B.maxZ - B.minZ - 1);
          a.state = 'walk'; a.stateTimer = 3.2 + (a.id % 3) * 0.8;
        }
      } else {
        const dx = a.targetX - a.x, dz = a.targetZ - a.z, dist = Math.hypot(dx, dz);
        const speed = a.species === 'hen' ? 1.15 : a.species === 'sheep' ? 0.82 : 0.62;
        if (dist < 0.25 || a.stateTimer <= 0) { a.state = 'graze'; a.stateTimer = 2.4 + (a.id % 4) * 0.7; }
        else {
          a.x = Math.max(B.minX, Math.min(B.maxX, a.x + (dx / dist) * speed * dt));
          a.z = Math.max(B.minZ, Math.min(B.maxZ, a.z + (dz / dist) * speed * dt));
          let diff = Math.atan2(dx, dz) - a.heading;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          a.heading += diff * Math.min(1, dt * 4.5);
          a.walkPhase += dt * (a.species === 'hen' ? 9.5 : 6.0);
        }
      }
    }
  }

  findNearestAnimal(x, z, maxDist = 2.6) {
    let best = null, bestD = maxDist;
    for (const a of this.animals) { const d = Math.hypot(a.x - x, a.z - z); if (d < bestD) { bestD = d; best = a; } }
    return best;
  }

  interactWithAnimal(a, sim) {
    if (!a) return { ok: false };
    a.heartTimer = 2.0; a.pettedToday = true;
    if (a.produceReady) {
      a.produceReady = false; a.produceTimer = 0;
      const qty = a.species === 'hen' ? 2 : 1;
      sim.addHarvestItem(a.produceId, qty);
      return { ok: true, action: 'collect', species: a.species, itemId: a.produceId, itemName: a.produceName, qty, x: a.x, z: a.z };
    }
    return { ok: true, action: 'pet', species: a.species, x: a.x, z: a.z };
  }

  advanceMorning() {
    for (const a of this.animals) { a.pettedToday = false; a.produceReady = true; a.produceTimer = LIVESTOCK_CATALOG[a.species].cycleSeconds; }
  }
}
