import { useGameStore } from '../store/gameStore';
import { getMapDefinition } from '../game/map';

export function GameOverlay() {
  const isGameOver = useGameStore((s) => s.isGameOver);
  const isVictory = useGameStore((s) => s.isVictory);
  const currentWave = useGameStore((s) => s.currentWave);
  const maxWaves = useGameStore((s) => s.maxWaves);
  const enemiesKilled = useGameStore((s) => s.enemiesKilled);
  const enemiesLeaked = useGameStore((s) => s.enemiesLeaked);
  const towerCount = useGameStore((s) => s.towerCount);
  const currentMapId = useGameStore((s) => s.currentMapId);
  const currentMode = useGameStore((s) => s.currentMode);
  const lastResult = useGameStore((s) => s.lastResult);
  const recentUnlocks = useGameStore((s) => s.recentUnlocks);
  const restart = useGameStore((s) => s.restart);
  const setView = useGameStore((s) => s.setView);

  if (!isGameOver && !isVictory) return null;

  const isEndless = currentMode === 'endless';
  const title = isVictory ? '승리!' : '패배';
  const subtitle = isEndless
    ? `${currentWave}웨이브에서 종료되었습니다.`
    : isVictory
      ? `${maxWaves}개의 웨이브를 모두 막아냈습니다.`
      : `웨이브 ${currentWave}에서 본진이 함락되었습니다.`;
  const mapLabel = getMapDefinition(currentMapId).label;

  return (
    <div className="game-overlay">
      <div className={`overlay-card ${isVictory ? 'victory' : 'defeat'}`}>
        <h2>{title}</h2>
        <p>{subtitle}</p>

        {lastResult && !isEndless && lastResult.stars > 0 && (
          <div className="overlay-stars">
            {[1, 2, 3].map((i) => (
              <span
                key={i}
                className={`overlay-star ${i <= lastResult.stars ? 'filled' : ''}`}
              >
                ★
              </span>
            ))}
            {lastResult.wasNewStars && <span className="record-tag">NEW!</span>}
          </div>
        )}

        {lastResult && isEndless && (
          <div className="overlay-score">
            <div className="overlay-score-row">
              <span>도달 웨이브</span>
              <strong>{lastResult.wavesReached}</strong>
              {lastResult.wasNewBestWave && <span className="record-tag">NEW!</span>}
            </div>
            <div className="overlay-score-sub">
              {mapLabel} 최고 웨이브: {lastResult.bestWave}
            </div>
            <div className="overlay-score-row" style={{ marginTop: 8 }}>
              <span>점수</span>
              <strong>{lastResult.score.toLocaleString()}</strong>
            </div>
            {lastResult.gemsEarned > 0 && (
              <div className="overlay-gem">
                <span className="gem-icon">💎</span>
                <span>+{lastResult.gemsEarned}</span>
              </div>
            )}
          </div>
        )}

        {lastResult && !isEndless && (
          <div className="overlay-score">
            <div className="overlay-score-row">
              <span>점수</span>
              <strong>{lastResult.score.toLocaleString()}</strong>
              {lastResult.wasRecord && <span className="record-tag">NEW!</span>}
            </div>
            <div className="overlay-score-sub">
              {mapLabel} 최고 점수: {lastResult.best.toLocaleString()}
            </div>
            {lastResult.gemsEarned > 0 && (
              <div className="overlay-gem">
                <span className="gem-icon">💎</span>
                <span>+{lastResult.gemsEarned}</span>
              </div>
            )}
          </div>
        )}

        <ul className="overlay-stats">
          <li>도달 웨이브: {currentWave}{isEndless ? '' : ` / ${maxWaves}`}</li>
          <li>처치한 적: {enemiesKilled}</li>
          <li>누수된 적: {enemiesLeaked}</li>
          <li>건설한 타워: {towerCount}</li>
        </ul>

        {recentUnlocks.length > 0 && (
          <div className="overlay-unlocks">
            <div className="overlay-unlocks-title">새 도전 과제 해제!</div>
            {recentUnlocks.map((u) => (
              <div key={u.id} className="overlay-unlock-row">
                <span className="overlay-unlock-icon">{u.icon}</span>
                <span className="overlay-unlock-label">{u.label}</span>
                <span className="overlay-unlock-reward">+{u.gemReward} 💎</span>
              </div>
            ))}
          </div>
        )}
        <div className="overlay-actions">
          <button className="overlay-btn" onClick={restart}>
            다시 시작
          </button>
          <button
            className="overlay-btn secondary"
            onClick={() => {
              restart();
              setView('mapSelect');
            }}
          >
            맵 선택
          </button>
          <button
            className="overlay-btn secondary"
            onClick={() => {
              restart();
              setView('menu');
            }}
          >
            메인 메뉴
          </button>
        </div>
      </div>
    </div>
  );
}
