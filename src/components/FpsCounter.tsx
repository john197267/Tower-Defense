import { useGameStore } from '../store/gameStore';

export function FpsCounter() {
  const fps = useGameStore((s) => s.fps);
  return <div className="hud-chip">FPS: {fps}</div>;
}
