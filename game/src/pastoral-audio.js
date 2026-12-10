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
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.rainGain && this.ctx) {
      this.rainGain.gain.setTargetAtTime(this.muted ? 0 : 0.04, this.ctx.currentTime, 0.15);
    }
    return this.muted;
  }

  playTone(freq, duration = 0.14, type = 'triangle', gainPeak = 0.12, endFreq = null) {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playNoiseBurst(duration = 0.12, filterFreq = 900, q = 1.2, gainPeak = 0.09) {
    if (this.muted || !this.ctx) return;
    const sampleCount = Math.floor(this.ctx.sampleRate * duration);
    const buffer = this.ctx.createBuffer(1, sampleCount, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = filterFreq;
    filter.Q.value = q;

    const gain = this.ctx.createGain();
    const now = this.ctx.currentTime;
    gain.gain.setValueAtTime(gainPeak, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    src.start(now);
  }

  playTill() {
    this.playNoiseBurst(0.11, 340, 1.5, 0.14);
    this.playTone(135, 0.1, 'sine', 0.12, 72);
  }

  playWater() {
    this.playNoiseBurst(0.16, 1750, 2.2, 0.09);
    this.playTone(540, 0.09, 'sine', 0.07, 820);
    setTimeout(() => this.playTone(690, 0.08, 'sine', 0.06, 980), 45);
  }

  playPlant() {
    this.playTone(340, 0.08, 'triangle', 0.08, 480);
    setTimeout(() => this.playTone(510, 0.09, 'triangle', 0.07, 640), 45);
  }

  playScytheHarvest() {
    // Crisp blade swish + warm pentatonic harvest chord
    this.playNoiseBurst(0.14, 2400, 1.8, 0.11);
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, idx) => {
      setTimeout(() => this.playTone(f, 0.22, 'triangle', 0.085), idx * 45);
    });
  }

  playCoinChime() {
    this.playTone(987.77, 0.11, 'sine', 0.1);
    setTimeout(() => this.playTone(1318.51, 0.22, 'sine', 0.11), 65);
  }

  playWorkshopHum() {
    this.playTone(220, 0.18, 'sawtooth', 0.05, 195);
    setTimeout(() => this.playTone(440, 0.16, 'triangle', 0.07, 520), 60);
  }

  playAnimalCall(species) {
    if (species === 'hen') {
      this.playTone(760, 0.08, 'square', 0.04, 540);
      setTimeout(() => this.playTone(860, 0.09, 'square', 0.04, 620), 90);
    } else if (species === 'sheep') {
      this.playTone(310, 0.24, 'sawtooth', 0.045, 255);
    } else {
      this.playTone(165, 0.3, 'sawtooth', 0.05, 130);
    }
  }

  playDayBell() {
    this.playTone(392.0, 0.45, 'triangle', 0.11, 388);
    setTimeout(() => this.playTone(587.33, 0.55, 'sine', 0.09, 582), 140);
  }

  setRainAmbiance(active) {
    if (!this.ctx) return;
    if (active && !this.rainNode) {
      const len = this.ctx.sampleRate * 2;
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1;
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 1150;
      filter.Q.value = 0.7;

      const gain = this.ctx.createGain();
      gain.gain.value = this.muted ? 0 : 0.035;

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      src.start();
      this.rainNode = src;
      this.rainGain = gain;
    } else if (this.rainGain) {
      this.rainGain.gain.setTargetAtTime(active && !this.muted ? 0.035 : 0, this.ctx.currentTime, 0.2);
    }
  }
}
