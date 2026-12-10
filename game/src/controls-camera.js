// Terrace of the Golden Mill — Keyboard Locomotion, Mouse Raycaster Aiming & Diorama Camera Controller

import * as THREE from 'three';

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
    this.cameraYaw = 0.0;
    this.cameraZoom = 1.0;
    this.targetCameraPos = new THREE.Vector3(0.4, 11.6, 21.8);
    this.targetLookAt = new THREE.Vector3(-0.2, 2.3, -1.8);
    this.manualCameraOverride = false;
    this.isOrbitDragging = false;
    this.dragStartX = 0;
    this.bindEvents();
  }

  bindEvents() {
    const toolMap = { Digit1: 'hoe', Digit2: 'watering', Digit3: 'scythe', Digit4: 'seeds', Digit5: 'interact', Digit6: 'bell' };
    window.addEventListener('keydown', (e) => {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
      const c = e.code;
      if (c === 'Tab') { e.preventDefault(); this.sim.almanacOpen = !this.sim.almanacOpen; if (this.sim.almanacOpen) this.sim.ordersDrawerOpen = false; this.callbacks.onUiChange?.(); return; }
      if (c === 'Escape') { this.sim.almanacOpen = false; this.sim.ordersDrawerOpen = false; this.callbacks.onUiChange?.(); return; }
      if (c === 'KeyO') { this.sim.ordersDrawerOpen = !this.sim.ordersDrawerOpen; if (this.sim.ordersDrawerOpen) this.sim.almanacOpen = false; this.callbacks.onUiChange?.(); return; }
      if (c === 'KeyR') { if (!this.sim.ledgerOpen) { this.sim.endDay(); this.callbacks.onUiChange?.(); } return; }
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

  handleCanvasClick() {
    const hit = this.raycastScene();
    if (!hit) return;
    const pt = hit.point, dx = pt.x - this.sim.farmer.x, dz = pt.z - this.sim.farmer.z, dist = Math.hypot(dx, dz);
    if (dist > 2.4 && dist < 12) {
      const k = ((dist - 1.55) / dist) * 0.58;
      this.sim.farmer.x = this.clampX(this.sim.farmer.x + dx * k);
      this.sim.farmer.z = this.clampZ(this.sim.farmer.z + dz * k);
      this.sim.farmer.y = this.sim.getGroundHeightAt(this.sim.farmer.x, this.sim.farmer.z);
    }
    if (hit.kind === 'station') {
      const res = this.sim.workshops.interactWithStation(hit.data.stationId, this.sim);
      this.sim.pushEvent('artisan', res); this.callbacks.onActionResult?.(res); return;
    }
    if (hit.kind === 'animal') {
      const a = this.sim.livestock.animals.find((x) => x.id === hit.data.animalId);
      if (a) { const res = this.sim.livestock.interactWithAnimal(a, this.sim); this.sim.pushEvent('livestock', res); this.callbacks.onActionResult?.(res); return; }
    }
    if (hit.kind === 'wharf') {
      const earned = this.sim.shipAllHarvest();
      if (earned > 0) { const res = { ok: true, action: 'sell', earned, x: -9.4, y: 1.2, z: 5.2 }; this.sim.pushEvent('sell', res); this.callbacks.onActionResult?.(res); }
      return;
    }
    this.callbacks.onActionResult?.(this.sim.performToolAt(pt.x, pt.z));
  }

  triggerPrimaryAction() {
    if (this.sim.almanacOpen || this.sim.ledgerOpen) return;
    this.callbacks.onAudioUnlock?.();
    const target = this.hoveredPlot || this.sim.getPlotInFrontOfFarmer();
    const tx = target ? target.x : this.sim.farmer.x + Math.sin(this.sim.farmer.facing) * 1.4;
    const tz = target ? target.z : this.sim.farmer.z + Math.cos(this.sim.farmer.facing) * 1.4;
    this.callbacks.onActionResult?.(this.sim.performToolAt(tx, tz));
  }

  triggerContextInteract() {
    if (this.sim.almanacOpen || this.sim.ledgerOpen) return;
    this.callbacks.onAudioUnlock?.();
    const f = this.sim.farmer;
    const st = this.sim.workshops.findNearestStation(f.x, f.z, 3.6);
    if (st) { const res = this.sim.workshops.interactWithStation(st.id, this.sim); this.sim.pushEvent('artisan', res); this.callbacks.onActionResult?.(res); return; }
    const ani = this.sim.livestock.findNearestAnimal(f.x, f.z, 3.0);
    if (ani) { const res = this.sim.livestock.interactWithAnimal(ani, this.sim); this.sim.pushEvent('livestock', res); this.callbacks.onActionResult?.(res); return; }
    if (Math.hypot(f.x + 9.4, f.z - 5.2) < 3.4) {
      const earned = this.sim.shipAllHarvest();
      if (earned > 0) { const res = { ok: true, action: 'sell', earned, x: -9.4, y: 1.2, z: 5.2 }; this.sim.pushEvent('sell', res); this.callbacks.onActionResult?.(res); }
      return;
    }
    const prev = this.sim.selectedTool; this.sim.selectedTool = 'interact'; this.triggerPrimaryAction(); this.sim.selectedTool = prev;
  }

  clampX(x) { return Math.max(-11.4, Math.min(11.4, x)); }
  clampZ(z) { return Math.max(-9.6, Math.min(8.8, z)); }

  setCameraPreset(pos, lookAt) {
    this.manualCameraOverride = true;
    this.camera.position.set(pos[0], pos[1], pos[2]);
    this.camera.lookAt(lookAt[0], lookAt[1], lookAt[2]);
  }

  update(dt) {
    const f = this.sim.farmer;
    if (!this.sim.almanacOpen && !this.sim.ledgerOpen) {
      const mx = (this.keys.has('KeyD') || this.keys.has('ArrowRight') ? 1 : 0) - (this.keys.has('KeyA') || this.keys.has('ArrowLeft') ? 1 : 0);
      const mz = (this.keys.has('KeyS') || this.keys.has('ArrowDown') ? 1 : 0) - (this.keys.has('KeyW') || this.keys.has('ArrowUp') ? 1 : 0);
      if (mx || mz) {
        this.manualCameraOverride = false;
        const len = Math.hypot(mx, mz);
        f.x = this.clampX(f.x + (mx / len) * 5.4 * dt);
        f.z = this.clampZ(f.z + (mz / len) * 5.4 * dt);
        f.y += (this.sim.getGroundHeightAt(f.x, f.z) - f.y) * Math.min(1, dt * 12);
        f.facing = Math.atan2(mx, mz);
        f.walkPhase += dt * 11;
        f.isMoving = true;
      } else {
        f.isMoving = false;
        f.y += (this.sim.getGroundHeightAt(f.x, f.z) - f.y) * Math.min(1, dt * 10);
      }
    }
    if (!this.manualCameraOverride) {
      const fx = f.x * 0.22, fz = f.z * 0.14, rad = 21.6 * this.cameraZoom;
      this.targetCameraPos.set(fx + Math.sin(this.cameraYaw) * rad, 11.6 * this.cameraZoom, fz + Math.cos(this.cameraYaw) * rad);
      this.targetLookAt.set(fx * 0.6 - 0.2, 2.25, fz * 0.6 - 1.8);
      this.camera.position.lerp(this.targetCameraPos, Math.min(1, dt * 4.2));
      this.camera.lookAt(this.targetLookAt);
    }
    if (!this.hoveredPlot) this.hoveredPlot = this.sim.getPlotInFrontOfFarmer();
  }
}
