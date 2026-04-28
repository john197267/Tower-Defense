import { useGameStore } from '../store/gameStore';
import { ACHIEVEMENTS } from '../game/achievements';
import { loadAchievements, loadCounters } from '../utils/achievementStorage';

export function Achievements() {
  const setView = useGameStore((s) => s.setView);
  const map = loadAchievements();
  const counters = loadCounters();
  const total = ACHIEVEMENTS.length;
  const unlockedCount = ACHIEVEMENTS.filter((a) => map[a.id]?.unlocked).length;

  return (
    <div className="screen">
      <div className="menu-card wide">
        <h2 className="menu-title">도전 과제</h2>

        <div className="ach-summary">
          <span>해제: <strong>{unlockedCount}</strong> / {total}</span>
          <span className="ach-summary-divider">·</span>
          <span>무손실 웨이브 통산: <strong>{counters.perfectWavesLifetime}</strong></span>
        </div>

        <div className="ach-list">
          {ACHIEVEMENTS.map((a) => {
            const isUnlocked = map[a.id]?.unlocked === true;
            return (
              <div key={a.id} className={`ach-row ${isUnlocked ? 'unlocked' : 'locked'}`}>
                <div className="ach-icon">{a.icon}</div>
                <div className="ach-info">
                  <div className="ach-label">{a.label}</div>
                  <div className="ach-desc">{a.description}</div>
                </div>
                <div className="ach-reward">
                  <span className="gem-icon">💎</span>
                  <span>{a.gemReward}</span>
                </div>
                <div className={`ach-status ${isUnlocked ? 'unlocked' : ''}`}>
                  {isUnlocked ? '해제됨' : '잠김'}
                </div>
              </div>
            );
          })}
        </div>

        <div className="menu-actions">
          <button className="menu-btn" onClick={() => setView('menu')}>
            메인 메뉴
          </button>
        </div>
      </div>
    </div>
  );
}
