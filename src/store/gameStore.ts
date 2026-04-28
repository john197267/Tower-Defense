import { create } from 'zustand';
import type { TowerTypeValue } from '../game/entities/towerTypes';
import type { TargetingMode } from '../game/entities/Tower';
import type { WaveState } from '../game/WaveManager';
import { TOTAL_WAVES } from '../game/waves';
import { sound } from '../game/Sound';
import { bgm } from '../game/Bgm';
import type { UnlockedAchievement } from '../game/AchievementTracker';
import type { SkillId } from '../game/skills';
import { MAX_MANA } from '../game/skills';
import {
  DIFFICULTIES,
  type DifficultyId,
} from '../game/difficulty';
import {
  getMetaEffect,
  nextMetaCost,
  type MetaUpgradeId,
  type MetaUpgrades,
} from '../game/metaProgression';
import {
  getGems,
  loadMetaUpgrades,
  saveMetaUpgrades,
  spendGems,
} from '../utils/gems';

export interface SelectedTowerInfo {
  id: number;
  type: TowerTypeValue;
  label: string;
  level: number;
  maxLevel: number;
  damage: number;
  range: number;
  attackSpeed: number;
  upgradeCost: number;
  sellValue: number;
  isBuffer: boolean;
  buffActive: boolean;
  description: string;
  targetingMode: TargetingMode;
}

export type GameMode = 'campaign' | 'endless';

export interface LastResult {
  score: number;
  wasRecord: boolean;
  best: number;
  gemsEarned: number;
  stars: 0 | 1 | 2 | 3 | 3;
  wasNewStars: boolean;
  wavesReached: number;
  bestWave: number;
  wasNewBestWave: boolean;
  mode: GameMode;
}

export type View = 'menu' | 'mapSelect' | 'metaShop' | 'achievements' | 'game' | 'settings';

export interface GameState {
  gold: number;
  lives: number;
  maxLives: number;
  currentWave: number;
  maxWaves: number;
  isPaused: boolean;
  isGameOver: boolean;
  isVictory: boolean;
  gameSpeed: 1 | 2 | 3;

  fps: number;
  lastClickedCell: { x: number; y: number } | null;
  showGrid: boolean;

  enemyCount: number;
  enemiesKilled: number;
  enemiesLeaked: number;
  towerCount: number;

  placementType: TowerTypeValue | null;
  selectedTowerId: number | null;
  selectedTowerInfo: SelectedTowerInfo | null;

  waveState: WaveState;
  prepareSeconds: number;
  pendingNextWave: boolean;
  pendingUpgrade: boolean;
  pendingSell: boolean;
  pendingTargetingChange: { id: number; mode: TargetingMode } | null;
  pendingSkill: SkillId | null;
  mana: number;
  maxMana: number;
  timeStopRemaining: number;
  resetKey: number;

  view: View;
  sfxVolume: number;
  bgmVolume: number;
  defaultSpeed: 1 | 2 | 3;
  currentMapId: string;
  currentDifficulty: DifficultyId;
  currentMode: GameMode;
  metaUpgrades: MetaUpgrades;
  gems: number;
  lastResult: LastResult | null;
  recentUnlocks: UnlockedAchievement[];

  setGold: (gold: number) => void;
  addGold: (amount: number) => void;
  setLives: (lives: number) => void;
  damageLives: (amount: number) => void;
  setCurrentWave: (wave: number) => void;
  setPaused: (paused: boolean) => void;
  togglePaused: () => void;
  setGameSpeed: (speed: 1 | 2 | 3) => void;
  setFps: (fps: number) => void;
  setLastClickedCell: (cell: { x: number; y: number } | null) => void;
  toggleShowGrid: () => void;
  setEnemyCount: (count: number) => void;
  incrementKilled: () => void;
  incrementLeaked: () => void;
  setTowerCount: (count: number) => void;
  setPlacementType: (type: TowerTypeValue | null) => void;
  setSelectedTowerId: (id: number | null) => void;

  setWaveState: (state: WaveState) => void;
  setPrepareSeconds: (seconds: number) => void;
  setVictory: (victory: boolean) => void;
  requestNextWave: () => void;
  consumeNextWaveRequest: () => boolean;
  setSelectedTowerInfo: (info: SelectedTowerInfo | null) => void;
  requestUpgrade: () => void;
  consumeUpgradeRequest: () => boolean;
  requestSell: () => void;
  consumeSellRequest: () => boolean;
  requestTargetingChange: (id: number, mode: TargetingMode) => void;
  consumeTargetingChange: () => { id: number; mode: TargetingMode } | null;
  setView: (view: View) => void;
  setSfxVolume: (volume: number) => void;
  setBgmVolume: (volume: number) => void;
  setDefaultSpeed: (speed: 1 | 2 | 3) => void;
  setCurrentMapId: (id: string) => void;
  setDifficulty: (id: DifficultyId) => void;
  setMode: (mode: GameMode) => void;
  setLastResult: (result: LastResult | null) => void;
  setGems: (gems: number) => void;
  refreshGems: () => void;
  setRecentUnlocks: (unlocks: UnlockedAchievement[]) => void;
  purchaseMetaUpgrade: (id: MetaUpgradeId) => boolean;
  addMana: (delta: number) => void;
  setTimeStopRemaining: (sec: number) => void;
  requestSkill: (id: SkillId) => void;
  consumeSkillRequest: () => SkillId | null;
  restart: () => void;
}

interface RoundInitOpts {
  difficulty: DifficultyId;
  meta: MetaUpgrades;
}

function buildInitialState(opts: RoundInitOpts) {
  const diff = DIFFICULTIES[opts.difficulty];
  const effect = getMetaEffect(opts.meta);
  const startGold = diff.startGold + effect.goldBonus;
  const startLives = diff.startLives + effect.livesBonus;

  return {
    gold: startGold,
    lives: startLives,
    maxLives: startLives,
    currentWave: 0,
    maxWaves: TOTAL_WAVES,
    isPaused: false,
    isGameOver: false,
    isVictory: false,
    fps: 0,
    lastClickedCell: null as { x: number; y: number } | null,
    showGrid: true,
    enemyCount: 0,
    enemiesKilled: 0,
    enemiesLeaked: 0,
    towerCount: 0,
    placementType: null as TowerTypeValue | null,
    selectedTowerId: null as number | null,
    selectedTowerInfo: null as SelectedTowerInfo | null,
    waveState: 'preparing' as WaveState,
    prepareSeconds: 0,
    pendingNextWave: false,
    pendingUpgrade: false,
    pendingSell: false,
    pendingTargetingChange: null as { id: number; mode: TargetingMode } | null,
    pendingSkill: null as SkillId | null,
    mana: 0,
    maxMana: MAX_MANA,
    timeStopRemaining: 0,
  };
}

const persistentDefaults = {
  view: 'menu' as View,
  sfxVolume: 0.5,
  bgmVolume: 0.35,
  defaultSpeed: 1 as 1 | 2 | 3,
  currentMapId: 'classic',
  lastResult: null as LastResult | null,
};

const initialMeta = loadMetaUpgrades();
const initialGems = getGems();
const initialDifficulty: DifficultyId = 'normal';
const initialMode: GameMode = 'campaign';

export const useGameStore = create<GameState>((set, get) => ({
  ...buildInitialState({ difficulty: initialDifficulty, meta: initialMeta }),
  ...persistentDefaults,
  gameSpeed: persistentDefaults.defaultSpeed,
  currentDifficulty: initialDifficulty,
  currentMode: initialMode,
  metaUpgrades: initialMeta,
  gems: initialGems,
  recentUnlocks: [] as UnlockedAchievement[],
  resetKey: 0,

  setGold: (gold) => set({ gold }),
  addGold: (amount) => set((s) => ({ gold: s.gold + amount })),
  setLives: (lives) => set({ lives }),
  damageLives: (amount) =>
    set((s) => {
      const next = Math.max(0, s.lives - amount);
      return { lives: next, isGameOver: next === 0 };
    }),
  setCurrentWave: (currentWave) => set({ currentWave }),
  setPaused: (isPaused) => set({ isPaused }),
  togglePaused: () => set((s) => ({ isPaused: !s.isPaused })),
  setGameSpeed: (gameSpeed) => set({ gameSpeed }),
  setFps: (fps) => set({ fps }),
  setLastClickedCell: (lastClickedCell) => set({ lastClickedCell }),
  toggleShowGrid: () => set((s) => ({ showGrid: !s.showGrid })),
  setEnemyCount: (enemyCount) => set({ enemyCount }),
  incrementKilled: () => set((s) => ({ enemiesKilled: s.enemiesKilled + 1 })),
  incrementLeaked: () => set((s) => ({ enemiesLeaked: s.enemiesLeaked + 1 })),
  setTowerCount: (towerCount) => set({ towerCount }),
  setPlacementType: (placementType) =>
    set((s) => ({
      placementType,
      selectedTowerId: placementType !== null ? null : s.selectedTowerId,
    })),
  setSelectedTowerId: (selectedTowerId) =>
    set((s) => ({
      selectedTowerId,
      placementType: selectedTowerId !== null ? null : s.placementType,
      selectedTowerInfo: selectedTowerId === null ? null : s.selectedTowerInfo,
    })),
  setSelectedTowerInfo: (selectedTowerInfo) => set({ selectedTowerInfo }),
  requestUpgrade: () => set({ pendingUpgrade: true }),
  consumeUpgradeRequest: () => {
    const flag = get().pendingUpgrade;
    if (flag) set({ pendingUpgrade: false });
    return flag;
  },
  requestSell: () => set({ pendingSell: true }),
  consumeSellRequest: () => {
    const flag = get().pendingSell;
    if (flag) set({ pendingSell: false });
    return flag;
  },
  requestTargetingChange: (id, mode) => set({ pendingTargetingChange: { id, mode } }),
  consumeTargetingChange: () => {
    const v = get().pendingTargetingChange;
    if (v) set({ pendingTargetingChange: null });
    return v;
  },

  setWaveState: (waveState) => set({ waveState }),
  setPrepareSeconds: (prepareSeconds) => set({ prepareSeconds }),
  setVictory: (isVictory) => set({ isVictory }),
  requestNextWave: () => set({ pendingNextWave: true }),
  consumeNextWaveRequest: () => {
    const flag = get().pendingNextWave;
    if (flag) set({ pendingNextWave: false });
    return flag;
  },
  setView: (view) => set({ view }),
  setSfxVolume: (sfxVolume) => {
    const v = Math.max(0, Math.min(1, sfxVolume));
    sound.setVolume(v);
    set({ sfxVolume: v });
  },
  setBgmVolume: (bgmVolume) => {
    const v = Math.max(0, Math.min(1, bgmVolume));
    bgm.setVolume(v);
    set({ bgmVolume: v });
  },
  setDefaultSpeed: (defaultSpeed) => set({ defaultSpeed, gameSpeed: defaultSpeed }),
  setCurrentMapId: (currentMapId) => set({ currentMapId }),
  setDifficulty: (currentDifficulty) => set({ currentDifficulty }),
  setMode: (currentMode) => set({ currentMode }),
  setLastResult: (lastResult) => set({ lastResult }),
  setGems: (gems) => set({ gems }),
  refreshGems: () => set({ gems: getGems() }),
  setRecentUnlocks: (recentUnlocks) => set({ recentUnlocks }),
  addMana: (delta) =>
    set((s) => ({ mana: Math.max(0, Math.min(s.maxMana, s.mana + delta)) })),
  setTimeStopRemaining: (timeStopRemaining) => set({ timeStopRemaining }),
  requestSkill: (id) => set({ pendingSkill: id }),
  consumeSkillRequest: () => {
    const v = get().pendingSkill;
    if (v) set({ pendingSkill: null });
    return v;
  },
  purchaseMetaUpgrade: (id) => {
    const state = get();
    const cost = nextMetaCost(state.metaUpgrades, id);
    if (cost === null) return false;
    if (state.gems < cost) return false;
    if (!spendGems(cost)) return false;
    const next: MetaUpgrades = { ...state.metaUpgrades, [id]: state.metaUpgrades[id] + 1 };
    saveMetaUpgrades(next);
    set({ metaUpgrades: next, gems: getGems() });
    return true;
  },
  restart: () =>
    set((s) => ({
      ...buildInitialState({ difficulty: s.currentDifficulty, meta: s.metaUpgrades }),
      gameSpeed: s.defaultSpeed,
      lastResult: null,
      recentUnlocks: [],
      resetKey: s.resetKey + 1,
    })),
}));
