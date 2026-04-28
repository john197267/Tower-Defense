import { loadJSON, saveJSON, makeKey } from './storage';
import { DEFAULT_META, type MetaUpgrades } from '../game/metaProgression';

const GEM_KEY = makeKey('gems');
const META_KEY = makeKey('meta-upgrades');

interface GemStats {
  balance: number;
  lifetimeEarned: number;
}

const DEFAULT_GEM_STATS: GemStats = { balance: 0, lifetimeEarned: 0 };

export function loadGemStats(): GemStats {
  return loadJSON<GemStats>(GEM_KEY, DEFAULT_GEM_STATS);
}

export function getGems(): number {
  return loadGemStats().balance;
}

export function addGems(amount: number): number {
  const stats = loadGemStats();
  stats.balance += amount;
  if (amount > 0) stats.lifetimeEarned += amount;
  saveJSON(GEM_KEY, stats);
  return stats.balance;
}

export function spendGems(cost: number): boolean {
  const stats = loadGemStats();
  if (stats.balance < cost) return false;
  stats.balance -= cost;
  saveJSON(GEM_KEY, stats);
  return true;
}

export function loadMetaUpgrades(): MetaUpgrades {
  return loadJSON<MetaUpgrades>(META_KEY, DEFAULT_META);
}

export function saveMetaUpgrades(meta: MetaUpgrades) {
  saveJSON(META_KEY, meta);
}
