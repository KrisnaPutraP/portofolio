import type { opening } from "@/content";
import type { AtWidths } from "./letters";

export type Word = (typeof opening)[number]["word"];

interface Part {
  text: string;
  /** From the left edge of the first letter to the right edge of the last one. */
  length: AtWidths;
  /** The empty space the font leaves before the first letter. */
  indent: AtWidths;
}

export interface WordShape extends Part {
  /** Phones break the word in two. A word without parts stays on one line. */
  parts?: readonly [Part, Part];
  /** Room the scene needs above and below the word, on one line and on two. */
  height: readonly [oneLine: number, twoLines: number];
  /** Moves the word down so that it looks centered, on one line and on two. */
  shift: readonly [oneLine: number, twoLines: number];
  /** Seconds before the next word. */
  stay: number;
}

const kris: Part = { text: "kris", length: [2.168, 2.587, 3.703], indent: [0.036, 0.065, 0.11] };

/** Measured from the font file. Lengths are in em. */
export const shapes: Record<Word, WordShape> = {
  krisna: {
    text: "krisna",
    length: [3.413, 4.091, 5.971],
    indent: [0.036, 0.065, 0.11],
    parts: [kris, { text: "na", length: [1.203, 1.407, 2.08], indent: [0.036, 0.065, 0.11] }],
    height: [0.96, 1.62],
    shift: [0, 0.02],
    stay: 5.8,
  },
  live: {
    text: "live",
    length: [1.828, 2.177, 2.911],
    indent: [0.036, 0.065, 0.11],
    height: [0.84, 0.84],
    shift: [0.02, 0.02],
    stay: 5.2,
  },
  guardrails: {
    text: "guardrails",
    length: [5.529, 6.643, 9.637],
    indent: [0.031, 0.058, 0.103],
    parts: [
      { text: "guard", length: [3.051, 3.673, 5.458], indent: [0.031, 0.058, 0.103] },
      { text: "rails", length: [2.426, 2.86, 3.979], indent: [0.036, 0.065, 0.11] },
    ],
    height: [1.36, 2],
    shift: [-0.09, 0],
    stay: 5.6,
  },
  "fine-tune": {
    text: "fine-tune",
    length: [4.565, 5.477, 8.216],
    indent: [0.021, 0.026, 0.067],
    parts: [
      { text: "fine-", length: [2.298, 2.755, 4.109], indent: [0.021, 0.026, 0.067] },
      { text: "tune", length: [2.243, 2.654, 3.978], indent: [0.014, 0.026, 0.044] },
    ],
    height: [0.86, 1.66],
    shift: [0.02, 0.02],
    stay: 5.4,
  },
  detect: {
    text: "detect",
    length: [3.252, 3.942, 5.886],
    indent: [0.031, 0.058, 0.103],
    parts: [
      { text: "de", length: [1.207, 1.452, 2.157], indent: [0.031, 0.058, 0.103] },
      { text: "tect", length: [2.02, 2.426, 3.602], indent: [0.014, 0.026, 0.044] },
    ],
    height: [0.94, 1.7],
    shift: [0.02, 0.02],
    stay: 5.2,
  },
  deploy: {
    text: "deploy",
    length: [3.407, 4.144, 6.104],
    indent: [0.031, 0.058, 0.103],
    parts: [
      { text: "de", length: [1.207, 1.452, 2.157], indent: [0.031, 0.058, 0.103] },
      { text: "ploy", length: [2.153, 2.588, 3.754], indent: [0.036, 0.065, 0.11] },
    ],
    height: [1.08, 1.92],
    shift: [-0.085, -0.085],
    stay: 5.6,
  },
};

/** "krisna" becomes "kris" for a moment, so its first half needs its own measurements. */
export const nickname = kris;

/** Heights and side spaces of the letters that get boxed in "detect". */
export const inkOf: Record<string, { height: number; left: AtWidths; right: AtWidths }> = {
  d: { height: 0.736, left: [0.031, 0.058, 0.103], right: [0.036, 0.065, 0.11] },
  e: { height: 0.518, left: [0.031, 0.058, 0.103], right: [0.031, 0.058, 0.103] },
  t: { height: 0.622, left: [0.014, 0.026, 0.044], right: [0.014, 0.025, 0.046] },
  c: { height: 0.518, left: [0.031, 0.058, 0.103], right: [0.023, 0.043, 0.077] },
};
