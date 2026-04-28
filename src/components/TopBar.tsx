import { useGameStore } from '../store/gameStore';

export function TopBar() {
  const gold = useGameStore((s) => s.gold);
  const lives = useGameStore((s) => s.lives);
  const currentWave = useGameStore((s) => s.currentWave);
  const maxWaves = useGameStore((s) => s.maxWaves);
  const mode = useGameStore((s) => s.currentMode);
  const setView = useGameStore((s) => s.setView);

  const maxLabel = mode === 'endless' ? '∞' : maxWaves;

  return (
    <div className="topbar">
      <div className="topbar-stat gold">
        <span className="topbar-label">골드</span>
        <span className="topbar-value">{gold}</span>
      </div>
      <div className="topbar-stat lives">
        <span className="topbar-label">체력</span>
        <span className="topbar-value">{lives}</span>
      </div>
      <div className="topbar-stat wave">
        <span className="topbar-label">웨이브</span>
        <span className="topbar-value">
          {currentWave} <span className="topbar-divider">/</span> {maxLabel}
        </span>
      </div>
      <button className="topbar-menu-btn" onClick={() => setView('menu')} title="메인 메뉴">
        메뉴
      </button>
    </div>
  );
}
