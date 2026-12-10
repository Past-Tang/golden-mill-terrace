// Terrace of the Golden Mill — Procedural Web Audio API Pastoral Sound Synthesizer

export class PastoralAudioEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.rainNode = null;
    this.rainGain = null;
  }

  unlock() {
    if (this.muted) return;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
    }
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.rainGain && this.ctx) this.rainGain.gain.setTargetAtTime(this.muted ? 0 : 0.04, this.ctx.currentTime, 0.15);
    return this.muted;
  }

  playTone(freq, dur = 0.14, type = 'triangle', peak = 0.12, endFreq = null) {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime, osc = this.ctx.createOscillator(), g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + dur);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(peak, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0008, now + dur);
    osc.connect(g); g.connect(this.ctx.destination);
    osc.start(now); osc.stop(now + dur + 0.02);
  }

  playNoiseBurst(dur = 0.12, freq = 900, q = 1.2, peak = 0.09) {
    if (this.muted || !this.ctx) return;
    const n = Math.floor(this.ctx.sampleRate * dur), buf = this.ctx.createBuffer(1, n, this.ctx.sampleRate), ch = buf.getChannelData(0);
    for (let i = 0; i < n; i++) ch[i] = Math.random() * 2 - 1;
    const src = this.ctx.createBufferSource(); src.buffer = buf;
    const flt = this.ctx.createBiquadFilter(); flt.type = 'bandpass'; flt.frequency.value = freq; flt.Q.value = q;
    const g = this.ctx.createGain(), now = this.ctx.currentTime;
    g.gain.setValueAtTime(peak, now); g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(flt); flt.connect(g); g.connect(this.ctx.destination); src.start(now);
  }

  playTill() { this.playNoiseBurst(0.11, 340, 1.5, 0.14); this.playTone(135, 0.1, 'sine', 0.12, 72); }
  playWater() { this.playNoiseBurst(0.16, 1750, 2.2, 0.09); this.playTone(540, 0.09, 'sine', 0.07, 820); setTimeout(() => this.playTone(690, 0.08, 'sine', 0.06, 980), 45); }
  playPlant() { this.playTone(340, 0.08, 'triangle', 0.08, 480); setTimeout(() => this.playTone(510, 0.09, 'triangle', 0.07, 640), 45); }
  playScytheHarvest() {
    this.playNoiseBurst(0.14, 2400, 1.8, 0.11);
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => setTimeout(() => this.playTone(f, 0.22, 'triangle', 0.085), i * 45));
  }
  playCoinChime() { this.playTone(987.77, 0.11, 'sine', 0.1); setTimeout(() => this.playTone(1318.51, 0.22, 'sine', 0.11), 65); }
  playWorkshopHum() { this.playTone(220, 0.18, 'sawtooth', 0.05, 195); setTimeout(() => this.playTone(440, 0.16, 'triangle', 0.07, 520), 60); }
  playWorkshopReady() { this.playTone(659.25, 0.12, 'sine', 0.075); setTimeout(() => this.playTone(880, 0.18, 'triangle', 0.085), 75); }
  playAnimalCall(sp) {
    if (sp === 'hen') { this.playTone(760, 0.08, 'square', 0.04, 540); setTimeout(() => this.playTone(860, 0.09, 'square', 0.04, 620), 90); }
    else if (sp === 'sheep') this.playTone(310, 0.24, 'sawtooth', 0.045, 255);
    else this.playTone(165, 0.3, 'sawtooth', 0.05, 130);
  }
  playDayBell() { this.playTone(392, 0.45, 'triangle', 0.11, 388); setTimeout(() => this.playTone(587.33, 0.55, 'sine', 0.09, 582), 140); }

  setRainAmbiance(active) {
    if (!this.ctx) return;
    if (active && !this.rainNode) {
      const n = this.ctx.sampleRate * 2, buf = this.ctx.createBuffer(1, n, this.ctx.sampleRate), ch = buf.getChannelData(0);
      for (let i = 0; i < n; i++) ch[i] = Math.random() * 2 - 1;
      const src = this.ctx.createBufferSource(); src.buffer = buf; src.loop = true;
      const flt = this.ctx.createBiquadFilter(); flt.type = 'bandpass'; flt.frequency.value = 1150; flt.Q.value = 0.7;
      const g = this.ctx.createGain(); g.gain.value = this.muted ? 0 : 0.035;
      src.connect(flt); flt.connect(g); g.connect(this.ctx.destination); src.start();
      this.rainNode = src; this.rainGain = g;
    } else if (this.rainGain) {
      this.rainGain.gain.setTargetAtTime(active && !this.muted ? 0.035 : 0, this.ctx.currentTime, 0.2);
    }
  }
}
