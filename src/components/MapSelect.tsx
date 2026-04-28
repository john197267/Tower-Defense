import { useGameStore } from '../store/gameStore';
import { sound } from '../game/Sound';
import { MAPS, type MapDefinition } from '../game/map';
import { GAME_CONFIG } from '../game/config';
import { getAllBestScores } from '../utils/highScores';
import { DIFFICULTIES, DIFFICULTY_ORDER } from '../game/difficulty';
import { getStars, getBestWave } from '../utils/stars';
import type { GameMode } from '../store/gameStore';

const PREVIEW_W = 160;
const PREVIEW_H = 110;

function MapPreview({ def }: { def: MapDefinition }) {
  const sx = PREVIEW_W / GAME_CONFIG.gridCols;
  const sy = PREVIEW_H / GAME_CONFIG.gridRows;
  const points = def.waypoints
    .map((w) => `${w.x * sx + sx / 2},${w.y * sy + sy / 2}`)
    .join(' ');

  return (
    <svg width={PREVIEW_W} height={PREVIEW_H} className="map-preview-svg">
      <rect width={PREVIEW_W} height={PREVIEW_H} fill="#0d1a0d" />
      {def.blocked?.map((b, i) => (
        <rect
          key={i}
          x={b.x * sx}
          y={b.y * sy}
          width={sx}
          height={sy}
          fill="#3a3a3a"
        />
      ))}
      <polyline
        points={points}
        stroke="#ffd060"
        fill="none"
        strokeWidth={2.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle
        cx={def.waypoints[0].x * sx + sx / 2}
        cy={def.waypoints[0].y * sy + sy / 2}
        r={4}
        fill="#4dd97a"
      />
      <circle
        cx={def.waypoints[def.waypoints.length - 1].x * sx + sx / 2}
        cy={def.waypoints[def.waypoints.length - 1].y * sy + sy / 2}
        r={4}
        fill="#d94d4d"
      />
    </svg>
  );
}

function StarRow({ stars }: { stars: number }) {
  return (
    <div className="map-stars">
      {[1, 2, 3].map((i) => (
        <span key={i} className={`map-star ${i <= stars ? 'filled' : ''}`}>
          ★
        </span>
      ))}
    </div>
  );
}

export function MapSelect() {
  const setView = useGameStore((s) => s.setView);
  const setCurrentMapId = useGameStore((s) => s.setCurrentMapId);
  const restart = useGameStore((s) => s.restart);
  const currentDifficulty = useGameStore((s) => s.currentDifficulty);
  const setDifficulty = useGameStore((s) => s.setDifficulty);
  const currentMode = useGameStore((s) => s.currentMode);
  const setMode = useGameStore((s) => s.setMode);
  const bestScores = getAllBestScores();

  const onSelect = async (id: string) => {
    await sound.resume();
    setCurrentMapId(id);
    restart();
    setView('game');
  };

  const diff = DIFFICULTIES[currentDifficulty];
  const isEndless = currentMode === 'endless';

  return (
    <div className="screen">
      <div className="menu-card wide">
        <h2 className="menu-title">맵 선택</h2>

        <div className="mode-row">
          <span className="difficulty-label">모드</span>
          <div className="difficulty-buttons">
            {(['campaign', 'endless'] as GameMode[]).map((m) => (
              <button
                key={m}
                className={`difficulty-btn ${m === currentMode ? 'active' : ''}`}
                style={{ '--diff-color': '#80c0ff' } as React.CSSProperties}
                onClick={() => setMode(m)}
              >
                {m === 'campaign' ? '캠페인 (20웨이브)' : 'Endless (∞)'}
              </button>
            ))}
          </div>
        </div>

        <div className="difficulty-row">
          <span className="difficulty-label">난이도</span>
          <div className="difficulty-buttons">
            {DIFFICULTY_ORDER.map((id) => {
              const d = DIFFICULTIES[id];
              return (
                <button
                  key={id}
                  className={`difficulty-btn ${id === currentDifficulty ? 'active' : ''}`}
                  style={{ '--diff-color': d.color } as React.CSSProperties}
                  onClick={() => setDifficulty(id)}
                >
                  {d.label}
                </button>
              );
            })}
          </div>
          <span className="difficulty-desc">{diff.description}</span>
        </div>

        <div className="map-grid">
          {MAPS.map((def) => {
            const best = bestScores[def.id] ?? 0;
            const stars = isEndless ? 0 : getStars(def.id, currentDifficulty);
            const bestWave = isEndless ? getBestWave(def.id, currentDifficulty) : 0;
            return (
              <button
                key={def.id}
                className="map-card"
                onClick={() => onSelect(def.id)}
              >
                <MapPreview def={def} />
                <div className="map-info">
                  <div className="map-label">{def.label}</div>
                  <div className="map-desc">{def.description}</div>
                  {isEndless ? (
                    <div className="map-best">
                      최고 웨이브: <strong>{bestWave > 0 ? bestWave : '-'}</strong>
                    </div>
                  ) : (
                    <>
                      <StarRow stars={stars} />
                      <div className="map-best">
                        최고 점수: <strong>{best > 0 ? best.toLocaleString() : '-'}</strong>
                      </div>
                    </>
                  )}
                </div>
              </button>
            );
          })}
        </div>
        <div className="menu-actions">
          <button className="menu-btn" onClick={() => setView('menu')}>
            뒤로
          </button>
        </div>
      </div>
    </div>
  );
}
