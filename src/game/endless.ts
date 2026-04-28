import type { SpawnRequest } from './SpawnManager';
import type { WaveSpec } from './waves';

/** Endless 웨이브를 절차적으로 생성. n은 1-based. */
export function generateEndlessWave(n: number): WaveSpec {
  const spawns: SpawnRequest[] = [];
  const baseCount = 5 + Math.floor(n * 1.2);
  const intervalSec = Math.max(0.25, 0.8 - n * 0.015);

  if (n <= 3) {
    spawns.push({ type: 'normal', count: baseCount, intervalSec });
  } else if (n <= 7) {
    spawns.push({
      type: 'normal',
      count: Math.floor(baseCount * 0.6),
      intervalSec,
    });
    spawns.push({
      type: 'fast',
      count: Math.max(1, Math.floor(baseCount * 0.4)),
      intervalSec: intervalSec * 0.7,
    });
  } else if (n <= 15) {
    spawns.push({
      type: 'normal',
      count: Math.floor(baseCount * 0.4),
      intervalSec,
    });
    spawns.push({
      type: 'fast',
      count: Math.max(1, Math.floor(baseCount * 0.4)),
      intervalSec: intervalSec * 0.7,
    });
    spawns.push({
      type: 'armored',
      count: Math.max(1, Math.floor(baseCount * 0.2)),
      intervalSec: intervalSec * 1.3,
    });
  } else {
    spawns.push({
      type: 'normal',
      count: Math.floor(baseCount * 0.3),
      intervalSec,
    });
    spawns.push({
      type: 'fast',
      count: Math.max(1, Math.floor(baseCount * 0.4)),
      intervalSec: intervalSec * 0.7,
    });
    spawns.push({
      type: 'armored',
      count: Math.max(1, Math.floor(baseCount * 0.3)),
      intervalSec: intervalSec * 1.2,
    });
  }

  if (n % 10 === 0) {
    spawns.push({ type: 'boss', count: 2, intervalSec: 3 });
  } else if (n % 5 === 0) {
    spawns.push({ type: 'boss', count: 1, intervalSec: 1 });
  }

  const reward = 30 + Math.floor(n * 5);
  return { spawns, reward };
}

/** Endless 웨이브 n번째에서 적 HP에 곱할 추가 배수. */
export function endlessHpScale(n: number): number {
  return 1 + (n - 1) * 0.08;
}
