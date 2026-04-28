import type { SpawnManager } from './SpawnManager';
import { WAVES, PREPARE_TIME_FIRST, PREPARE_TIME_BETWEEN, TOTAL_WAVES, type WaveSpec } from './waves';
import { generateEndlessWave } from './endless';
import type { GameMode } from '../store/gameStore';

export type WaveState = 'preparing' | 'spawning' | 'completed';

export interface WaveCallbacks {
  onWaveStart?: (waveNumber: number) => void;
  onWaveCleared?: (waveNumber: number, reward: number) => void;
  onAllCleared?: () => void;
}

export class WaveManager {
  private spawn: SpawnManager;
  private callbacks: WaveCallbacks;
  private mode: GameMode;
  private currentSpec: WaveSpec | null = null;

  state: WaveState = 'preparing';
  /** Number of waves *started*. 0 means no wave has started yet. */
  currentWaveIndex = 0;
  prepareTimer = PREPARE_TIME_FIRST;

  constructor(
    spawn: SpawnManager,
    callbacks: WaveCallbacks = {},
    mode: GameMode = 'campaign'
  ) {
    this.spawn = spawn;
    this.callbacks = callbacks;
    this.mode = mode;
  }

  /** Returns true if a new wave was actually started. */
  startNextWave(): boolean {
    if (this.state !== 'preparing') return false;
    if (this.mode === 'campaign' && this.currentWaveIndex >= TOTAL_WAVES) return false;

    const waveNumber = this.currentWaveIndex + 1;
    const wave: WaveSpec =
      this.mode === 'endless'
        ? generateEndlessWave(waveNumber)
        : WAVES[this.currentWaveIndex];

    for (const s of wave.spawns) this.spawn.enqueue(s);
    this.currentSpec = wave;

    this.currentWaveIndex++;
    this.state = 'spawning';
    this.prepareTimer = 0;
    this.callbacks.onWaveStart?.(this.currentWaveIndex);
    return true;
  }

  update(dt: number, activeEnemies: number) {
    if (this.state === 'preparing') {
      this.prepareTimer = Math.max(0, this.prepareTimer - dt);
      if (this.prepareTimer === 0) this.startNextWave();
      return;
    }

    if (this.state === 'spawning') {
      if (!this.spawn.hasPending() && activeEnemies === 0) {
        const justFinished = this.currentWaveIndex;
        const reward = this.currentSpec?.reward ?? 0;
        this.callbacks.onWaveCleared?.(justFinished, reward);

        if (this.mode === 'campaign' && justFinished >= TOTAL_WAVES) {
          this.state = 'completed';
          this.callbacks.onAllCleared?.();
        } else {
          this.state = 'preparing';
          this.prepareTimer = PREPARE_TIME_BETWEEN;
        }
      }
    }
  }

  isCompleted(): boolean {
    return this.state === 'completed';
  }
}
