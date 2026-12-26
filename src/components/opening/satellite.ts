import { context2d, screenScale, sharpen } from "@/lib/canvas";
import { ink, satellite } from "./drawings";
import { collect, type Pixels } from "./pixels";

export const SATELLITE_WIDTH = satellite[0].length;
export const SATELLITE_HEIGHT = satellite.length;

export interface SatellitePose {
  /** Its middle and its top, in px. */
  x: number;
  y: number;
  /** The size of one pixel of the drawing, in px. */
  pixel: number;
  /** What it looks at: the left, right and bottom edge, in px. */
  target?: { left: number; right: number; bottom: number };
}

let pixels: Pixels | undefined;

/** Draws the satellite with its beam. It moves in whole pixels, like everything else that is drawn. */
export function drawSatellite(canvas: HTMLCanvasElement, { x, y, pixel, target }: SatellitePose) {
  pixels ??= collect(satellite);
  sharpen(canvas);
  const g = context2d(canvas);
  g.clearRect(0, 0, canvas.width, canvas.height);

  const scale = screenScale();
  const size = Math.max(1, Math.floor(pixel * scale + 0.01));
  const toCell = (length: number) => (length * scale) / size;
  const fill = (column: number, row: number) => g.fillRect(column * size, row * size, size, size);
  const left = Math.round(toCell(x) - SATELLITE_WIDTH / 2);
  const top = Math.round(toCell(y));

  if (target) {
    // One in four pixels, from the lens to the edges of the target
    g.fillStyle = "#ffffff";
    const lens = top + SATELLITE_HEIGHT;
    const bottom = Math.round(toCell(target.bottom));
    for (let row = lens; row < bottom; row++) {
      if (row % 2) continue;
      const depth = (row - lens) / (bottom - lens);
      const from = toCell(x) + (toCell(target.left) - toCell(x)) * depth;
      const to = toCell(x) + (toCell(target.right) - toCell(x)) * depth;
      for (let column = Math.round(from); column < to; column++) if (column % 2 === 0) fill(column, row);
    }
  }

  for (const color in pixels) {
    g.fillStyle = ink[color];
    for (const [column, row] of pixels[color]) fill(left + column, top + row);
  }
}
