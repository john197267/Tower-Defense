import type { PixelCoord } from '../../utils/grid';
import type { Enemy } from './Enemy';

let nextId = 1;

export interface FireSpec {
  origin: PixelCoord;
  target: Enemy;
  damage: number;
  speed: number;
  ignoreArmor?: boolean;
  splashRadius?: number;
  splashFalloff?: number;
  slowAmount?: number;
  slowDuration?: number;
  color?: string;
}

export class Projectile {
  readonly id: number;
  readonly spec: FireSpec;
  position: PixelCoord;
  done = false;
  hit = false;

  constructor(spec: FireSpec) {
    this.id = nextId++;
    this.spec = spec;
    this.position = { x: spec.origin.x, y: spec.origin.y };
  }

  get target(): Enemy {
    return this.spec.target;
  }

  update(dt: number) {
    if (this.done) return;
    const target = this.spec.target;
    if (target.isDead || target.hasReachedEnd) {
      this.done = true;
      return;
    }

    const dx = target.position.x - this.position.x;
    const dy = target.position.y - this.position.y;
    const dist = Math.hypot(dx, dy);
    const step = this.spec.speed * dt;

    if (step >= dist) {
      this.position.x = target.position.x;
      this.position.y = target.position.y;
      this.hit = true;
      this.done = true;
    } else {
      this.position.x += (dx / dist) * step;
      this.position.y += (dy / dist) * step;
    }
  }
}
