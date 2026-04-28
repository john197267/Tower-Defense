import { useEffect, useRef } from 'react';
import { GameLoop } from '../game/GameLoop';
import { GAME_CONFIG } from '../game/config';
import { useGameStore } from '../store/gameStore';
import type { EnemyTypeValue } from '../game/entities/enemyTypes';
import { bgm } from '../game/Bgm';

const DEBUG_KEY_TO_ENEMY: Record<string, EnemyTypeValue> = {
  q: 'normal',
  w: 'fast',
  e: 'armored',
  r: 'boss',
};

export function GameCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const resetKey = useGameStore((s) => s.resetKey);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const game = new GameLoop(canvas);
    game.start();
    bgm.setVolume(useGameStore.getState().bgmVolume);
    void bgm.start();

    const handleKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;

      const key = e.key.toLowerCase();

      if (key === 'g') {
        useGameStore.getState().toggleShowGrid();
      } else if (key === 'escape') {
        const s = useGameStore.getState();
        if (s.placementType) s.setPlacementType(null);
        else if (s.selectedTowerId !== null) s.setSelectedTowerId(null);
      } else if (key === ' ') {
        e.preventDefault();
        useGameStore.getState().togglePaused();
      } else if (key === '1') {
        useGameStore.getState().setGameSpeed(1);
      } else if (key === '2') {
        useGameStore.getState().setGameSpeed(2);
      } else if (key === '3') {
        useGameStore.getState().setGameSpeed(3);
      } else if (key === 'n') {
        useGameStore.getState().requestNextWave();
      } else if (key === 'z') {
        useGameStore.getState().requestSkill('timeStop');
      } else if (key === 'x') {
        useGameStore.getState().requestSkill('airstrike');
      } else if (key === 'c') {
        useGameStore.getState().requestSkill('lifeBoost');
      } else if (DEBUG_KEY_TO_ENEMY[key]) {
        game.spawnEnemy(DEBUG_KEY_TO_ENEMY[key]);
      }
    };
    window.addEventListener('keydown', handleKey);

    return () => {
      game.stop();
      bgm.stop();
      window.removeEventListener('keydown', handleKey);
    };
  }, [resetKey]);

  return (
    <canvas
      ref={canvasRef}
      width={GAME_CONFIG.canvasWidth}
      height={GAME_CONFIG.canvasHeight}
    />
  );
}
