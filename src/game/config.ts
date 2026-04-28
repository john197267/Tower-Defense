export const GAME_CONFIG = {
  cellSize: 40,
  gridCols: 20,
  gridRows: 15,
  get canvasWidth() {
    return this.cellSize * this.gridCols;
  },
  get canvasHeight() {
    return this.cellSize * this.gridRows;
  },
} as const;
