import { useGameStore } from '../store/gameStore';
import { TOWER_SPECS, TOWER_ORDER, type TowerTypeValue } from '../game/entities/towerTypes';

export function BuildPanel() {
  const placementType = useGameStore((s) => s.placementType);
  const setPlacementType = useGameStore((s) => s.setPlacementType);
  const gold = useGameStore((s) => s.gold);

  const onSelect = (type: TowerTypeValue) => {
    setPlacementType(placementType === type ? null : type);
  };

  return (
    <div className="build-panel">
      {TOWER_ORDER.map((type) => {
        const spec = TOWER_SPECS[type];
        const isActive = placementType === spec.type;
        const canAfford = gold >= spec.cost;
        return (
          <button
            key={spec.type}
            className={`tower-btn${isActive ? ' active' : ''}${
              !canAfford && !isActive ? ' disabled' : ''
            }`}
            onClick={() => onSelect(spec.type)}
            disabled={!canAfford && !isActive}
            title={`${spec.label} — ${spec.description}`}
          >
            <span className="tower-swatch" style={{ background: spec.color }} />
            <span className="tower-name">{spec.label}</span>
            <span className="tower-cost">{spec.cost}G</span>
          </button>
        );
      })}
      {placementType && (
        <div className="build-hint">셀에 배치 · ESC 취소</div>
      )}
    </div>
  );
}
