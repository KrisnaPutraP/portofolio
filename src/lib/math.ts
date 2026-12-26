export const clamp = (value: number, min = 0, max = 1) => Math.max(min, Math.min(max, value));

/** Slow, fast, slow. */
export const easeInOut = (progress: number) => {
  const k = clamp(progress);
  return k < 0.5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2;
};

/** Fast, then slower and slower. */
export const easeOut = (progress: number) => 1 - (1 - clamp(progress)) ** 4;

/** A softer slow, fast, slow. */
export const smooth = (progress: number) => {
  const k = clamp(progress);
  return k * k * (3 - 2 * k);
};

/** Goes back and forth between -1 and 1 at a steady speed. */
export const zigzag = (u: number) => 4 * Math.abs(u - Math.floor(u + 0.5)) - 1;

/** Looks random between 0 and 1, but gives the same number for the same two inputs. */
export const noise = (x: number, y: number) => {
  const v = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
  return v - Math.floor(v);
};
