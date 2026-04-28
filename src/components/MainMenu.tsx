import { useGameStore } from '../store/gameStore';
import { sound } from '../game/Sound';

export function MainMenu() {
  const setView = useGameStore((s) => s.setView);
  const gems = useGameStore((s) => s.gems);

  const onStart = async () => {
    await sound.resume();
    setView('mapSelect');
  };

  return (
    <div className="screen menu-screen">
      <div className="menu-card">
        <h1 className="menu-title">Tower Defense</h1>
        <p className="menu-subtitle">전략으로 본진을 지켜내자</p>

        <div className="gem-balance menu-gem">
          <span className="gem-icon">💎</span>
          <span className="gem-value">{gems.toLocaleString()}</span>
        </div>

        <div className="menu-actions">
          <button className="menu-btn primary" onClick={onStart}>
            게임 시작
          </button>
          <button className="menu-btn" onClick={() => setView('metaShop')}>
            메타 강화
          </button>
          <button className="menu-btn" onClick={() => setView('achievements')}>
            도전 과제
          </button>
          <button className="menu-btn" onClick={() => setView('settings')}>
            설정
          </button>
        </div>
        <div className="menu-hint">
          <p>· BuildPanel에서 타워 선택 후 빈 셀에 배치</p>
          <p>· 타워 클릭 → 업그레이드 / 판매 / 타겟팅 변경</p>
          <p>· 1·2 = 게임 속도 / Space = 일시정지 / N = 다음 웨이브</p>
        </div>
      </div>
    </div>
  );
}
