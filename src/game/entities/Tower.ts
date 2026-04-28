import { gridCenter, type GridCoord, type PixelCoord } from '../../utils/grid';
import type { Enemy } from './Enemy';
import type { FireSpec } from './Projectile';
import type { TowerSpec, TowerTypeValue } from './towerTypes';

let nextId = 1;

const LEVEL_MULTIPLIERS: Record<number, { stats: number; cost: number }> = {
  1: { stats: 1.0, cost: 1.0 },
  2: { stats: 1.3, cost: 0.8 },
  3: { stats: 1.3 * 1.5, cost: 1.5 },
};

const MAX_LEVEL = 3;

export type TargetingMode = 'first' | 'lowestHp' | 'highestHp' | 'fastest';

export const TARGETING_MODES: { value: TargetingMode; label: string }[] = [
  { value: 'first', label: '본진 가까운' },
  { value: 'lowestHp', label: '체력 적은' },
  { value: 'highestHp', label: '체력 많은' },
  { value: 'fastest', label: '가장 빠른' },
];

export class Tower {
  readonly id: number;
  readonly spec: TowerSpec;
  readonly grid: GridCoord;
  readonly position: PixelCoord;

  level = 1;
  totalSpent: number;
  target: Enemy | null = null;
  facingAngle = 0;
  targetingMode: TargetingMode = 'first';

  /** Buff bonuses applied this tick (re-computed every frame by GameLoop). */
  buffPowerBonus = 0;
  buffSpeedBonus = 0;
  buffRangeBonus = 0;

  readonly costMul: number;
  private cooldown = 0;

  constructor(spec: TowerSpec, grid: GridCoord, costMul = 1) {
    this.id = nextId++;
    this.spec = spec;
    this.grid = grid;
    this.position = gridCenter(grid);
    this.costMul = costMul;
    this.totalSpent = Math.floor(spec.cost * costMul);
  }

  get type(): TowerTypeValue {
    return this.spec.type;
  }

  get color(): string {
    return this.spec.color;
  }

  get size(): number {
    return this.spec.size;
  }

  get baseDamage(): number {
    return this.spec.damage * LEVEL_MULTIPLIERS[this.level].stats;
  }

  get baseRange(): number {
    return this.spec.range * LEVEL_MULTIPLIERS[this.level].stats;
  }

  get baseAttackSpeed(): number {
    return this.spec.attackSpeed;
  }

  get effectiveDamage(): number {
    return this.baseDamage * (1 + this.buffPowerBonus);
  }

  get effectiveRange(): number {
    return this.baseRange * (1 + this.buffRangeBonus);
  }

  get effectiveAttackSpeed(): number {
    return this.baseAttackSpeed * (1 + this.buffSpeedBonus);
  }

  get isBuffer(): boolean {
    return this.spec.special === 'buff';
  }

  upgradeCost(): number {
    if (this.level >= MAX_LEVEL) return 0;
    return Math.floor(this.spec.cost * LEVEL_MULTIPLIERS[this.level + 1].cost * this.costMul);
  }

  sellValue(): number {
    return Math.floor(this.totalSpent * 0.7);
  }

  canUpgrade(): boolean {
    return this.level < MAX_LEVEL;
  }

  applyUpgrade(cost: number) {
    if (!this.canUpgrade()) return;
    this.level++;
    this.totalSpent += cost;
  }

  resetBuffs() {
    this.buffPowerBonus = 0;
    this.buffSpeedBonus = 0;
    this.buffRangeBonus = 0;
  }

  setTargetingMode(mode: TargetingMode) {
    if (this.targetingMode === mode) return;
    this.targetingMode = mode;
    this.target = null;
  }

  update(dt: number, enemies: Enemy[]): FireSpec | null {
    if (this.isBuffer) return null;

    this.cooldown = Math.max(0, this.cooldown - dt);

    if (!this.target || !this.isValidTarget(this.target)) {
      this.target = this.acquireTarget(enemies);
    }
    if (!this.target) return null;

    const dx = this.target.position.x - this.position.x;
    const dy = this.target.position.y - this.position.y;
    this.facingAngle = Math.atan2(dy, dx);

    if (this.cooldown > 0) return null;

    this.cooldown = 1 / this.effectiveAttackSpeed;

    const fire: FireSpec = {
      origin: { x: this.position.x, y: this.position.y },
      target: this.target,
      damage: this.effectiveDamage,
      speed: this.spec.projectileSpeed,
      color: this.spec.color,
    };

    if (this.spec.special === 'splash' && this.spec.splashRadius) {
      fire.splashRadius = this.spec.splashRadius;
      fire.splashFalloff = this.spec.splashFalloff ?? 0.7;
    }
    if (this.spec.special === 'pierceArmor') {
      fire.ignoreArmor = true;
    }
    if (this.spec.special === 'slow' && this.spec.slowAmount && this.spec.slowDuration) {
      fire.slowAmount = this.spec.slowAmount;
      fire.slowDuration = this.spec.slowDuration;
    }

    return fire;
  }

  private isValidTarget(e: Enemy): boolean {
    if (e.isDead || e.hasReachedEnd) return false;
    return this.distanceTo(e) <= this.effectiveRange;
  }

  private acquireTarget(enemies: Enemy[]): Enemy | null {
    let best: Enemy | null = null;
    let bestKey = -Infinity;
    const range = this.effectiveRange;

    for (const e of enemies) {
      if (e.isDead || e.hasReachedEnd) continue;
      if (this.distanceTo(e) > range) continue;
      const key = this.scoreForTarget(e);
      if (key > bestKey) {
        best = e;
        bestKey = key;
      }
    }
    return best;
  }

  private scoreForTarget(e: Enemy): number {
    switch (this.targetingMode) {
      case 'first':
        return e.pathIndex;
      case 'lowestHp':
        return -e.hp;
      case 'highestHp':
        return e.hp;
      case 'fastest':
        return e.baseSpeed;
    }
  }

  private distanceTo(e: Enemy): number {
    const dx = e.position.x - this.position.x;
    const dy = e.position.y - this.position.y;
    return Math.hypot(dx, dy);
  }
}

export { MAX_LEVEL };
