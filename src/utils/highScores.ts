import { loadJSON, saveJSON, makeKey } from './storage';

const STORAGE_KEY = makeKey('high-scores');

type ScoreMap = Record<string, number>;

function load(): ScoreMap {
  return loadJSON<ScoreMap>(STORAGE_KEY, {});
}

function persist(map: ScoreMap) {
  saveJSON(STORAGE_KEY, map);
}

export function getBestScore(mapId: string): number {
  return load()[mapId] ?? 0;
}

export function getAllBestScores(): ScoreMap {
  return load();
}

/** Returns true if the score was a new record. */
export function setIfBetter(mapId: string, score: number): boolean {
  const map = load();
  const prev = map[mapId] ?? 0;
  if (score <= prev) return false;
  map[mapId] = score;
  persist(map);
  return true;
}

export function resetHighScores() {
  persist({});
}
