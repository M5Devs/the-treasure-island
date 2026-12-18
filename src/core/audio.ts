import { STORAGE_KEYS } from '../config/game';

export type SfxName = 'click' | 'pop' | 'correct' | 'wrong' | 'star' | 'fanfare' | 'sail';

function readMuted(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEYS.muted) === '1';
  } catch {
    return false;
  }
}

function readAmbient(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEYS.ambient) !== '0';
  } catch {
    return true;
  }
}

class AudioBus {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private muted = readMuted();
  private ambient = readAmbient();
  private ambientGain: GainNode | null = null;
  private ambientNodes: OscillatorNode[] = [];

  isMuted(): boolean {
    return this.muted;
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
    try {
      localStorage.setItem(STORAGE_KEYS.muted, muted ? '1' : '0');
    } catch {
      /* private mode */
    }
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(muted ? 0 : 0.9, this.ctx.currentTime, 0.02);
    }
  }

  toggleMuted(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  isAmbientOn(): boolean {
    return this.ambient;
  }

  setAmbient(on: boolean): void {
    this.ambient = on;
    try {
      localStorage.setItem(STORAGE_KEYS.ambient, on ? '1' : '0');
    } catch {
      /* private mode */
    }
    if (on) this.startAmbient();
    else this.stopAmbient();
  }

  toggleAmbient(): boolean {
    this.setAmbient(!this.ambient);
    return this.ambient;
  }

  /** Starts the ambient pad if the player enabled it (call after a user gesture). */
  ensureAmbient(): void {
    if (this.ambient) this.startAmbient();
  }

  private startAmbient(): void {
    this.unlock();
    const ctx = this.ctx;
    const master = this.master;
    if (!ctx || !master || this.ambientGain) return;

    const gain = ctx.createGain();
    gain.gain.value = 0.0001;
    gain.connect(master);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 720;
    filter.Q.value = 0.4;
    filter.connect(gain);

    const voices = [110, 164.81, 220, 329.63];
    voices.forEach((freq, index) => {
      const osc = ctx.createOscillator();
      osc.type = index % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.value = freq;
      const voice = ctx.createGain();
      voice.gain.value = 0.055 / (index + 1);
      osc.connect(voice);
      voice.connect(filter);

      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.05 + index * 0.027;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 0.018 / (index + 1);
      lfo.connect(lfoGain);
      lfoGain.connect(voice.gain);
      osc.start();
      lfo.start();
      this.ambientNodes.push(osc, lfo);
    });

    gain.gain.setTargetAtTime(0.2, ctx.currentTime, 1.6);
    this.ambientGain = gain;
  }

  private stopAmbient(): void {
    const gain = this.ambientGain;
    const nodes = this.ambientNodes;
    this.ambientGain = null;
    this.ambientNodes = [];
    if (!gain || !this.ctx) return;
    gain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.25);
    window.setTimeout(() => {
      nodes.forEach((node) => {
        try {
          node.stop();
        } catch {
          /* already stopped */
        }
      });
      gain.disconnect();
    }, 800);
  }

  /** Must be called from a user gesture (pointerdown) to satisfy autoplay policies. */
  unlock(): void {
    if (!this.ctx) {
      const Ctor =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return;
      try {
        this.ctx = new Ctor();
        this.master = this.ctx.createGain();
        this.master.gain.value = this.muted ? 0 : 0.9;
        this.master.connect(this.ctx.destination);
      } catch {
        this.ctx = null;
        return;
      }
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume();
  }

  play(name: SfxName): void {
    if (this.muted) return;
    this.unlock();
    const ctx = this.ctx;
    const master = this.master;
    if (!ctx || !master) return;

    const now = ctx.currentTime + 0.01;
    switch (name) {
      case 'click':
        this.tone(660, 0.06, 'square', 0.14, now);
        break;
      case 'pop':
        this.tone(880, 0.09, 'sine', 0.2, now, 520);
        break;
      case 'correct':
        [523.25, 659.25, 783.99].forEach((f, i) => this.tone(f, 0.16, 'triangle', 0.22, now + i * 0.085));
        break;
      case 'wrong':
        this.tone(233, 0.22, 'sawtooth', 0.13, now, 165);
        break;
      case 'star':
        [1318, 1568, 2093].forEach((f, i) => this.tone(f, 0.18, 'sine', 0.14, now + i * 0.06));
        break;
      case 'fanfare':
        [523.25, 659.25, 783.99, 1046.5].forEach((f, i) =>
          this.tone(f, 0.3, 'triangle', 0.2, now + i * 0.13),
        );
        this.tone(392, 0.7, 'sine', 0.12, now + 0.5);
        break;
      case 'sail':
        this.noise(0.9, 0.1, now);
        break;
    }
  }

  private tone(
    freq: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    when: number,
    slideTo?: number,
  ): void {
    const ctx = this.ctx;
    const master = this.master;
    if (!ctx || !master) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, when);
    if (slideTo !== undefined) osc.frequency.exponentialRampToValueAtTime(slideTo, when + duration);
    gain.gain.setValueAtTime(0.0001, when);
    gain.gain.exponentialRampToValueAtTime(volume, when + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + duration);
    osc.connect(gain);
    gain.connect(master);
    osc.start(when);
    osc.stop(when + duration + 0.05);
  }

  private noise(duration: number, volume: number, when: number): void {
    const ctx = this.ctx;
    const master = this.master;
    if (!ctx || !master) return;
    const frames = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, frames, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < frames; i += 1) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / frames);
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(700, when);
    filter.frequency.exponentialRampToValueAtTime(2200, when + duration);
    filter.Q.value = 0.7;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(volume, when);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + duration);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    source.start(when);
    source.stop(when + duration);
  }
}

export const sfx = new AudioBus();
