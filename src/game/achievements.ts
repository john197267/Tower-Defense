export type AchievementId =
  | 'firstClear'
  | 'hardClear'
  | 'noLeak'
  | 'minimalist'
  | 'perfectWaves10'
  | 'bossSnipe'
  | 'endless30';

export interface AchievementDef {
  id: AchievementId;
  label: string;
  description: string;
  gemReward: number;
  icon: string;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'firstClear',
    label: '첫 클리어',
    description: '캠페인 모드 어떤 난이도든 클리어',
    gemReward: 50,
    icon: '🏆',
  },
  {
    id: 'hardClear',
    label: '하드 정복자',
    description: 'Hard 난이도 캠페인 클리어',
    gemReward: 150,
    icon: '🔥',
  },
  {
    id: 'noLeak',
    label: '완벽한 방어',
    description: '라이프 손실 없이 캠페인 클리어',
    gemReward: 200,
    icon: '🛡️',
  },
  {
    id: 'minimalist',
    label: '미니멀리스트',
    description: '타워 5개 이하로 캠페인 클리어',
    gemReward: 150,
    icon: '✨',
  },
  {
    id: 'perfectWaves10',
    label: '무결점',
    description: '무손실 웨이브 10회 누적 (통산)',
    gemReward: 100,
    icon: '💎',
  },
  {
    id: 'bossSnipe',
    label: '보스 저격',
    description: '보스 등장 후 3초 안에 처치',
    gemReward: 100,
    icon: '🎯',
  },
  {
    id: 'endless30',
    label: 'Endless 정복',
    description: 'Endless 모드에서 30웨이브 도달',
    gemReward: 250,
    icon: '♾️',
  },
];

export function getAchievementDef(id: AchievementId): AchievementDef {
  return ACHIEVEMENTS.find((a) => a.id === id)!;
}
