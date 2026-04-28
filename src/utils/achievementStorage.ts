import { loadJSON, saveJSON, makeKey } from './storage';
import type { AchievementId } from '../game/achievements';

const ACHIEVEMENT_KEY = makeKey('achievements');
const COUNTER_KEY = makeKey('achievement-counters');

interface AchievementRecord {
  unlocked: boolean;
  dateISO?: string;
}

type AchievementMap = Partial<Record<AchievementId, AchievementRecord>>;

interface CounterState {
  perfectWavesLifetime: number;
}

const DEFAULT_COUNTERS: CounterState = { perfectWavesLifetime: 0 };

export function loadAchievements(): AchievementMap {
  return loadJSON<AchievementMap>(ACHIEVEMENT_KEY, {});
}

export function isUnlocked(id: AchievementId): boolean {
  return loadAchievements()[id]?.unlocked === true;
}

/** Returns true if newly unlocked, false if already unlocked. */
export function unlockAchievement(id: AchievementId): boolean {
  const map = loadAchievements();
  if (map[id]?.unlocked) return false;
  map[id] = { unlocked: true, dateISO: new Date().toISOString() };
  saveJSON(ACHIEVEMENT_KEY, map);
  return true;
}

export function loadCounters(): CounterState {
  return loadJSON<CounterState>(COUNTER_KEY, DEFAULT_COUNTERS);
}

export function addPerfectWaves(delta: number): number {
  const c = loadCounters();
  c.perfectWavesLifetime += delta;
  saveJSON(COUNTER_KEY, c);
  return c.perfectWavesLifetime;
}
