import { useGameStore } from '../store/gameStore';
import { sound } from '../game/Sound';
import { bgm } from '../game/Bgm';

export function Settings() {
  const setView = useGameStore((s) => s.setView);
  const sfxVolume = useGameStore((s) => s.sfxVolume);
  const setSfxVolume = useGameStore((s) => s.setSfxVolume);
  const bgmVolume = useGameStore((s) => s.bgmVolume);
  const setBgmVolume = useGameStore((s) => s.setBgmVolume);
  const defaultSpeed = useGameStore((s) => s.defaultSpeed);
  const setDefaultSpeed = useGameStore((s) => s.setDefaultSpeed);
  const showGrid = useGameStore((s) => s.showGrid);
  const toggleShowGrid = useGameStore((s) => s.toggleShowGrid);

  const onSfxSliderChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    await sound.resume();
    const v = Number(e.target.value) / 100;
    setSfxVolume(v);
    sound.play('place');
  };

  const onBgmSliderChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = Number(e.target.value) / 100;
    setBgmVolume(v);
    if (v > 0 && !bgm.isPlaying()) await bgm.start();
  };

  return (
    <div className="screen settings-screen">
      <div className="menu-card">
        <h2 className="menu-title">설정</h2>

        <div className="setting-row">
          <label>효과음 볼륨</label>
          <div className="setting-control">
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(sfxVolume * 100)}
              onChange={onSfxSliderChange}
            />
            <span className="setting-value">{Math.round(sfxVolume * 100)}%</span>
          </div>
        </div>

        <div className="setting-row">
          <label>배경음 볼륨</label>
          <div className="setting-control">
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(bgmVolume * 100)}
              onChange={onBgmSliderChange}
            />
            <span className="setting-value">{Math.round(bgmVolume * 100)}%</span>
          </div>
        </div>

        <div className="setting-row">
          <label>기본 속도</label>
          <div className="setting-control">
            {([1, 2, 3] as const).map((s) => (
              <button
                key={s}
                className={`mini-btn ${defaultSpeed === s ? 'active' : ''}`}
                onClick={() => setDefaultSpeed(s)}
              >
                {s}x
              </button>
            ))}
          </div>
        </div>

        <div className="setting-row">
          <label>그리드 표시</label>
          <div className="setting-control">
            <button
              className={`mini-btn ${showGrid ? 'active' : ''}`}
              onClick={toggleShowGrid}
            >
              {showGrid ? 'ON' : 'OFF'}
            </button>
          </div>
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
