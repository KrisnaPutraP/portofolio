/** Pixels of a drawing, grouped by color. */
export type Pixels = Record<string, [x: number, y: number][]>;

/** Reads a drawing from drawings.ts, and puts it this far from the left and top. */
export function collect(rows: string[], left = 0, top = 0) {
  const pixels: Pixels = {};
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      if (row[x] !== ".") (pixels[row[x]] ??= []).push([x + left, y + top]);
    }
  });
  return pixels;
}
