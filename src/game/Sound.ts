export interface SoundSpec {
  type?: OscillatorType;
  startFreq: number;
  endFreq?: number;
  duration: number;
  volume?: number;
}

export const SFX = {
  shoot: { type: 'square', startFreq: 900, endFreq: 1300, duration: 0.05, volume: 0.04 },
  shootSniper: { type: 'square', startFreq: 1400, endFreq: 600, duration: 0.08, volume: 0.07 },
  shootMagic: { type: 'sine', startFreq: 700, endFreq: 1200, duration: 0.1, volume: 0.06 },
  shootFrost: { type: 'sine', startFreq: 1200, endFreq: 800, duration: 0.08, volume: 0.05 },
  hit: { type: 'sine', startFreq: 600, endFreq: 240, duration: 0.08, volume: 0.06 },
  enemyDie: { type: 'triangle', startFreq: 320, endFreq: 80, duration: 0.18, volume: 0.09 },
  bossDie: { type: 'sawtooth', startFreq: 200, endFreq: 40, duration: 0.6, volume: 0.18 },
  explosion: { type: 'sawtooth', startFreq: 220, endFreq: 50, duration: 0.3, volume: 0.14 },
  place: { type: 'sine', startFreq: 440, endFreq: 660, duration: 0.14, volume: 0.1 },
  upgrade: { type: 'sine', startFreq: 660, endFreq: 990, duration: 0.22, volume: 0.13 },
  sell: { type: 'sine', startFreq: 440, endFreq: 220, duration: 0.16, volume: 0.1 },
  waveStart: { type: 'triangle', startFreq: 220, endFreq: 440, duration: 0.3, volume: 0.15 },
  waveCleared: { type: 'sine', startFreq: 660, endFreq: 990, duration: 0.4, volume: 0.15 },
  leak: { type: 'sawtooth', startFreq: 200, endFreq: 80, duration: 0.4, volume: 0.18 },
  gameOver: { type: 'sawtooth', startFreq: 220, endFreq: 50, duration: 1.0, volume: 0.22 },
  victory: { type: 'sine', startFreq: 523, endFreq: 1046, duration: 0.7, volume: 0.2 },
} as const satisfies Record<string, SoundSpec>;

export type SfxName = keyof typeof SFX;

export class SoundManager {
  private audio: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private volume = 0.5;
  private lastPlayedAt: Partial<Record<SfxName, number>> = {};

  setVolume(v: number) {
    this.volume = Math.max(0, Math.min(1, v));
    if (this.masterGain) this.masterGain.gain.value = this.volume;
  }

  /** Must be called from a user-gesture handler the first time. */
  async resume() {
    const ctx = this.ensure();
    if (ctx.state === 'suspended') await ctx.resume();
  }

  play(name: SfxName, throttleMs = 0) {
    if (this.volume <= 0) return;
    const ctx = this.ensure();
    if (ctx.state !== 'running') return;

    if (throttleMs > 0) {
      const now = performance.now();
      const last = this.lastPlayedAt[name] ?? -Infinity;
      if (now - last < throttleMs) return;
      this.lastPlayedAt[name] = now;
    }

    const spec = SFX[name];
    const t0 = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = spec.type ?? 'sine';
    osc.frequency.setValueAtTime(spec.startFreq, t0);
    if (spec.endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(20, spec.endFreq),
        t0 + spec.duration
      );
    }

    const peak = spec.volume ?? 0.3;
    gain.gain.setValueAtTime(peak, t0);
    gain.gain.exponentialRampToValueAtTime(0.0005, t0 + spec.duration);

    osc.connect(gain);
    gain.connect(this.masterGain!);
    osc.start(t0);
    osc.stop(t0 + spec.duration + 0.02);
  }

  private ensure(): AudioContext {
    if (this.audio) return this.audio;
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    this.audio = new Ctor();
    this.masterGain = this.audio.createGain();
    this.masterGain.gain.value = this.volume;
    this.masterGain.connect(this.audio.destination);
    return this.audio;
  }
}

export const sound = new SoundManager();
