import { useGameStore } from '../store/gameStore';
import { SKILLS } from '../game/skills';

export function SkillPanel() {
  const mana = useGameStore((s) => s.mana);
  const maxMana = useGameStore((s) => s.maxMana);
  const timeStopRemaining = useGameStore((s) => s.timeStopRemaining);
  const requestSkill = useGameStore((s) => s.requestSkill);

  const ratio = Math.max(0, Math.min(1, mana / maxMana));

  return (
    <div className="control-card">
      <div className="control-title">스킬</div>
      <div className="mana-bar">
        <div className="mana-fill" style={{ width: `${ratio * 100}%` }} />
        <div className="mana-label">
          {Math.floor(mana)} / {maxMana}
        </div>
      </div>
      {timeStopRemaining > 0 && (
        <div className="time-stop-indicator">
          ⏱ 시간 정지 {timeStopRemaining.toFixed(1)}s
        </div>
      )}
      <div className="skill-grid">
        {SKILLS.map((s) => {
          const canCast = mana >= s.manaCost;
          return (
            <button
              key={s.id}
              className={`skill-btn ${canCast ? '' : 'disabled'}`}
              style={{ '--skill-color': s.color } as React.CSSProperties}
              onClick={() => requestSkill(s.id)}
              disabled={!canCast}
              title={`${s.label} (${s.hotkey}) — ${s.description}`}
            >
              <span className="skill-icon">{s.icon}</span>
              <span className="skill-label">{s.label}</span>
              <span className="skill-cost">{s.manaCost}</span>
              <span className="skill-hotkey">{s.hotkey}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
