import { Enemy } from './entities/Enemy';
import { ENEMY_SPECS, type EnemyTypeValue } from './entities/enemyTypes';
import type { GridCoord } from '../utils/grid';

export interface SpawnRequest {
  type: EnemyTypeValue;
  count: number;
  intervalSec: number;
}

interface ActiveSpawn {
  type: EnemyTypeValue;
  remaining: number;
  intervalSec: number;
  cooldown: number;
}

export class SpawnManager {
  private path: GridCoord[];
  private queue: SpawnRequest[] = [];
  private active: ActiveSpawn | null = null;
  hpMultiplier = 1;

  constructor(path: GridCoord[]) {
    this.path = path;
  }

  setPath(path: GridCoord[]) {
    this.path = path;
  }

  enqueue(req: SpawnRequest) {
    this.queue.push({ ...req });
  }

  spawnNow(type: EnemyTypeValue): Enemy {
    const base = ENEMY_SPECS[type];
    const spec = this.hpMultiplier === 1
      ? base
      : { ...base, hp: Math.max(1, Math.round(base.hp * this.hpMultiplier)) };
    return new Enemy(spec, this.path);
  }

  update(dt: number): Enemy[] {
    const spawned: Enemy[] = [];

    if (!this.active) {
      const next = this.queue.shift();
      if (!next) return spawned;
      this.active = {
        type: next.type,
        remaining: next.count,
        intervalSec: next.intervalSec,
        cooldown: 0,
      };
    }

    this.active.cooldown -= dt;
    while (this.active.cooldown <= 0 && this.active.remaining > 0) {
      spawned.push(this.spawnNow(this.active.type));
      this.active.remaining--;
      this.active.cooldown += this.active.intervalSec;
    }

    if (this.active.remaining === 0) {
      this.active = null;
    }

    return spawned;
  }

  hasPending(): boolean {
    return this.queue.length > 0 || this.active !== null;
  }
}
