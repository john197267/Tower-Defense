import { loadJSON, saveJSON, makeKey } from './storage';

const STARS_KEY = makeKey('stars');
const BEST_WAVE_KEY = makeKey('best-wave');

type StarsMap = Record<string, number>;
type WaveMap = Record<string, number>;

export type Stars = 0 | 1 | 2 | 3;

export function computeStars(
  livesRemaining: number,
  maxLives: number,
  isVictory: boolean
): Stars {
  if (!isVictory) return 0;
  if (maxLives <= 0) return 0;
  const ratio = livesRemaining / maxLives;
  if (ratio >= 0.8) return 3;
  if (ratio >= 0.5) return 2;
  if (livesRemaining > 0) return 1;
  return 0;
}

function buildKey(mapId: string, difficulty: string): string {
  return `${mapId}:${difficulty}`;
}

export function getStars(mapId: string, difficulty: string): Stars {
  const map = loadJSON<StarsMap>(STARS_KEY, {});
  return (map[buildKey(mapId, difficulty)] as Stars) ?? 0;
}

export function setStarsIfBetter(
  mapId: string,
  difficulty: string,
  stars: Stars
): boolean {
  if (stars === 0) return false;
  const map = loadJSON<StarsMap>(STARS_KEY, {});
  const key = buildKey(mapId, difficulty);
  const prev = map[key] ?? 0;
  if (stars <= prev) return false;
  map[key] = stars;
  saveJSON(STARS_KEY, map);
  return true;
}

export function getAllStars(): StarsMap {
  return loadJSON<StarsMap>(STARS_KEY, {});
}

export function getBestWave(mapId: string, difficulty: string): number {
  const map = loadJSON<WaveMap>(BEST_WAVE_KEY, {});
  return map[buildKey(mapId, difficulty)] ?? 0;
}

export function setBestWaveIfBetter(
  mapId: string,
  difficulty: string,
  wave: number
): boolean {
  const map = loadJSON<WaveMap>(BEST_WAVE_KEY, {});
  const key = buildKey(mapId, difficulty);
  const prev = map[key] ?? 0;
  if (wave <= prev) return false;
  map[key] = wave;
  saveJSON(BEST_WAVE_KEY, map);
  return true;
}

export function getAllBestWaves(): WaveMap {
  return loadJSON<WaveMap>(BEST_WAVE_KEY, {});
}
