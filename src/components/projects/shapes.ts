/** Short names for the canvas shapes that the pictures are made of. */

type Canvas = CanvasRenderingContext2D;
type Point = [x: number, y: number];

export const TURN = Math.PI * 2;

/** Swings between -`reach` and `reach`, in whole pixels so that the edges stay sharp. */
export const sway = (t: number, reach: number, speed: number, start = 0) =>
  Math.round(Math.sin(t * speed + start) * reach);

export function box(c: Canvas, x: number, y: number, width: number, height: number, radius = 0) {
  c.beginPath();
  c.roundRect(x, y, width, height, radius);
  c.fill();
}

export function disc(c: Canvas, x: number, y: number, radius: number) {
  c.beginPath();
  c.arc(x, y, Math.max(0, radius), 0, TURN);
  c.fill();
}

export function ellipse(c: Canvas, x: number, y: number, width: number, height: number, turn = 0) {
  c.beginPath();
  c.ellipse(x, y, width, height, turn, 0, TURN);
  c.fill();
}

function trace(c: Canvas, points: Point[]) {
  c.beginPath();
  points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
}

export function polygon(c: Canvas, points: Point[]) {
  trace(c, points);
  c.closePath();
  c.fill();
}

export function line(c: Canvas, points: Point[], width: number) {
  trace(c, points);
  c.lineWidth = width;
  c.stroke();
}

/** Whatever is drawn inside `draw` becomes a hole. */
export function cut(c: Canvas, draw: () => void) {
  c.save();
  c.globalCompositeOperation = "destination-out";
  c.globalAlpha = 1;
  draw();
  c.restore();
}

/** Whatever is drawn inside `draw` becomes lighter, and ends up as a pattern of pixels. */
export function tint(c: Canvas, amount: number, draw: () => void) {
  c.save();
  c.globalAlpha = amount;
  draw();
  c.restore();
}
