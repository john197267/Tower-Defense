import { useGameStore } from '../store/gameStore';
import {
  META_UPGRADES,
  getMetaEffect,
  nextMetaCost,
} from '../game/metaProgression';

export function MetaShop() {
  const setView = useGameStore((s) => s.setView);
  const gems = useGameStore((s) => s.gems);
  const metaUpgrades = useGameStore((s) => s.metaUpgrades);
  const purchase = useGameStore((s) => s.purchaseMetaUpgrade);

  const effect = getMetaEffect(metaUpgrades);

  return (
    <div className="screen">
      <div className="menu-card wide">
        <h2 className="menu-title">메타 강화</h2>

        <div className="gem-balance">
          <span className="gem-icon">💎</span>
          <span className="gem-value">{gems.toLocaleString()}</span>
        </div>

        <div className="meta-summary">
          <span>현재 효과:</span>
          <span>시작 골드 +{effect.goldBonus}</span>
          <span>·</span>
          <span>시작 라이프 +{effect.livesBonus}</span>
          <span>·</span>
          <span>타워 할인 -{effect.discountPct}%</span>
        </div>

        <div className="meta-list">
          {META_UPGRADES.map((spec) => {
            const currentLevel = metaUpgrades[spec.id];
            const maxLevel = spec.levels.length;
            const cost = nextMetaCost(metaUpgrades, spec.id);
            const isMax = cost === null;
            const canAfford = !isMax && gems >= cost!;

            return (
              <div key={spec.id} className="meta-row">
                <div className="meta-info">
                  <div className="meta-label">{spec.label}</div>
                  <div className="meta-desc">{spec.description}</div>
                  <div className="meta-progress">
                    <span className="meta-effect">{spec.effectLabel(currentLevel)}</span>
                    <span className="meta-level">
                      Lv {currentLevel} / {maxLevel}
                    </span>
                    <div className="meta-pips">
                      {Array.from({ length: maxLevel }).map((_, i) => (
                        <span
                          key={i}
                          className={`meta-pip ${i < currentLevel ? 'filled' : ''}`}
                        />
                      ))}
                    </div>
                  </div>
                </div>
                <button
                  className="meta-buy-btn"
                  onClick={() => purchase(spec.id)}
                  disabled={isMax || !canAfford}
                >
                  {isMax ? 'MAX' : (
                    <>
                      <span>{cost!.toLocaleString()}</span>
                      <span className="gem-icon">💎</span>
                    </>
                  )}
                </button>
              </div>
            );
          })}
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
