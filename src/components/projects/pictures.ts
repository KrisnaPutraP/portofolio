import type { projects } from "@/content";
import { clamp, smooth } from "@/lib/math";
import { box, cut, disc, ellipse, line, polygon, sway, tint } from "./shapes";

type Canvas = CanvasRenderingContext2D;

/**
 * Every project has a picture with two sides: what people see, and what is inside.
 * They share a grid of 90 by 82, and the black line rests at row 42.
 */
export interface Picture {
  /** `outline` is true when only the outer shape matters, because the inside is drawn over it. */
  outside(c: Canvas, t: number, outline: boolean): void;
  inside(c: Canvas, t: number): void;
}

const { round, sin, cos, abs, floor, ceil } = Math;

/** Winners on a podium. The podium is full of rankings, a clock and a schedule. */
const podium: Picture = {
  outside(c, t, outline) {
    const steps = [
      { x: 12, y: 52, place: "2" },
      { x: 36, y: 38, place: "1" },
      { x: 60, y: 58, place: "3" },
    ];
    for (const { x, y, place } of steps) {
      const winner = place === "1";
      box(c, x, y, 20, 79 - y);
      if (!outline) {
        cut(c, () => {
          c.font = `800 12px ${getComputedStyle(document.body).fontFamily}`;
          c.textAlign = "center";
          c.textBaseline = "middle";
          c.fillText(place, x + 10, y + 11);
        });
      }
      const feet = y - (winner ? round(abs(sin(t * 3.4)) * 3) : 0);
      disc(c, x + 10, feet - 17, 5);
      box(c, x + 5, feet - 11, 10, 11, 3);
      if (winner) {
        line(c, [[x + 6, feet - 8], [x, feet - 18]], 3);
        line(c, [[x + 14, feet - 8], [x + 20, feet - 18]], 3);
      }
    }
  },
  inside(c, t) {
    const scores = [0, 1, 2, 3].map((i) => 4 + round(10 * abs(sin(t * 0.8 + i * 1.7))));
    scores.sort((a, b) => b - a).forEach((score, i) => box(c, 39, 44 + i * 8, score, 4));

    disc(c, 22, 66, 8);
    cut(c, () => disc(c, 22, 66, 6));
    line(c, [[22, 66], [22 + sin(t * 2) * 5, 66 - cos(t * 2) * 5]], 1.8);

    for (let i = 0; i < 6; i++) {
      const x = 62 + (i % 3) * 6;
      const y = 64 + floor(i / 3) * 7;
      box(c, x, y, 4, 4);
      if (floor(t * 1.6) % 6 !== i) cut(c, () => box(c, x + 1, y + 1, 2, 2));
    }
  },
};

/** A container ship, with three submarines that work under it. */
const ship: Picture = {
  outside(c, t) {
    c.save();
    c.translate(7 + sway(t, 3, 0.5), sway(t, 1, 1.7));
    [3, 4, 4, 3, 4].forEach((stack, i) => {
      for (let k = 0; k < stack; k++) {
        tint(c, [1, 0.45, 0.72][(i * 2 + k) % 3], () => box(c, 8 + i * 9, 23 - k * 7, 8, 6));
      }
    });
    box(c, 56, 9, 9, 21);
    cut(c, () => box(c, 57, 12, 6, 2));
    box(c, 59, 2, 2, 7);
    polygon(c, [[1, 30], [73, 30], [64, 47], [10, 47]]);
    c.restore();
  },
  inside(c, t) {
    const submarines = [
      { x: 24, y: 62, heading: 1, start: 0 },
      { x: 66, y: 60, heading: -1, start: 2 },
      { x: 46, y: 75, heading: 1, start: 4 },
    ];
    for (const { heading, start, ...home } of submarines) {
      const x = home.x + sway(t, 9, 0.6, start);
      const y = home.y + sway(t, 1, 1.3, start);
      const facing = cos(t * 0.6 + start) * heading >= 0 ? 1 : -1;
      c.save();
      c.translate(x, y);
      c.scale(facing, 1);
      ellipse(c, 0, 0, 10, 5);
      box(c, -3, -8, 6, 4);
      box(c, 0, -11, 1, 4);
      box(c, 0, -11, 4, 1);
      polygon(c, [[-8, 0], [-14, -5], [-14, 5]]);
      cut(c, () => {
        box(c, 3, -2, 3, 3);
        box(c, -2, -2, 3, 3);
      });
      c.restore();
      for (let i = 0; i < 3; i++) {
        const rise = (t * 0.45 + i / 3 + start) % 1;
        const bubble = rise > 0.6 ? 1 : 2;
        box(c, round(x - 17 * facing + sin(rise * 9) * 1.5), round(y - rise * 15), bubble, bubble);
      }
    }
  },
};

/** Small pixel letters, seven high, for what the speech model thinks it heard. */
const alphabet: Record<string, string[]> = {
  a: ["", "", "0110", "0001", "0111", "1001", "0111"],
  b: ["1000", "1000", "1110", "1001", "1001", "1001", "1110"],
  h: ["1000", "1000", "1110", "1001", "1001", "1001", "1001"],
  m: ["", "", "11110", "10101", "10101", "10101", "10101"],
  n: ["", "", "1110", "1001", "1001", "1001", "1001"],
  r: ["", "", "101", "110", "100", "100", "100"],
  t: ["010", "010", "111", "010", "010", "010", "011"],
  u: ["", "", "1001", "1001", "1001", "1001", "0111"],
  w: ["", "", "10101", "10101", "10101", "10101", "01010"],
  " ": ["00"],
};

function write(c: Canvas, text: string, left: number, top: number) {
  let x = left;
  for (const letter of text) {
    const rows = alphabet[letter];
    rows.forEach((row, y) => {
      for (let i = 0; i < row.length; i++) if (row[i] === "1") c.fillRect(x + i, top + y, 1, 1);
    });
    x += Math.max(...rows.map((row) => row.length)) + 1;
  }
}

/** "Thank you" in Sundanese and in Javanese, each between two things it could be mistaken for. */
const heard = [
  { guesses: ["atur nuhun", "hatur nuhun", "hatur nuun"], right: 1 },
  { guesses: ["matur nuun", "batur nuwun", "matur nuwun"], right: 2 },
];
const HEARING = 5.6;

/** A microphone on a box. Inside the box, the language model picks the right guess. */
const microphone: Picture = {
  outside(c, t, outline) {
    const now = t % HEARING;
    const loud = 1 - smooth((now - 1.7) / 0.4) * 0.86 + smooth((now - 5.2) / 0.4) * 0.86;
    for (let i = 0; i < 5; i++) {
      const wave = abs(sin(now * 6.1 - i * 1.1) * sin(now * 2.7 - i * 0.6 + 1));
      const height = 3 + 2 * round(loud * (13 - i * 1.6) * wave);
      for (const x of [24 - i * 5, 63 + i * 5]) box(c, x, 18 - (height - 1) / 2, 3, height);
    }

    box(c, 36, 2, 18, 29, 9);
    cut(c, () => {
      for (const y of [8, 12, 16]) box(c, 39, y, 12, 1);
      box(c, 36, 21, 18, 1);
    });
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(31.5, 17);
    c.lineTo(31.5, 22);
    c.arc(45, 22, 13.5, Math.PI, 0, true);
    c.lineTo(58.5, 17);
    c.stroke();
    box(c, 43, 35, 4, 8);

    box(c, 8, 41, 74, 39, 4);
    if (outline) return;
    const { guesses, right } = heard[floor(t / HEARING) % heard.length];
    const typed = ceil(clamp((now - 3.1) / 0.7) * guesses[right].length);
    cut(c, () => box(c, 13, 47, 64, 27, 1));
    write(c, guesses[right].slice(0, typed), 19, 57);
  },
  inside(c, t) {
    const now = t % HEARING;
    const { guesses, right } = heard[floor(t / HEARING) % heard.length];
    const picked = now < 2.1 ? -1 : now < 3.1 ? floor((now - 2.1) * 6) % 3 : right;
    guesses.forEach((guess, i) => {
      const y = 47 + i * 10;
      const typed = guess.slice(0, ceil(clamp((now - 0.35 - i * 0.12) / 1.3) * guess.length));
      if (i === picked) {
        box(c, 13, y, 64, 11);
        cut(c, () => write(c, typed, 18, y + 2));
      } else {
        write(c, typed, 18, y + 2);
      }
    });
  },
};

/** Where the satellite looks. */
const satelliteAt = (t: number) => 45 + sway(t, 19, 0.7);

/** A satellite that scans a row of trees, and the height lines of the ground under them. */
const land: Picture = {
  outside(c, t, outline) {
    const x = satelliteAt(t);
    const y = 10 + sway(t, 1, 1.4);
    tint(c, 0.2, () => polygon(c, [[x, y + 4], [x - 16, 42], [x + 16, 42]]));

    const trees = [[6, 10], [15, 15], [24, 9], [33, 13], [42, 9], [51, 16], [60, 11], [69, 14], [78, 9], [86, 13]];
    for (const [middle, height] of trees) {
      const tree = () => {
        const half = height * 0.42;
        polygon(c, [[middle, 40 - height], [middle - half, 41], [middle + half, 41]]);
      };
      cut(c, tree);
      tint(c, abs(middle - x) < 16 ? 1 : 0.45, tree);
      box(c, middle - 1, 41, 2, 4);
    }

    if (!outline) box(c, 0, 45, 90, 2);
    box(c, x - 5, y - 5, 10, 9);
    box(c, x - 24, y - 1, 48, 1);
    for (const panel of [x - 24, x + 8]) {
      box(c, panel, y - 4, 16, 7);
      cut(c, () => {
        for (const gap of [5, 10]) box(c, panel + gap, y - 4, 1, 7);
      });
    }
  },
  inside(c, t) {
    const x = satelliteAt(t);
    for (let layer = 0; layer < 6; layer++) {
      const depth = 52 + layer * 5.6;
      for (let u = 0; u < 90; u++) {
        const hills = sin(u * 0.07 + layer * 0.5 + 0.6) * (4.6 - layer * 0.4) + sin(u * 0.17 + layer);
        const scanned = abs(u - x) < 16 + layer * 1.4;
        box(c, u, round(depth + hills) - (scanned ? 1 : 0), 1, scanned ? 3 : 1);
      }
    }
  },
};

/** A graduation cap in the air, over a conveyor belt that only lets checked boxes through. */
const cap: Picture = {
  outside(c, t) {
    const y = 25 - round(abs(sin(t * 1.5)) * 5);
    tint(c, 0.45, () => {
      c.beginPath();
      c.moveTo(28, y + 2);
      c.lineTo(28, y + 17);
      c.quadraticCurveTo(45, y + 25, 62, y + 17);
      c.lineTo(62, y + 2);
      c.fill();
    });
    cut(c, () => line(c, [[11, y + 1.4], [45, y + 15.6], [79, y + 1.4]], 3.8));
    polygon(c, [[45, y - 14], [79, y], [45, y + 14], [11, y]]);
    cut(c, () => line(c, [[45, y], [70, y + 4]], 2));

    const tassel = sway(t, 3, 1.5, 0.6);
    line(c, [[70, y + 3], [70 + tassel * 0.4, y + 11], [70 + tassel, y + 18]], 2);
    box(c, 68 + tassel, y + 17, 5, 8);
  },
  inside(c, t) {
    box(c, 3, 68, 84, 11, 5.5);
    cut(c, () => box(c, 5, 70, 80, 7, 3.5));
    for (let i = 0; i < 7; i++) {
      const x = 9.5 + i * 12;
      disc(c, x, 73.5, 2.6);
      cut(c, () => box(c, x - 0.5 + round(cos(t * 3) * 1.2), 73 + round(sin(t * 3) * 1.2), 1, 1));
    }
    for (let i = 0; i < 5; i++) {
      const x = ((round(t * 10) + i * 23) % 115) - 14;
      const checked = x > 40;
      box(c, x, 56, 12, 12);
      cut(c, () => {
        if (checked) line(c, [[x + 2.5, 62], [x + 5, 65], [x + 9.5, 59]], 1.9);
        else box(c, x + 1, 57, 10, 11);
      });
    }
    cut(c, () => box(c, 36, 48, 18, 20));
    box(c, 36, 48, 18, 20, 2);
    cut(c, () => box(c, 38, 50, 14, 18));
    box(c, 39, 52 + round((sin(t * 4) * 0.5 + 0.5) * 13), 12, 1);
  },
};

export const pictures: Record<(typeof projects)[number]["picture"], Picture> = {
  podium,
  ship,
  microphone,
  land,
  cap,
};
