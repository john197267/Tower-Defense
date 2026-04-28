import { useGameStore } from '../store/gameStore';

export function DebugInfo() {
  const enemyCount = useGameStore((s) => s.enemyCount);
  const enemiesKilled = useGameStore((s) => s.enemiesKilled);
  const enemiesLeaked = useGameStore((s) => s.enemiesLeaked);
  const towerCount = useGameStore((s) => s.towerCount);
  const isPaused = useGameStore((s) => s.isPaused);

  return (
    <>
      <div className="hud-chip">Towers: {towerCount}</div>
      <div className="hud-chip">
        Enemies: {enemyCount} (killed {enemiesKilled} / leaked {enemiesLeaked})
      </div>
      {isPaused && <div className="hud-chip" style={{ color: '#ffcc66' }}>‖ PAUSED</div>}
      <div className="hud-chip" style={{ color: '#666', fontSize: 11 }}>
        debug: Q/W/E/R = spawn enemies
      </div>
    </>
  );
}
