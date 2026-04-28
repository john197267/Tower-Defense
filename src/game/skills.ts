export type SkillId = 'timeStop' | 'airstrike' | 'lifeBoost';

export interface SkillDef {
  id: SkillId;
  label: string;
  description: string;
  manaCost: number;
  hotkey: string;
  icon: string;
  color: string;
}

export const SKILLS: SkillDef[] = [
  {
    id: 'timeStop',
    label: '시간 정지',
    description: '적 5초 정지 (타워는 사격 가능)',
    manaCost: 50,
    hotkey: 'Z',
    icon: '⏱',
    color: '#80c0ff',
  },
  {
    id: 'airstrike',
    label: '폭격',
    description: '중앙 반경 200, 250 데미지 (방어력 무시)',
    manaCost: 80,
    hotkey: 'X',
    icon: '💥',
    color: '#ff8040',
  },
  {
    id: 'lifeBoost',
    label: '응급 회복',
    description: '라이프 +3',
    manaCost: 100,
    hotkey: 'C',
    icon: '❤',
    color: '#ff6a6a',
  },
];

export function getSkillDef(id: SkillId): SkillDef {
  return SKILLS.find((s) => s.id === id)!;
}

export const MAX_MANA = 100;
export const MANA_PER_KILL = 1;
export const MANA_PENALTY_PER_LEAK = 2;
export const TIME_STOP_DURATION = 5;
export const AIRSTRIKE_RADIUS = 200;
export const AIRSTRIKE_DAMAGE = 250;
export const LIFEBOOST_AMOUNT = 3;
