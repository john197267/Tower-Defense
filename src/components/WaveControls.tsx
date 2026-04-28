import { useGameStore } from '../store/gameStore';

export function WaveControls() {
  const currentWave = useGameStore((s) => s.currentWave);
  const maxWaves = useGameStore((s) => s.maxWaves);
  const mode = useGameStore((s) => s.currentMode);
  const waveState = useGameStore((s) => s.waveState);
  const prepareSeconds = useGameStore((s) => s.prepareSeconds);
  const requestNextWave = useGameStore((s) => s.requestNextWave);

  const isPreparing = waveState === 'preparing';
  const isCompleted = waveState === 'completed';
  const maxLabel = mode === 'endless' ? '∞' : maxWaves;

  let label: string;
  if (isCompleted) label = '완료';
  else if (isPreparing) label = currentWave === 0 ? '시작 대기' : '다음 웨이브';
  else label = '진행 중';

  return (
    <div className="control-card">
      <div className="control-title">웨이브</div>
      <div className="wave-counter">
        <span className="wave-current">{currentWave}</span>
        <span className="wave-divider"> / </span>
        <span className="wave-max">{maxLabel}</span>
      </div>
      <div className="wave-status">{label}</div>
      {isPreparing && (
        <div className="wave-timer">{prepareSeconds}s</div>
      )}
      <button
        className="wave-start-btn"
        onClick={() => requestNextWave()}
        disabled={!isPreparing}
      >
        다음 웨이브 시작 (N)
      </button>
    </div>
  );
}
