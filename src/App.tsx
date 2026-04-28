import { useGameStore } from './store/gameStore';
import { GameCanvas } from './components/GameCanvas';
import { FpsCounter } from './components/FpsCounter';
import { DebugInfo } from './components/DebugInfo';
import { BuildPanel } from './components/BuildPanel';
import { WaveControls } from './components/WaveControls';
import { SpeedControls } from './components/SpeedControls';
import { TowerInfoPanel } from './components/TowerInfoPanel';
import { SkillPanel } from './components/SkillPanel';
import { GameOverlay } from './components/GameOverlay';
import { MainMenu } from './components/MainMenu';
import { MapSelect } from './components/MapSelect';
import { MetaShop } from './components/MetaShop';
import { Achievements } from './components/Achievements';
import { Settings } from './components/Settings';
import { TopBar } from './components/TopBar';
import { GAME_CONFIG } from './game/config';

export default function App() {
  const view = useGameStore((s) => s.view);

  if (view === 'menu') return <MainMenu />;
  if (view === 'mapSelect') return <MapSelect />;
  if (view === 'metaShop') return <MetaShop />;
  if (view === 'achievements') return <Achievements />;
  if (view === 'settings') return <Settings />;

  return (
    <div className="app">
      <TopBar />
      <div className="game-stage">
        <div
          className="game-container"
          style={{ width: GAME_CONFIG.canvasWidth, height: GAME_CONFIG.canvasHeight }}
        >
          <GameCanvas />
          <div className="hud">
            <FpsCounter />
            <DebugInfo />
          </div>
          <GameOverlay />
        </div>
        <div className="side-panel">
          <WaveControls />
          <SpeedControls />
          <SkillPanel />
          <TowerInfoPanel />
        </div>
      </div>
      <BuildPanel />
    </div>
  );
}
