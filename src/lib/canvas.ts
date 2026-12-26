/** Screen pixels per CSS pixel. Above three, nobody can see the difference. */
export const screenScale = () => Math.min(3, window.devicePixelRatio || 1);

/** Gives a canvas one pixel for every pixel of the screen it covers. Returns true if its size changed. */
export function sharpen(canvas: HTMLCanvasElement) {
  const scale = screenScale();
  const width = Math.round(canvas.clientWidth * scale);
  const height = Math.round(canvas.clientHeight * scale);
  if (canvas.width === width && canvas.height === height) return false;
  canvas.width = width;
  canvas.height = height;
  return true;
}

export function context2d(canvas: HTMLCanvasElement, options?: CanvasRenderingContext2DSettings) {
  const context = canvas.getContext("2d", options);
  if (!context) throw new Error("This browser has no 2D canvas");
  return context;
}
