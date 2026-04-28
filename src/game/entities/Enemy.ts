import { gridCenter, type GridCoord, type PixelCoord } from '../../utils/grid';
import type { EnemySpec, EnemyTypeValue } from './enemyTypes';

let nextId = 1;

export class Enemy {
  readonly id: number;
  readonly type: EnemyTypeValue;
  readonly maxHp: number;
  readonly baseSpeed: number;
  readonly armor: number;
  readonly reward: number;
  readonly livesCost: number;
  readonly color: string;
  readonly radius: number;

  position: PixelCoord;
  hp: number;
  pathIndex: number;
  isDead = false;
  hasReachedEnd = false;
  spawnedAt: number;

  /** 0 = no slow, 1 = full stop. */
  slowAmount = 0;
  slowRemaining = 0;

  private readonly path: GridCoord[];

  constructor(spec: EnemySpec, path: GridCoord[]) {
    if (path.length < 2) throw new Error('Enemy path must have at least 2 waypoints');

    this.id = nextId++;
    this.type = spec.type;
    this.maxHp = spec.hp;
    this.hp = spec.hp;
    this.baseSpeed = spec.speed;
    this.armor = spec.armor;
    this.reward = spec.reward;
    this.livesCost = spec.livesCost;
    this.color = spec.color;
    this.radius = spec.radius;

    this.path = path;
    const start = gridCenter(path[0]);
    this.position = { x: start.x, y: start.y };
    this.pathIndex = 1;
    this.spawnedAt = performance.now() / 1000;
  }

  get effectiveSpeed(): number {
    return this.baseSpeed * (1 - this.slowAmount);
  }

  update(dt: number) {
    if (this.isDead || this.hasReachedEnd) return;

    if (this.slowRemaining > 0) {
      this.slowRemaining = Math.max(0, this.slowRemaining - dt);
      if (this.slowRemaining === 0) this.slowAmount = 0;
    }

    if (this.pathIndex >= this.path.length) {
      this.hasReachedEnd = true;
      return;
    }

    const target = gridCenter(this.path[this.pathIndex]);
    const dx = target.x - this.position.x;
    const dy = target.y - this.position.y;
    const dist = Math.hypot(dx, dy);
    const step = this.effectiveSpeed * dt;

    if (step >= dist) {
      this.position.x = target.x;
      this.position.y = target.y;
      this.pathIndex++;
      if (this.pathIndex >= this.path.length) {
        this.hasReachedEnd = true;
      }
    } else {
      this.position.x += (dx / dist) * step;
      this.position.y += (dy / dist) * step;
    }
  }

  takeDamage(amount: number, ignoreArmor = false) {
    if (this.isDead) return;
    const actual = ignoreArmor ? amount : Math.max(1, amount - this.armor);
    this.hp -= actual;
    if (this.hp <= 0) {
      this.hp = 0;
      this.isDead = true;
    }
  }

  applySlow(amount: number, duration: number) {
    if (this.isDead || this.hasReachedEnd) return;
    if (amount > this.slowAmount) {
      this.slowAmount = amount;
      this.slowRemaining = duration;
    } else if (amount === this.slowAmount) {
      this.slowRemaining = Math.max(this.slowRemaining, duration);
    }
  }

  hitTest(point: PixelCoord, slack = 4): boolean {
    const dx = point.x - this.position.x;
    const dy = point.y - this.position.y;
    return Math.hypot(dx, dy) <= this.radius + slack;
  }
}
