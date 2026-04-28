import { useGameStore } from '../store/gameStore';

const SPEEDS: (1 | 2 | 3)[] = [1, 2, 3];

export function SpeedControls() {
  const isPaused = useGameStore((s) => s.isPaused);
  const togglePaused = useGameStore((s) => s.togglePaused);
  const gameSpeed = useGameStore((s) => s.gameSpeed);
  const setGameSpeed = useGameStore((s) => s.setGameSpeed);

  return (
    <div className="control-card">
      <div className="control-title">속도</div>
      <div className="speed-row">
        <button
          className={`speed-btn ${isPaused ? 'active' : ''}`}
          onClick={togglePaused}
          title="일시정지 (Space)"
        >
          {isPaused ? '▶' : '❚❚'}
        </button>
        {SPEEDS.map((s) => (
          <button
            key={s}
            className={`speed-btn ${gameSpeed === s && !isPaused ? 'active' : ''}`}
            onClick={() => {
              setGameSpeed(s);
              if (isPaused) togglePaused();
            }}
          >
            {s}x
          </button>
        ))}
      </div>
    </div>
  );
}
