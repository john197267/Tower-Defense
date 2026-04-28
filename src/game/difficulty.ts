export type DifficultyId = 'easy' | 'normal' | 'hard';

export interface DifficultySpec {
  id: DifficultyId;
  label: string;
  description: string;
  hpMul: number;
  startGold: number;
  startLives: number;
  scoreMul: number;
  color: string;
}

export const DIFFICULTIES: Record<DifficultyId, DifficultySpec> = {
  easy: {
    id: 'easy',
    label: 'Easy',
    description: '적 체력 75%, 시작 자원 풍부',
    hpMul: 0.75,
    startGold: 250,
    startLives: 25,
    scoreMul: 0.7,
    color: '#4dd97a',
  },
  normal: {
    id: 'normal',
    label: 'Normal',
    description: '균형 잡힌 기본 난이도',
    hpMul: 1.0,
    startGold: 200,
    startLives: 20,
    scoreMul: 1.0,
    color: '#80c0ff',
  },
  hard: {
    id: 'hard',
    label: 'Hard',
    description: '적 체력 150%, 자원 부족, 점수 1.5배',
    hpMul: 1.5,
    startGold: 150,
    startLives: 15,
    scoreMul: 1.5,
    color: '#ff6a6a',
  },
};

export const DIFFICULTY_ORDER: DifficultyId[] = ['easy', 'normal', 'hard'];
