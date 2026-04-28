export const TowerType = {
  ARCHER: 'archer',
  CANNON: 'cannon',
  MAGIC: 'magic',
  FROST: 'frost',
  SNIPER: 'sniper',
  BUFF: 'buff',
} as const;

export type TowerTypeValue = (typeof TowerType)[keyof typeof TowerType];

export type TowerSpecial = 'none' | 'splash' | 'pierceArmor' | 'slow' | 'buff';
export type BuffKind = 'attackPower' | 'attackSpeed' | 'range';

export interface TowerSpec {
  type: TowerTypeValue;
  label: string;
  description: string;
  cost: number;
  damage: number;
  range: number;
  attackSpeed: number;
  projectileSpeed: number;
  color: string;
  size: number;
  special: TowerSpecial;

  splashRadius?: number;
  splashFalloff?: number;

  slowAmount?: number;
  slowDuration?: number;

  /** Buff kinds active at level 1. Level 3 doubles up by adding `buffSecondaryKind`. */
  buffPrimaryKind?: BuffKind;
  buffSecondaryKind?: BuffKind;
  buffPower?: number;
  buffSpeed?: number;
  buffRange?: number;
}

export const TOWER_SPECS: Record<TowerTypeValue, TowerSpec> = {
  archer: {
    type: 'archer',
    label: '궁수',
    description: '단일 타겟, 균형형',
    cost: 50,
    damage: 10,
    range: 120,
    attackSpeed: 1.0,
    projectileSpeed: 350,
    color: '#80c0ff',
    size: 14,
    special: 'none',
  },
  cannon: {
    type: 'cannon',
    label: '대포',
    description: '광역 데미지 (반경 50)',
    cost: 100,
    damage: 25,
    range: 100,
    attackSpeed: 0.5,
    projectileSpeed: 280,
    color: '#806040',
    size: 16,
    special: 'splash',
    splashRadius: 50,
    splashFalloff: 0.7,
  },
  magic: {
    type: 'magic',
    label: '마법',
    description: '방어력 무시',
    cost: 120,
    damage: 15,
    range: 110,
    attackSpeed: 0.8,
    projectileSpeed: 320,
    color: '#c080ff',
    size: 14,
    special: 'pierceArmor',
  },
  frost: {
    type: 'frost',
    label: '빙결',
    description: '슬로우 -40% / 1.5초',
    cost: 80,
    damage: 5,
    range: 90,
    attackSpeed: 1.0,
    projectileSpeed: 280,
    color: '#80ffe0',
    size: 14,
    special: 'slow',
    slowAmount: 0.4,
    slowDuration: 1.5,
  },
  sniper: {
    type: 'sniper',
    label: '저격',
    description: '긴 사거리, 단발 고데미지',
    cost: 150,
    damage: 50,
    range: 250,
    attackSpeed: 0.4,
    projectileSpeed: 600,
    color: '#ffd060',
    size: 14,
    special: 'none',
  },
  buff: {
    type: 'buff',
    label: '버프',
    description: '주변 아군 강화 (공격력 +)',
    cost: 130,
    damage: 0,
    range: 80,
    attackSpeed: 0,
    projectileSpeed: 0,
    color: '#ffeb88',
    size: 14,
    special: 'buff',
    buffPrimaryKind: 'attackPower',
    buffSecondaryKind: 'attackSpeed',
    buffPower: 0.15,
    buffSpeed: 0.20,
    buffRange: 0.10,
  },
};

export const TOWER_ORDER: TowerTypeValue[] = [
  'archer',
  'cannon',
  'magic',
  'frost',
  'sniper',
  'buff',
];
