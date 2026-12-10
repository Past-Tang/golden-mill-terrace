export class PastoralAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  ensureContext() {
    if (this.muted) return null;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setMuted(flag) {
    this.muted = Boolean(flag);
  }

  tone(freq, endFreq, duration, type = 'triangle', gainPeak = 0.14, delay = 0) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  noiseBurst(duration, cutoff, gainPeak = 0.1, delay = 0) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const len = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;

    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(cutoff, now);
    filter.Q.setValueAtTime(1.4, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(gainPeak, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(now);
  }

  playHoe() {
    this.tone(140, 62, 0.12, 'triangle', 0.18);
    this.noiseBurst(0.09, 520, 0.11);
  }

  playPlant() {
    this.tone(420, 620, 0.08, 'sine', 0.1);
    this.tone(560, 740, 0.09, 'sine', 0.08, 0.05);
  }

  playWater() {
    this.noiseBurst(0.18, 1250, 0.09);
    this.tone(520, 840, 0.14, 'sine', 0.07, 0.02);
    this.tone(680, 980, 0.12, 'sine', 0.06, 0.08);
  }

  playHarvest() {
    this.noiseBurst(0.09, 1750, 0.07);
    this.tone(523.25, 523.25, 0.11, 'triangle', 0.12, 0);
    this.tone(659.25, 659.25, 0.12, 'triangle', 0.12, 0.06);
    this.tone(783.99, 783.99, 0.16, 'triangle', 0.13, 0.12);
  }

  playCoin() {
    this.tone(880, 880, 0.11, 'sine', 0.12, 0);
    this.tone(1174.66, 1174.66, 0.16, 'sine', 0.13, 0.07);
    this.tone(1567.98, 1567.98, 0.22, 'triangle', 0.1, 0.14);
  }

  playBuy() {
    this.tone(493.88, 659.25, 0.1, 'triangle', 0.11, 0);
    this.tone(659.25, 783.99, 0.14, 'triangle', 0.11, 0.07);
  }

  playUpgrade() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => this.tone(n, n, 0.2, 'triangle', 0.13, i * 0.075));
  }

  playAnimal(type) {
    if (type === 'hen') {
      this.tone(620, 780, 0.07, 'triangle', 0.1, 0);
      this.tone(740, 560, 0.09, 'triangle', 0.1, 0.08);
    } else {
      this.tone(290, 260, 0.22, 'sawtooth', 0.06, 0);
      this.tone(305, 250, 0.18, 'triangle', 0.08, 0.06);
    }
  }

  playDuskChime() {
    this.tone(440, 440, 0.28, 'sine', 0.1, 0);
    this.tone(554.37, 554.37, 0.3, 'sine', 0.09, 0.12);
    this.tone(659.25, 659.25, 0.42, 'triangle', 0.1, 0.24);
  }

  playMorning() {
    const notes = [523.25, 659.25, 783.99, 987.77];
    notes.forEach((n, i) => this.tone(n, n * 1.01, 0.18, 'sine', 0.1, i * 0.09));
  }
}
