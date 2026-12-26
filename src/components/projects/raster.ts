import { context2d } from "@/lib/canvas";

/**
 * Pictures are drawn with ordinary canvas shapes on a grid of 90 by 82, three times too big.
 * Then the nine samples of every cell vote, so that a cell is either ink or empty.
 */
export const COLUMNS = 90;
export const ROWS = 82;
const DETAIL = 3;

export type Draw = (canvas: CanvasRenderingContext2D, seconds: number) => void;

/** How much ink every cell has, row by row: 0 for empty, 1 for black, and something in between for a tint. */
export type Grid = Float32Array;

export const emptyGrid = (): Grid => new Float32Array(COLUMNS * ROWS);

let workbench: CanvasRenderingContext2D | undefined;

function openWorkbench() {
  const canvas = document.createElement("canvas");
  canvas.width = COLUMNS * DETAIL;
  canvas.height = ROWS * DETAIL;
  return context2d(canvas, { willReadFrequently: true });
}

export function rasterize(draw: Draw, seconds: number, grid: Grid) {
  const c = (workbench ??= openWorkbench());
  const { width, height } = c.canvas;
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.clearRect(0, 0, width, height);
  c.setTransform(DETAIL, 0, 0, DETAIL, 0, 0);
  c.globalAlpha = 1;
  c.fillStyle = c.strokeStyle = "#000";
  c.lineJoin = "round";
  c.lineCap = "butt";
  c.save();
  draw(c, seconds);
  c.restore();

  const { data } = c.getImageData(0, 0, width, height);
  const ink = (cell: number, sample: number) => {
    const x = (cell % COLUMNS) * DETAIL + (sample % DETAIL);
    const y = Math.floor(cell / COLUMNS) * DETAIL + Math.floor(sample / DETAIL);
    return data[(y * width + x) * 4 + 3];
  };
  const samples = DETAIL * DETAIL;
  for (let cell = 0; cell < grid.length; cell++) {
    let darkest = 0;
    let votes = 0;
    for (let i = 0; i < samples; i++) darkest = Math.max(darkest, ink(cell, i));
    for (let i = 0; darkest > 20 && i < samples; i++) if (ink(cell, i) * 2 > darkest) votes++;
    grid[cell] = votes > samples / 2 ? darkest / 255 : 0;
  }
}

/** Tints become a pattern of black pixels: two by two, each with its own threshold. */
export const isInk = (x: number, y: number, amount: number) =>
  amount > [0.12, 0.6, 0.86, 0.34][(y % 2) * 2 + (x % 2)];

/** Adds one cell to the path. Its edges fall on whole pixels, so there are no gaps between cells. */
export function addCell(c: CanvasRenderingContext2D, x: number, y: number, size: number, left = 0, top = 0) {
  const x0 = Math.round(left + x * size);
  const y0 = Math.round(top + y * size);
  c.rect(x0, y0, Math.round(left + (x + 1) * size) - x0, Math.round(top + (y + 1) * size) - y0);
}
