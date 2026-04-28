import { pixelToGrid, type GridCoord, type PixelCoord } from '../utils/grid';
import { isInBounds } from '../utils/grid';

export interface InputCallbacks {
  onCellClick?: (grid: GridCoord, pixel: PixelCoord) => void;
  onCellHover?: (grid: GridCoord | null, pixel: PixelCoord | null) => void;
}

export class InputHandler {
  private canvas: HTMLCanvasElement;
  private callbacks: InputCallbacks;
  private hoverCell: GridCoord | null = null;

  constructor(canvas: HTMLCanvasElement, callbacks: InputCallbacks = {}) {
    this.canvas = canvas;
    this.callbacks = callbacks;

    this.canvas.addEventListener('click', this.handleClick);
    this.canvas.addEventListener('mousemove', this.handleMouseMove);
    this.canvas.addEventListener('mouseleave', this.handleMouseLeave);
  }

  destroy() {
    this.canvas.removeEventListener('click', this.handleClick);
    this.canvas.removeEventListener('mousemove', this.handleMouseMove);
    this.canvas.removeEventListener('mouseleave', this.handleMouseLeave);
  }

  getHoverCell(): GridCoord | null {
    return this.hoverCell;
  }

  private toCanvasCoord(e: MouseEvent): PixelCoord {
    const rect = this.canvas.getBoundingClientRect();
    const scaleX = this.canvas.width / rect.width;
    const scaleY = this.canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  }

  private handleClick = (e: MouseEvent) => {
    const pixel = this.toCanvasCoord(e);
    const grid = pixelToGrid(pixel);
    if (!isInBounds(grid)) return;
    this.callbacks.onCellClick?.(grid, pixel);
  };

  private handleMouseMove = (e: MouseEvent) => {
    const pixel = this.toCanvasCoord(e);
    const grid = pixelToGrid(pixel);
    const inside = isInBounds(grid);
    const next = inside ? grid : null;

    const changed = next?.x !== this.hoverCell?.x || next?.y !== this.hoverCell?.y;

    if (changed) this.hoverCell = next;
    this.callbacks.onCellHover?.(next, inside ? pixel : null);
  };

  private handleMouseLeave = () => {
    if (this.hoverCell !== null) {
      this.hoverCell = null;
    }
    this.callbacks.onCellHover?.(null, null);
  };
}
