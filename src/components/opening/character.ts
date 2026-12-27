import { context2d, screenScale, sharpen } from "@/lib/canvas";
import { clamp, noise } from "@/lib/math";
import { fist, gradCap, ink, portrait } from "./drawings";

/** Pixels of a drawing, grouped by color. */
type Pixels = Record<string, [x: number, y: number][]>;

export interface Prop {
  name: "fist" | "cap" | "headphones" | "phone";
  /** How far it is from its place, in pixels of the drawing. */
  x: number;
  y: number;
  /** Something he wears moves along with his head. */
  worn?: boolean;
  /** What the phone shows. */
  score?: number;
}

export interface CharacterPose {
  /** Pixels down and up. */
  duck: number;
  hop: number;
  /** Light on his glasses. */
  glint: boolean;
  /** Nods to a beat instead of breathing calmly. */
  nod?: number;
  props: Prop[];
}

const WIDTH = 46;
const HEIGHT = 48;

function collect(rows: string[], left = 0, top = 0) {
  const pixels: Pixels = {};
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      if (row[x] !== ".") (pixels[row[x]] ??= []).push([x + left, y + top]);
    }
  });
  return pixels;
}

const repaint = (rows: string[], color: (x: number, y: number) => string | false) =>
  rows.map((row, y) => [...row].map((letter, x) => color(x, y) || letter).join(""));

const onEye = (x: number, y: number) => y > 18 && y < 23 && ((x > 15 && x < 20) || (x > 26 && x < 31));

const onLens = (x: number, y: number) =>
  [14, 25].some((left) => {
    const u = x - left;
    const v = y - 17;
    return u > 0 && u < 7 && v > 0 && v < 7 && Math.min(u, 7 - u) + Math.min(v, 7 - v) > 2;
  });

/** Two cups on his ears and a band over his hair. */
function drawHeadphones() {
  const pixels: Pixels = { W: [], e: [], r: [] };
  const ears = [8, 35];
  for (let y = -4; y < 29; y++) {
    for (let x = 3; x < 42; x++) {
      const cup = Math.min(
        ...ears.map((ear) => {
          const u = Math.abs(x - ear);
          const v = Math.abs(y - 21);
          return Math.max(u / 3.2, v / 6.4, (u + v * 0.5) / 4.8);
        }),
      );
      const band = Math.hypot((x - 21.5) / 15.6, (y - 17.4) / 18.2);
      if (cup <= 1) {
        const pad = Math.abs(y - 21) < 3 && ears.some((ear) => Math.abs(x - ear) < 2);
        pixels[pad ? "r" : "W"].push([x, y]);
      } else if (y < 16 && band > 0.94 && band < 1.06) {
        pixels[band < 0.98 ? "e" : "W"].push([x, y]);
      }
    }
  }
  return pixels;
}

/** 0 to 4, three pixels wide and five high. */
const digits = ["111101101101111", "010110010010111", "111001111100111", "111001111001111", "101101111001001"];

function drawPhone(digit: string) {
  const pixels: Pixels = { K: [], W: [], r: [] };
  const [left, right, top, bottom] = [37, 51, 4, 30];
  for (let y = top; y <= bottom; y++) {
    for (let x = left; x <= right; x++) {
      if ((x === left || x === right) && (y === top || y === bottom)) continue;
      const edge = x === left || x === right || y < top + 2 || y > bottom - 2;
      const column = Math.floor((x - 40) / 3);
      const row = Math.floor((y - 11) / 3);
      const lit = x > 39 && x < 49 && y > 10 && y < 26 && digit[row * 3 + column] === "1";
      const live = x < left + 4 && y < top + 5;
      pixels[edge || lit ? "K" : live ? "r" : "W"].push([x, y]);
    }
  }
  return pixels;
}

function drawEverything() {
  // A few extra rows of shirt, so that a hop never shows where the drawing ends
  const lastRow = portrait[portrait.length - 1];
  const body = [...portrait, lastRow, lastRow, lastRow, lastRow];
  return {
    awake: collect(body),
    blinking: collect(repaint(body, (x, y) => onEye(x, y) && (y === 21 ? "K" : "S"))),
    glint: collect(repaint(body, (x, y) => onLens(x, y) && ((x + y) % 11 === 4 ? "e" : "W"))),
    fist: collect(fist, 37, 27),
    cap: collect(gradCap, 0, -6),
    headphones: drawHeadphones(),
    phones: digits.map(drawPhone),
  };
}

let drawings: ReturnType<typeof drawEverything> | undefined;
let lastPose = "";

interface Place {
  /** Seconds since the page opened. He falls into place in the first one and a half. */
  age: number;
  /** The size of one pixel of the drawing, in CSS pixels. */
  pixel: number;
  /** Distance from the left edge of the canvas in CSS pixels, or in the middle. */
  left: number | "center";
}

export function drawCharacter(canvas: HTMLCanvasElement, pose: CharacterPose, { age, pixel, left }: Place) {
  drawings ??= drawEverything();
  const all = drawings;
  const resized = sharpen(canvas);
  const g = context2d(canvas);
  const scale = screenScale();
  const size = Math.max(1, Math.floor(pixel * scale + 0.01));
  const originX = left === "center" ? Math.round((canvas.width - WIDTH * size) / 2) : Math.round(left * scale);
  const originY = canvas.height - HEIGHT * size;
  const arriving = age < 1.5;
  const breath = pose.nod ?? Math.floor(age / 1.3) % 2;
  const blink = age > 2 && age % 3.6 < 0.14;

  // He moves in whole pixels, so most frames look exactly like the one before
  const sameAs = JSON.stringify([pose, breath, blink, size, originX]);
  if (sameAs === lastPose && !arriving && !resized) return;
  lastPose = sameAs;

  g.clearRect(0, 0, canvas.width, canvas.height);

  const paint = (pixels: Pixels, dx: number, dy: number, breathes: boolean) => {
    for (const color in pixels) {
      g.fillStyle = ink[color];
      for (const [x, y] of pixels[color]) {
        const column = x + dx;
        // Only the part above the shoulders moves when he breathes
        let row = y + dy + (breathes && y < 34 ? breath : 0);
        if (arriving) {
          const landed = clamp((age - ((HEIGHT - 1 - y) / (HEIGHT - 1)) * 0.55 - noise(x, y) * 0.3) / 0.38);
          if (landed <= 0) continue;
          const fall = (22 + noise(y, x) * 22) * (left === "center" ? 0.5 : 1);
          row -= Math.round((1 - landed * (2 - landed)) * fall);
        }
        g.fillRect(originX + column * size, originY + row * size, size, size);
      }
    }
  };

  const drop = pose.duck - pose.hop;
  paint(pose.glint ? all.glint : blink ? all.blinking : all.awake, 0, drop, true);
  for (const prop of pose.props) {
    const pixels = prop.name === "phone" ? all.phones[prop.score ?? 0] : all[prop.name];
    paint(pixels, prop.x, prop.y + (prop.worn ? drop : 0), prop.worn === true);
  }
}
