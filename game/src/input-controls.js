import { CROP_ORDER, WORLD_H, WORLD_W } from './farm-config.js';
import { advanceToNextDay, openEndOfDayLedger, performPrimaryAction, shipBasket } from './farm-actions.js';

export function bindControls(canvas, state, audio, hud) {
  const toWorld = (clientX, clientY) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = WORLD_W / Math.max(1, rect.width);
    const scaleY = WORLD_H / Math.max(1, rect.height);
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY,
    };
  };

  canvas.addEventListener('mousemove', (e) => {
    const pt = toWorld(e.clientX, e.clientY);
    state.input.mouseX = pt.x;
    state.input.mouseY = pt.y;
    state.input.mouseActive = true;
  });

  canvas.addEventListener('mouseleave', () => {
    state.input.mouseActive = false;
  });

  canvas.addEventListener('mousedown', (e) => {
    if (e.button !== 0) return;
    if (state.almanacOpen) {
      state.almanacOpen = false;
      hud.sync(true);
      return;
    }
    if (state.ledgerOpen) return;
    const pt = toWorld(e.clientX, e.clientY);
    state.input.mouseX = pt.x;
    state.input.mouseY = pt.y;
    state.input.mouseActive = true;
    performPrimaryAction(state, audio, pt);
    hud.sync(true);
  });

  window.addEventListener('keydown', (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
      e.preventDefault();
    }

    if (state.ledgerOpen) {
      if (e.code === 'Enter' || e.code === 'Space') {
        advanceToNextDay(state, audio);
        hud.sync(true);
      }
      return;
    }

    if (e.code === 'Escape' && state.almanacOpen) {
      state.almanacOpen = false;
      hud.sync(true);
      return;
    }

    if (e.code === 'KeyB' || e.code === 'KeyC') {
      state.almanacOpen = !state.almanacOpen;
      hud.sync(true);
      return;
    }

    if (e.code === 'KeyM') {
      state.muted = !state.muted;
      audio.setMuted(state.muted);
      hud.sync(true);
      return;
    }

    if (state.almanacOpen) return;

    state.input.keys.add(e.code);

    if (e.code === 'Digit1') {
      state.farmer.tool = 'hoe';
      hud.sync(true);
    } else if (e.code === 'Digit2') {
      state.farmer.tool = 'water';
      hud.sync(true);
    } else if (e.code === 'Digit3') {
      state.farmer.tool = 'scythe';
      hud.sync(true);
    } else if (e.code === 'Digit4') {
      state.farmer.tool = 'seed';
      hud.sync(true);
    } else if (e.code === 'KeyQ') {
      const idx = CROP_ORDER.indexOf(state.farmer.selectedSeed);
      for (let step = 1; step <= CROP_ORDER.length; step++) {
        const nextId = CROP_ORDER[(idx + step) % CROP_ORDER.length];
        if ((state.seeds[nextId] ?? 0) > 0 || step === CROP_ORDER.length) {
          state.farmer.selectedSeed = nextId;
          state.farmer.tool = 'seed';
          break;
        }
      }
      hud.sync(true);
    } else if (e.code === 'Space') {
      state.input.mouseActive = false;
      performPrimaryAction(state, audio, null);
      hud.sync(true);
    } else if (e.code === 'KeyF') {
      shipBasket(state, audio);
      hud.sync(true);
    } else if (e.code === 'KeyE') {
      openEndOfDayLedger(state, audio);
      hud.sync(true);
    }
  });

  window.addEventListener('keyup', (e) => {
    state.input.keys.delete(e.code);
  });

  window.addEventListener('blur', () => {
    state.input.keys.clear();
  });
}
