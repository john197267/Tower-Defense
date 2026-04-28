const NOTE = {
  C3: 130.81,
  D3: 146.83,
  E3: 164.81,
  F3: 174.61,
  G3: 196.0,
  A3: 220.0,
  B3: 246.94,
  C4: 261.63,
  D4: 293.66,
  E4: 329.63,
  F4: 349.23,
  G4: 392.0,
  A4: 440.0,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  G5: 783.99,
  A5: 880.0,
};

const MELODY: number[][] = [
  [NOTE.A4, NOTE.C5, NOTE.E5, NOTE.D5, NOTE.C5, NOTE.E5, NOTE.G5, NOTE.E5],
  [NOTE.A4, NOTE.C5, NOTE.D5, NOTE.G4, NOTE.A4, 0, NOTE.C5, NOTE.E5],
  [NOTE.F4, NOTE.A4, NOTE.C5, NOTE.A4, NOTE.D5, NOTE.A4, NOTE.C5, NOTE.A4],
  [NOTE.A4, NOTE.C5, NOTE.E5, NOTE.G5, NOTE.A5, NOTE.G5, NOTE.E5, NOTE.D5],
];

const BASS: number[][] = [
  [NOTE.A3, 0, NOTE.E3, 0, NOTE.A3, 0, NOTE.E3, 0],
  [NOTE.A3, 0, NOTE.E3, 0, NOTE.A3, 0, NOTE.E3, 0],
  [NOTE.F3, 0, NOTE.C4, 0, NOTE.F3, 0, NOTE.C4, 0],
  [NOTE.A3, 0, NOTE.E3, 0, NOTE.A3, 0, NOTE.E3, 0],
];

const BPM = 108;
const EIGHTH_SEC = 60 / BPM / 2;
const LOOKAHEAD_MS = 25;
const SCHEDULE_AHEAD = 0.12;

class BgmPlayer {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private volume = 0.35;
  private playing = false;
  private timer: ReturnType<typeof setInterval> | null = null;

  private nextNoteTime = 0;
  private barIndex = 0;
  private noteIndex = 0;

  setVolume(v: number) {
    this.volume = Math.max(0, Math.min(1, v));
    if (this.masterGain) this.masterGain.gain.value = this.volume;
  }

  async start() {
    if (this.playing) return;
    const ctx = this.ensure();
    if (ctx.state === 'suspended') await ctx.resume();
    if (ctx.state !== 'running') return;

    this.playing = true;
    this.barIndex = 0;
    this.noteIndex = 0;
    this.nextNoteTime = ctx.currentTime + 0.05;
    this.timer = setInterval(() => this.scheduler(), LOOKAHEAD_MS);
  }

  stop() {
    this.playing = false;
    if (this.timer !== null) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  isPlaying(): boolean {
    return this.playing;
  }

  private ensure(): AudioContext {
    if (this.ctx) return this.ctx;
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    this.ctx = new Ctor();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = this.volume;
    this.masterGain.connect(this.ctx.destination);
    return this.ctx;
  }

  private scheduler() {
    if (!this.playing || !this.ctx) return;
    const ctx = this.ctx;

    while (this.nextNoteTime < ctx.currentTime + SCHEDULE_AHEAD) {
      const melodyFreq = MELODY[this.barIndex][this.noteIndex];
      const bassFreq = BASS[this.barIndex][this.noteIndex];

      if (melodyFreq > 0) {
        this.playNote(melodyFreq, 'square', 0.05, EIGHTH_SEC * 0.92, this.nextNoteTime);
      }
      if (bassFreq > 0) {
        this.playNote(bassFreq, 'triangle', 0.13, EIGHTH_SEC * 1.5, this.nextNoteTime);
      }

      this.nextNoteTime += EIGHTH_SEC;
      this.noteIndex++;
      if (this.noteIndex >= MELODY[this.barIndex].length) {
        this.noteIndex = 0;
        this.barIndex = (this.barIndex + 1) % MELODY.length;
      }
    }
  }

  private playNote(
    freq: number,
    type: OscillatorType,
    peak: number,
    duration: number,
    startTime: number
  ) {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(0, startTime);
    gain.gain.linearRampToValueAtTime(peak, startTime + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0005, startTime + duration);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.05);
  }
}

export const bgm = new BgmPlayer();
