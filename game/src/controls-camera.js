// Terrace of the Golden Mill — Smooth Click-to-Walk, Obstacle Collisions, Raycaster Aim & Diorama Camera

import * as THREE from 'three';

const SOLID_BOXES = [
  { minX: -12.3, maxX: -8.1, minZ: -8.9, maxZ: -4.8 }, // Stone Windmill tower
  { minX: 5.9, maxX: 11.4, minZ: -8.6, maxZ: -4.2 },   // Terracotta Farmhouse
  { minX: -12.1, maxX: -8.1, minZ: -3.2, maxZ: 1.5 },  // Glass Greenhouse footprint
  { minX: -11.4, maxX: -7.5, minZ: 3.7, maxZ: 6.6 },   // Market Wharf stall
];

export class ControlsAndCamera {
  constructor(canvas, camera, scene, sim, callbacks) {
    this.canvas = canvas;
    this.camera = camera;
    this.scene = scene;
    this.sim = sim;
    this.callbacks = callbacks;
    this.keys = new Set();
    this.raycaster = new THREE.Raycaster();
    this.pointerNDC = new THREE.Vector2(0, 0);
    this.groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    this.hoveredPlot = null;
    this.pendingAction = null;
    this.walkWaypoints = [];
    this.cameraYaw = 0.0;
    this.cameraZoom = 1.0;
    this.targetCameraPos = new THREE.Vector3(0.4, 11.6, 21.8);
    this.targetLookAt = new THREE.Vector3(-0.2, 2.3, -1.8);
    this.isOrbitDragging = false;
    this.dragStartX = 0;
    this.bindEvents();
  }

  bindEvents() {
    const toolMap = { Digit1: 'hoe', Digit2: 'watering', Digit3: 'scythe', Digit4: 'seeds', Digit5: 'interact', Digit6: 'bell' };
    window.addEventListener('keydown', (e) => {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
      const c = e.code;

      if (this.sim.ledgerOpen) {
        if (c === 'Enter' || c === 'Space') {
          e.preventDefault();
          this.sim.startNextDay();
          this.callbacks.onUiChange?.();
        }
        return;
      }

      if (c === 'Tab') { e.preventDefault(); this.sim.almanacOpen = !this.sim.almanacOpen; if (this.sim.almanacOpen) this.sim.ordersDrawerOpen = false; this.callbacks.onUiChange?.(); return; }
      if (c === 'Escape') { this.sim.almanacOpen = false; this.sim.ordersDrawerOpen = false; this.pendingAction = null; this.callbacks.onUiChange?.(); return; }
      if (c === 'KeyO') { this.sim.ordersDrawerOpen = !this.sim.ordersDrawerOpen; if (this.sim.ordersDrawerOpen) this.sim.almanacOpen = false; this.callbacks.onUiChange?.(); return; }
      if (c === 'KeyR') { this.sim.endDay(); this.callbacks.onUiChange?.(); return; }
      if (c === 'KeyM') { this.callbacks.onToggleMute?.(); return; }
      if (c === 'KeyQ') { this.sim.cycleSeed(1); this.callbacks.onUiChange?.(); return; }
      if (toolMap[c]) { this.sim.selectTool(toolMap[c]); this.callbacks.onUiChange?.(); return; }
      if (c === 'Space') { e.preventDefault(); this.triggerPrimaryAction(); return; }
      if (c === 'KeyE') { e.preventDefault(); this.triggerContextInteract(); return; }
      this.keys.add(c);
    });
    window.addEventListener('keyup', (e) => this.keys.delete(e.code));

    this.canvas.addEventListener('pointermove', (e) => {
      const r = this.canvas.getBoundingClientRect();
      this.pointerNDC.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      if (this.isOrbitDragging) {
        this.cameraYaw = Math.max(-0.52, Math.min(0.52, this.cameraYaw - (e.clientX - this.dragStartX) * 0.0045));
        this.dragStartX = e.clientX;
        return;
      }
      this.updateHoverTarget();
    });

    this.canvas.addEventListener('pointerdown', (e) => {
      this.callbacks.onAudioUnlock?.();
      if (e.button === 2) { this.isOrbitDragging = true; this.dragStartX = e.clientX; return; }
      if (e.button !== 0 || this.sim.almanacOpen || this.sim.ledgerOpen) return;
      const r = this.canvas.getBoundingClientRect();
      this.pointerNDC.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      this.handleCanvasClick();
    });
    window.addEventListener('pointerup', () => { this.isOrbitDragging = false; });
    this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    this.canvas.addEventListener('wheel', (e) => {
      if (this.sim.almanacOpen || this.sim.ledgerOpen) return;
      e.preventDefault();
      this.cameraZoom = Math.max(0.76, Math.min(1.26, this.cameraZoom + e.deltaY * 0.00055));
    }, { passive: false });
  }

  isWalkable(x, z) {
    if (x < -11.4 || x > 11.4 || z < -9.6 || z > 8.8) return false;
    for (const b of SOLID_BOXES) {
      if (x > b.minX && x < b.maxX && z > b.minZ && z < b.maxZ) return false;
    }
    // Mountain creek runs roughly from x=2.9 (north) to x=4.7 (south); Timber Footbridge crosses cleanly at z in [0.3, 2.15]
    const creekCenter = 3.25 + ((z + 5.5) / 14.5) * 1.5;
    const onBridge = z >= 0.3 && z <= 2.15;
    if (!onBridge && Math.abs(x - creekCenter) < 0.82) return false;

    // Pasture fence rails (open north gate at x in [5.55, 7.35])
    const nearNorthFence = Math.abs(z - 3.9) < 0.24 && x >= 7.35 && x <= 11.3;
    const nearSouthFence = Math.abs(z - 8.5) < 0.24 && x >= 5.3 && x <= 11.3;
    const nearWestFence = Math.abs(x - 5.4) < 0.24 && z >= 4.05 && z <= 8.5;
    const nearEastFence = Math.abs(x - 11.2) < 0.24 && z >= 3.9 && z <= 8.5;
    if (nearNorthFence || nearSouthFence || nearWestFence || nearEastFence) return false;
    return true;
  }

  tryMoveFarmer(nx, nz) {
    const f = this.sim.farmer;
    if (this.isWalkable(nx, nz)) { f.x = nx; f.z = nz; return true; }
    if (this.isWalkable(nx, f.z)) { f.x = nx; return true; }
    if (this.isWalkable(f.x, nz)) { f.z = nz; return true; }
    return false;
  }

  raycastScene() {
    this.raycaster.setFromCamera(this.pointerNDC, this.camera);
    for (const h of this.raycaster.intersectObjects(this.scene.children, true)) {
      if (h.object.userData?.kind) return { kind: h.object.userData.kind, data: h.object.userData, point: h.point };
    }
    const pt = new THREE.Vector3();
    return this.raycaster.ray.intersectPlane(this.groundPlane, pt) ? { kind: 'ground', data: {}, point: pt } : null;
  }

  updateHoverTarget() {
    const hit = this.raycastScene();
    this.hoveredPlot = !hit ? null : hit.kind === 'plot' ? this.sim.plots[hit.data.plotId] || null : this.sim.getPlotAtWorld(hit.point.x, hit.point.z, 1.05);
  }

  executeHitAction(hit) {
    const pt = hit.point;
    if (hit.kind === 'farmhouse') {
      this.sim.endDay();
      this.callbacks.onUiChange?.();
      return;
    }
    if (hit.kind === 'station') {
      const res = this.sim.workshops.interactWithStation(hit.data.stationId, this.sim);
      this.sim.pushEvent('artisan', res);
      this.callbacks.onActionResult?.(res);
      return;
    }
    if (hit.kind === 'animal') {
      const a = this.sim.livestock.animals.find((x) => x.id === hit.data.animalId);
      if (a) {
        const res = this.sim.livestock.interactWithAnimal(a, this.sim);
        this.sim.pushEvent('livestock', res);
        this.callbacks.onActionResult?.(res);
      }
      return;
    }
    if (hit.kind === 'wharf') {
      const earned = this.sim.shipAllHarvest();
      if (earned > 0) {
        const res = { ok: true, action: 'sell', earned, x: -9.4, y: 1.2, z: 5.2 };
        this.sim.pushEvent('sell', res);
        this.callbacks.onActionResult?.(res);
      }
      return;
    }
    this.callbacks.onActionResult?.(this.sim.performToolAt(pt.x, pt.z));
  }

  buildWaypointsTo(tx, tz) {
    const fx = this.sim.farmer.x, fz = this.sim.farmer.z;
    const pts = [];
    const curEast = fx > 4.2, dstEast = tx > 4.2;
    const onBridge = fz >= 0.3 && fz <= 2.15 && fx >= 1.8 && fx <= 5.6;
    const curPasture = fx > 5.3 && fz > 3.95, dstPasture = tx > 5.3 && tz > 3.95;

    if (curPasture && !dstPasture) pts.push({ x: 6.45, z: 3.55 });
    if (curEast !== dstEast) {
      if (!onBridge) pts.push(curEast ? { x: 5.6, z: 1.2 } : { x: 2.0, z: 1.2 });
      pts.push(curEast ? { x: 2.0, z: 1.2 } : { x: 5.6, z: 1.2 });
    }
    if (!curPasture && dstPasture) pts.push({ x: 6.45, z: 3.55 });
    return pts;
  }

  handleCanvasClick() {
    const hit = this.raycastScene();
    if (!hit) return;
    const reach = hit.kind === 'plot' ? 2.2 : hit.kind === 'ground' ? 0.45 : hit.kind === 'station' ? (hit.data.stationId === 'windmill' ? 3.8 : 2.3) : 2.6;
    const dist = Math.hypot(hit.point.x - this.sim.farmer.x, hit.point.z - this.sim.farmer.z);
    if (dist <= reach) {
      this.pendingAction = null;
      this.walkWaypoints = [];
      this.executeHitAction(hit);
    } else {
      // Smoothly walk via footbridge & pasture gate waypoints, then execute on arrival
      this.walkWaypoints = this.buildWaypointsTo(hit.point.x, hit.point.z);
      this.pendingAction = { hit, reach, timeout: 16.0 };
    }
  }

  triggerPrimaryAction() {
    if (this.sim.almanacOpen || this.sim.ledgerOpen) return;
    this.callbacks.onAudioUnlock?.();
    this.pendingAction = null;
    const target = this.hoveredPlot || this.sim.getPlotInFrontOfFarmer();
    const tx = target ? target.x : this.sim.farmer.x + Math.sin(this.sim.farmer.facing) * 1.4;
    const tz = target ? target.z : this.sim.farmer.z + Math.cos(this.sim.farmer.facing) * 1.4;
    this.callbacks.onActionResult?.(this.sim.performToolAt(tx, tz));
  }

  triggerContextInteract() {
    if (this.sim.almanacOpen || this.sim.ledgerOpen) return;
    this.callbacks.onAudioUnlock?.();
    this.pendingAction = null;
    const f = this.sim.farmer;
    const st = this.sim.workshops.findNearestStation(f.x, f.z, 4.0);
    if (st) { const res = this.sim.workshops.interactWithStation(st.id, this.sim); this.sim.pushEvent('artisan', res); this.callbacks.onActionResult?.(res); return; }
    const ani = this.sim.livestock.findNearestAnimal(f.x, f.z, 3.4);
    if (ani) { const res = this.sim.livestock.interactWithAnimal(ani, this.sim); this.sim.pushEvent('livestock', res); this.callbacks.onActionResult?.(res); return; }
    if (Math.hypot(f.x + 9.4, f.z - 5.2) < 3.4) {
      const earned = this.sim.shipAllHarvest();
      if (earned > 0) { const res = { ok: true, action: 'sell', earned, x: -9.4, y: 1.2, z: 5.2 }; this.sim.pushEvent('sell', res); this.callbacks.onActionResult?.(res); }
      return;
    }
    const prev = this.sim.selectedTool; this.sim.selectedTool = 'interact'; this.triggerPrimaryAction(); this.sim.selectedTool = prev;
  }

  update(dt) {
    const f = this.sim.farmer;
    if (!this.sim.almanacOpen && !this.sim.ledgerOpen) {
      const mx = (this.keys.has('KeyD') || this.keys.has('ArrowRight') ? 1 : 0) - (this.keys.has('KeyA') || this.keys.has('ArrowLeft') ? 1 : 0);
      const mz = (this.keys.has('KeyS') || this.keys.has('ArrowDown') ? 1 : 0) - (this.keys.has('KeyW') || this.keys.has('ArrowUp') ? 1 : 0);

      if (mx || mz) {
        this.pendingAction = null;
        this.walkWaypoints = [];
        const len = Math.hypot(mx, mz);
        const moved = this.tryMoveFarmer(f.x + (mx / len) * 6.4 * dt, f.z + (mz / len) * 6.4 * dt);
        f.facing = Math.atan2(mx, mz);
        f.walkPhase += dt * (moved ? 11 : 4);
        f.isMoving = moved;
      } else if (this.pendingAction) {
        this.pendingAction.timeout -= dt;
        const wp = this.walkWaypoints[0];
        const pt = wp || this.pendingAction.hit.point;
        const dx = pt.x - f.x, dz = pt.z - f.z, dist = Math.hypot(dx, dz);
        if (wp && dist <= 0.65) {
          this.walkWaypoints.shift();
        } else if (!wp && dist <= this.pendingAction.reach) {
          const hit = this.pendingAction.hit;
          this.pendingAction = null;
          f.isMoving = false;
          this.executeHitAction(hit);
        } else if (this.pendingAction.timeout <= 0) {
          this.pendingAction = null;
          this.walkWaypoints = [];
          f.isMoving = false;
        } else {
          const moved = this.tryMoveFarmer(f.x + (dx / dist) * 6.8 * dt, f.z + (dz / dist) * 6.8 * dt);
          f.facing = Math.atan2(dx, dz);
          f.walkPhase += dt * 11;
          f.isMoving = moved;
          if (!moved) this.pendingAction.timeout -= dt * 2.5;
        }
      } else {
        f.isMoving = false;
      }
      f.y += (this.sim.getGroundHeightAt(f.x, f.z) - f.y) * Math.min(1, dt * 12);
    }

    const fx = f.x * 0.2, fz = f.z * 0.14, rad = 21.6 * this.cameraZoom;
    this.targetCameraPos.set(fx + Math.sin(this.cameraYaw) * rad, 11.4 * this.cameraZoom, fz + Math.cos(this.cameraYaw) * rad);
    this.targetLookAt.set(fx * 0.58 - 0.2, 2.25, fz * 0.58 - 1.8);
    this.camera.position.lerp(this.targetCameraPos, Math.min(1, dt * 4.5));
    this.camera.lookAt(this.targetLookAt);

    if (!this.hoveredPlot) this.hoveredPlot = this.sim.getPlotInFrontOfFarmer();
  }
}
