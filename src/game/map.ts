import { GAME_CONFIG } from './config';
import type { GridCoord } from '../utils/grid';

export const CellType = {
  EMPTY: 0,
  PATH: 1,
  START: 2,
  END: 3,
  BLOCKED: 4,
} as const;

export type CellTypeValue = (typeof CellType)[keyof typeof CellType];

export interface GameMap {
  cols: number;
  rows: number;
  cells: CellTypeValue[][];
  waypoints: GridCoord[];
}

export interface MapDefinition {
  id: string;
  label: string;
  description: string;
  waypoints: GridCoord[];
  blocked?: GridCoord[];
}

export function getCell(map: GameMap, grid: GridCoord): CellTypeValue | null {
  if (grid.x < 0 || grid.x >= map.cols || grid.y < 0 || grid.y >= map.rows) {
    return null;
  }
  return map.cells[grid.y][grid.x];
}

export function isPlaceable(map: GameMap, grid: GridCoord): boolean {
  return getCell(map, grid) === CellType.EMPTY;
}

export function createEmptyGrid(cols: number, rows: number): CellTypeValue[][] {
  return Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => CellType.EMPTY as CellTypeValue)
  );
}

export function buildMapFromWaypoints(
  cols: number,
  rows: number,
  waypoints: GridCoord[],
  blocked: GridCoord[] = []
): GameMap {
  const cells = createEmptyGrid(cols, rows);

  for (let i = 0; i < waypoints.length - 1; i++) {
    const a = waypoints[i];
    const b = waypoints[i + 1];

    if (a.x === b.x) {
      const [y0, y1] = a.y < b.y ? [a.y, b.y] : [b.y, a.y];
      for (let y = y0; y <= y1; y++) cells[y][a.x] = CellType.PATH;
    } else if (a.y === b.y) {
      const [x0, x1] = a.x < b.x ? [a.x, b.x] : [b.x, a.x];
      for (let x = x0; x <= x1; x++) cells[a.y][x] = CellType.PATH;
    } else {
      throw new Error(
        `Waypoints must be axis-aligned: (${a.x},${a.y}) → (${b.x},${b.y})`
      );
    }
  }

  for (const b of blocked) {
    if (b.x >= 0 && b.x < cols && b.y >= 0 && b.y < rows) {
      cells[b.y][b.x] = CellType.BLOCKED;
    }
  }

  const start = waypoints[0];
  const end = waypoints[waypoints.length - 1];
  cells[start.y][start.x] = CellType.START;
  cells[end.y][end.x] = CellType.END;

  return { cols, rows, cells, waypoints };
}

export const MAPS: MapDefinition[] = [
  {
    id: 'classic',
    label: '클래식',
    description: '균형 잡힌 S자 경로. 입문자에게 추천.',
    waypoints: [
      { x: 0, y: 2 },
      { x: 5, y: 2 },
      { x: 5, y: 7 },
      { x: 12, y: 7 },
      { x: 12, y: 3 },
      { x: 17, y: 3 },
      { x: 17, y: 11 },
      { x: 19, y: 11 },
    ],
  },
  {
    id: 'zigzag',
    label: '지그재그',
    description: '긴 경로. 사거리 긴 타워가 빛납니다.',
    waypoints: [
      { x: 0, y: 1 },
      { x: 4, y: 1 },
      { x: 4, y: 6 },
      { x: 8, y: 6 },
      { x: 8, y: 1 },
      { x: 12, y: 1 },
      { x: 12, y: 6 },
      { x: 16, y: 6 },
      { x: 16, y: 1 },
      { x: 19, y: 1 },
      { x: 19, y: 13 },
    ],
  },
  {
    id: 'fortress',
    label: '요새',
    description: '장애물이 많아 배치가 까다롭습니다.',
    waypoints: [
      { x: 0, y: 7 },
      { x: 6, y: 7 },
      { x: 6, y: 2 },
      { x: 13, y: 2 },
      { x: 13, y: 12 },
      { x: 19, y: 12 },
    ],
    blocked: [
      { x: 3, y: 5 },
      { x: 4, y: 5 },
      { x: 5, y: 5 },
      { x: 8, y: 4 },
      { x: 9, y: 4 },
      { x: 10, y: 4 },
      { x: 11, y: 8 },
      { x: 12, y: 8 },
      { x: 14, y: 8 },
      { x: 15, y: 8 },
      { x: 17, y: 4 },
      { x: 18, y: 4 },
      { x: 9, y: 10 },
      { x: 10, y: 10 },
    ],
  },
];

export function getMapDefinition(id: string): MapDefinition {
  return MAPS.find((m) => m.id === id) ?? MAPS[0];
}

export function createMap(id: string): GameMap {
  const def = getMapDefinition(id);
  return buildMapFromWaypoints(
    GAME_CONFIG.gridCols,
    GAME_CONFIG.gridRows,
    def.waypoints,
    def.blocked
  );
}

export function createDefaultMap(): GameMap {
  return createMap('classic');
}
