import { useGameStore } from '../store/gameStore';
import { TARGETING_MODES, type TargetingMode } from '../game/entities/Tower';

export function TowerInfoPanel() {
  const info = useGameStore((s) => s.selectedTowerInfo);
  const gold = useGameStore((s) => s.gold);
  const requestUpgrade = useGameStore((s) => s.requestUpgrade);
  const requestSell = useGameStore((s) => s.requestSell);
  const requestTargetingChange = useGameStore((s) => s.requestTargetingChange);
  const setSelectedTowerId = useGameStore((s) => s.setSelectedTowerId);

  if (!info) {
    return (
      <div className="control-card tower-info-empty">
        <div className="control-title">타워 정보</div>
        <div className="empty-hint">타워를 클릭해 선택</div>
      </div>
    );
  }

  const canUpgrade = info.level < info.maxLevel;
  const canAffordUpgrade = canUpgrade && gold >= info.upgradeCost;

  return (
    <div className="control-card">
      <div className="control-title">{info.label}</div>
      <div className="tower-level">
        <span>Lv {info.level}</span>
        <span className="tower-level-max"> / {info.maxLevel}</span>
        {info.buffActive && <span className="buff-tag">BUFFED</span>}
      </div>
      <div className="tower-desc">{info.description}</div>

      <div className="stat-grid">
        {!info.isBuffer && (
          <>
            <div className="stat-row">
              <span>데미지</span>
              <span>{info.damage}</span>
            </div>
            <div className="stat-row">
              <span>공속</span>
              <span>{info.attackSpeed}/s</span>
            </div>
          </>
        )}
        <div className="stat-row">
          <span>{info.isBuffer ? '버프 범위' : '사거리'}</span>
          <span>{info.range}</span>
        </div>
      </div>

      {!info.isBuffer && (
        <div className="targeting-row">
          <label>타겟팅</label>
          <select
            value={info.targetingMode}
            onChange={(e) =>
              requestTargetingChange(info.id, e.target.value as TargetingMode)
            }
          >
            {TARGETING_MODES.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </select>
        </div>
      )}

      <button
        className="action-btn upgrade"
        onClick={requestUpgrade}
        disabled={!canAffordUpgrade}
      >
        {canUpgrade ? `업그레이드 (${info.upgradeCost}G)` : '최대 레벨'}
      </button>
      <button className="action-btn sell" onClick={requestSell}>
        판매 ({info.sellValue}G)
      </button>
      <button
        className="action-btn dismiss"
        onClick={() => setSelectedTowerId(null)}
      >
        닫기 (Esc)
      </button>
    </div>
  );
}
