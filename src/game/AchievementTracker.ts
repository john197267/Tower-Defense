import {
  ACHIEVEMENTS,
  type AchievementId,
  getAchievementDef,
} from './achievements';
import {
  addPerfectWaves,
  isUnlocked,
  unlockAchievement,
} from '../utils/achievementStorage';
import { addGems } from '../utils/gems';

export interface UnlockedAchievement {
  id: AchievementId;
  label: string;
  icon: string;
  gemReward: number;
}

export interface RunSummary {
  isVictory: boolean;
  isGameOver: boolean;
  difficulty: string;
  mode: 'campaign' | 'endless';
  wavesReached: number;
  livesLost: number;
  towersBuilt: number;
  bossSnipeAchieved: boolean;
  perfectWavesThisRun: number;
}

export class AchievementTracker {
  livesLost = 0;
  towersBuilt = 0;
  bossSnipeAchieved = false;
  perfectWavesThisRun = 0;

  private livesLostAtWaveStart = 0;

  reset() {
    this.livesLost = 0;
    this.towersBuilt = 0;
    this.bossSnipeAchieved = false;
    this.perfectWavesThisRun = 0;
    this.livesLostAtWaveStart = 0;
  }

  onTowerPlaced() {
    this.towersBuilt++;
  }

  onLivesLost(amount: number) {
    this.livesLost += amount;
  }

  onWaveStart() {
    this.livesLostAtWaveStart = this.livesLost;
  }

  onWaveCleared() {
    if (this.livesLost === this.livesLostAtWaveStart) {
      this.perfectWavesThisRun++;
    }
  }

  onBossKilled(elapsedSinceSpawn: number) {
    if (elapsedSinceSpawn <= 3) this.bossSnipeAchieved = true;
  }

  evaluate(summary: RunSummary): UnlockedAchievement[] {
    const lifetimePerfect = addPerfectWaves(summary.perfectWavesThisRun);
    const newlyUnlocked: UnlockedAchievement[] = [];

    const tryUnlock = (id: AchievementId) => {
      if (isUnlocked(id)) return;
      if (!unlockAchievement(id)) return;
      const def = getAchievementDef(id);
      addGems(def.gemReward);
      newlyUnlocked.push({
        id,
        label: def.label,
        icon: def.icon,
        gemReward: def.gemReward,
      });
    };

    if (summary.mode === 'campaign' && summary.isVictory) {
      tryUnlock('firstClear');
      if (summary.difficulty === 'hard') tryUnlock('hardClear');
      if (summary.livesLost === 0) tryUnlock('noLeak');
      if (summary.towersBuilt <= 5) tryUnlock('minimalist');
    }

    if (summary.bossSnipeAchieved) tryUnlock('bossSnipe');
    if (lifetimePerfect >= 10) tryUnlock('perfectWaves10');
    if (summary.mode === 'endless' && summary.wavesReached >= 30) {
      tryUnlock('endless30');
    }

    return newlyUnlocked;
  }
}

export { ACHIEVEMENTS };
