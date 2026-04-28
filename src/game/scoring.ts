export interface ScoreInputs {
  currentWave: number;
  maxWaves: number;
  lives: number;
  enemiesKilled: number;
  enemiesLeaked: number;
  isVictory: boolean;
}

export function calculateScore(s: ScoreInputs, scoreMul = 1): number {
  let score = 0;
  score += s.currentWave * 200;
  score += s.lives * 50;
  score += s.enemiesKilled * 5;
  score -= s.enemiesLeaked * 30;
  if (s.isVictory) score += 5000;
  return Math.max(0, Math.round(score * scoreMul));
}
