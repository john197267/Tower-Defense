import type { SpawnRequest } from './SpawnManager';

export interface WaveSpec {
  spawns: SpawnRequest[];
  reward: number;
}

export const PREPARE_TIME_FIRST = 8;
export const PREPARE_TIME_BETWEEN = 12;

export const WAVES: WaveSpec[] = [
  { spawns: [{ type: 'normal', count: 5, intervalSec: 1.0 }], reward: 30 },
  { spawns: [{ type: 'normal', count: 8, intervalSec: 0.8 }], reward: 35 },
  {
    spawns: [
      { type: 'normal', count: 8, intervalSec: 0.7 },
      { type: 'fast', count: 4, intervalSec: 0.6 },
    ],
    reward: 40,
  },
  { spawns: [{ type: 'fast', count: 10, intervalSec: 0.5 }], reward: 45 },
  // wave 5: first boss
  {
    spawns: [
      { type: 'normal', count: 10, intervalSec: 0.5 },
      { type: 'boss', count: 1, intervalSec: 1.0 },
    ],
    reward: 80,
  },
  {
    spawns: [
      { type: 'normal', count: 10, intervalSec: 0.5 },
      { type: 'armored', count: 3, intervalSec: 1.0 },
    ],
    reward: 50,
  },
  {
    spawns: [
      { type: 'fast', count: 12, intervalSec: 0.45 },
      { type: 'armored', count: 2, intervalSec: 1.0 },
    ],
    reward: 55,
  },
  { spawns: [{ type: 'armored', count: 6, intervalSec: 0.8 }], reward: 60 },
  {
    spawns: [
      { type: 'normal', count: 15, intervalSec: 0.4 },
      { type: 'fast', count: 8, intervalSec: 0.4 },
    ],
    reward: 60,
  },
  // wave 10: boss
  {
    spawns: [
      { type: 'armored', count: 5, intervalSec: 0.7 },
      { type: 'boss', count: 1, intervalSec: 1.0 },
    ],
    reward: 100,
  },
  {
    spawns: [
      { type: 'fast', count: 16, intervalSec: 0.4 },
      { type: 'armored', count: 4, intervalSec: 0.8 },
    ],
    reward: 65,
  },
  {
    spawns: [
      { type: 'normal', count: 18, intervalSec: 0.4 },
      { type: 'armored', count: 6, intervalSec: 0.8 },
    ],
    reward: 70,
  },
  {
    spawns: [
      { type: 'fast', count: 18, intervalSec: 0.35 },
      { type: 'armored', count: 6, intervalSec: 0.6 },
    ],
    reward: 75,
  },
  {
    spawns: [
      { type: 'armored', count: 10, intervalSec: 0.6 },
      { type: 'fast', count: 10, intervalSec: 0.4 },
    ],
    reward: 80,
  },
  // wave 15: boss
  {
    spawns: [
      { type: 'normal', count: 12, intervalSec: 0.4 },
      { type: 'armored', count: 4, intervalSec: 0.7 },
      { type: 'boss', count: 1, intervalSec: 1.0 },
    ],
    reward: 120,
  },
  { spawns: [{ type: 'fast', count: 20, intervalSec: 0.3 }], reward: 80 },
  {
    spawns: [
      { type: 'armored', count: 12, intervalSec: 0.5 },
      { type: 'normal', count: 15, intervalSec: 0.4 },
    ],
    reward: 85,
  },
  {
    spawns: [
      { type: 'fast', count: 20, intervalSec: 0.3 },
      { type: 'armored', count: 8, intervalSec: 0.5 },
    ],
    reward: 90,
  },
  {
    spawns: [
      { type: 'normal', count: 20, intervalSec: 0.3 },
      { type: 'armored', count: 8, intervalSec: 0.5 },
      { type: 'fast', count: 12, intervalSec: 0.3 },
    ],
    reward: 100,
  },
  // wave 20: final
  {
    spawns: [
      { type: 'armored', count: 6, intervalSec: 0.5 },
      { type: 'fast', count: 12, intervalSec: 0.3 },
      { type: 'boss', count: 2, intervalSec: 4.0 },
    ],
    reward: 200,
  },
];

export const TOTAL_WAVES = WAVES.length;
