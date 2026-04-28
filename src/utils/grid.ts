import { GAME_CONFIG } from '../game/config';

export interface GridCoord {
  x: number;
  y: number;
}

export interface PixelCoord {
  x: number;
  y: number;
}

export function pixelToGrid(pixel: PixelCoord): GridCoord {
  return {
    x: Math.floor(pixel.x / GAME_CONFIG.cellSize),
    y: Math.floor(pixel.y / GAME_CONFIG.cellSize),
  };
}

export function gridToPixel(grid: GridCoord): PixelCoord {
  return {
    x: grid.x * GAME_CONFIG.cellSize,
    y: grid.y * GAME_CONFIG.cellSize,
  };
}

export function gridCenter(grid: GridCoord): PixelCoord {
  const half = GAME_CONFIG.cellSize / 2;
  return {
    x: grid.x * GAME_CONFIG.cellSize + half,
    y: grid.y * GAME_CONFIG.cellSize + half,
  };
}

export function isInBounds(grid: GridCoord): boolean {
  return (
    grid.x >= 0 &&
    grid.x < GAME_CONFIG.gridCols &&
    grid.y >= 0 &&
    grid.y < GAME_CONFIG.gridRows
  );
}
