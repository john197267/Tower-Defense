export const EnemyType = {
  NORMAL: 'normal',
  FAST: 'fast',
  ARMORED: 'armored',
  BOSS: 'boss',
} as const;

export type EnemyTypeValue = (typeof EnemyType)[keyof typeof EnemyType];

export interface EnemySpec {
  type: EnemyTypeValue;
  label: string;
  hp: number;
  speed: number;
  armor: number;
  reward: number;
  livesCost: number;
  color: string;
  radius: number;
}

export const ENEMY_SPECS: Record<EnemyTypeValue, EnemySpec> = {
  normal: {
    type: 'normal',
    label: '일반 병사',
    hp: 100,
    speed: 60,
    armor: 0,
    reward: 10,
    livesCost: 1,
    color: '#d0d0d0',
    radius: 12,
  },
  fast: {
    type: 'fast',
    label: '빠른 병사',
    hp: 50,
    speed: 120,
    armor: 0,
    reward: 8,
    livesCost: 1,
    color: '#80c0ff',
    radius: 10,
  },
  armored: {
    type: 'armored',
    label: '중장갑 병사',
    hp: 250,
    speed: 30,
    armor: 5,
    reward: 15,
    livesCost: 1,
    color: '#a0a0a0',
    radius: 14,
  },
  boss: {
    type: 'boss',
    label: '보스',
    hp: 1000,
    speed: 42,
    armor: 2,
    reward: 100,
    livesCost: 5,
    color: '#ff5050',
    radius: 20,
  },
};
