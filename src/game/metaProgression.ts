export type MetaUpgradeId = 'startGold' | 'startLives' | 'towerDiscount';

export interface MetaUpgradeLevel {
  cost: number;
  /** Cumulative deltas applied at this level (added to previous levels). */
  goldBonus?: number;
  livesBonus?: number;
  discountPct?: number;
}

export interface MetaUpgradeSpec {
  id: MetaUpgradeId;
  label: string;
  description: string;
  effectLabel: (level: number) => string;
  levels: MetaUpgradeLevel[];
}

export interface MetaUpgrades {
  startGold: number;
  startLives: number;
  towerDiscount: number;
}

export const DEFAULT_META: MetaUpgrades = {
  startGold: 0,
  startLives: 0,
  towerDiscount: 0,
};

export const META_UPGRADES: MetaUpgradeSpec[] = [
  {
    id: 'startGold',
    label: '시작 골드',
    description: '게임 시작 시 추가 골드',
    effectLabel: (lv) => (lv === 0 ? '+0' : `+${[20, 40, 60][lv - 1]}`),
    levels: [
      { cost: 100, goldBonus: 20 },
      { cost: 250, goldBonus: 20 },
      { cost: 500, goldBonus: 20 },
    ],
  },
  {
    id: 'startLives',
    label: '시작 라이프',
    description: '게임 시작 시 추가 라이프',
    effectLabel: (lv) => (lv === 0 ? '+0' : `+${lv}`),
    levels: [
      { cost: 80, livesBonus: 1 },
      { cost: 200, livesBonus: 1 },
      { cost: 400, livesBonus: 1 },
      { cost: 700, livesBonus: 1 },
      { cost: 1100, livesBonus: 1 },
    ],
  },
  {
    id: 'towerDiscount',
    label: '타워 할인',
    description: '타워 배치/업그레이드 비용 감소',
    effectLabel: (lv) => (lv === 0 ? '0%' : `-${[5, 10, 15][lv - 1]}%`),
    levels: [
      { cost: 150, discountPct: 5 },
      { cost: 350, discountPct: 5 },
      { cost: 700, discountPct: 5 },
    ],
  },
];

export function getMetaSpec(id: MetaUpgradeId): MetaUpgradeSpec {
  return META_UPGRADES.find((s) => s.id === id)!;
}

export interface MetaEffect {
  goldBonus: number;
  livesBonus: number;
  discountPct: number;
}

export function getMetaEffect(meta: MetaUpgrades): MetaEffect {
  const sumLevels = (id: MetaUpgradeId, level: number, key: keyof MetaUpgradeLevel) => {
    const spec = getMetaSpec(id);
    return spec.levels
      .slice(0, level)
      .reduce((sum, lvl) => sum + ((lvl[key] as number | undefined) ?? 0), 0);
  };

  return {
    goldBonus: sumLevels('startGold', meta.startGold, 'goldBonus'),
    livesBonus: sumLevels('startLives', meta.startLives, 'livesBonus'),
    discountPct: sumLevels('towerDiscount', meta.towerDiscount, 'discountPct'),
  };
}

export function nextMetaCost(meta: MetaUpgrades, id: MetaUpgradeId): number | null {
  const spec = getMetaSpec(id);
  const current = meta[id];
  if (current >= spec.levels.length) return null;
  return spec.levels[current].cost;
}
