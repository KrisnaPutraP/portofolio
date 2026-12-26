import { clamp, easeInOut, easeOut, noise, smooth, zigzag } from "@/lib/math";
import type { CharacterPose, Prop } from "./character";
import { lengthAt, NARROWEST, widthFor, type AtWidths } from "./letters";
import { SATELLITE_HEIGHT, type SatellitePose } from "./satellite";
import { inkOf, nickname, type Word } from "./words";

/** One letter of the word. Lengths are in em, so they grow with the word. */
export interface Letter {
  x: number;
  y: number;
  /** Degrees. */
  turn: number;
  /** The font's width and weight axes. */
  width: number;
  weight: number;
  /** 1 is as big as the rest. */
  size: number;
  /** 1 is upright, 0 is flat. */
  flip: number;
  outlined: boolean;
  hidden: boolean;
}

/** Where a letter stands, in px from the left and top of the word. */
export interface Spot {
  left: number;
  width: number;
  baseline: number;
}

export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Everything a scene may want to know. */
export interface Moment {
  /** Seconds since the word appeared, and since the page opened. */
  t: number;
  age: number;
  /** For people who asked for less motion: only the finished picture. */
  still: boolean;
  /** 0 for most of the scene, then up to 1 while things leave. */
  leaving: number;
  phone: boolean;
  /** The word is broken in two lines, and the second one starts at this letter. */
  twoLines: boolean;
  secondLine: number;
  /** The font size in px, and the row it has to fill in em. */
  size: number;
  row: number;
  /** One pixel of the drawings, in px. */
  pixel: number;
  /** The space for the word, in px. `x` and `y` are where it starts in the window. */
  room: Box;
  /** Where the word starts, in px from the top of its space. */
  wordTop: number;
  windowWidth: number;
  /** The word's own measurements. */
  length: AtWidths;
  indent: AtWidths;
  /** The width that makes the letters fill the row. */
  width: number;
  spots: Spot[];
}

/** What a scene draws. It starts out as the plain word with Krisna under it. */
export interface Picture {
  letters: Letter[];
  /** Moves the whole word, in em. */
  left: number;
  top: number;
  character: CharacterPose;
  /** Two lines across, one above and one below the word. */
  rails?: { drawn: number; above: number; below: number; thickness: number };
  /** The dot of the i. */
  score?: { x: number; y: number; on: boolean; value: number; scale: number };
  /** More screens next to the word, with the same score on them. */
  screens?: { box: Box; count: number; raised: number; value: number };
  /** A ring that spreads through the background. */
  ring?: { x: number; y: number; radius: number };
  /** A white frame around part of the word. */
  frame?: Box;
  /** These letters are still blocks. */
  blurry?: number[];
  satellite?: SatellitePose;
}

type Scene = (moment: Moment, picture: Picture) => void;

/** How far above the space for the word something may fly, in px. */
const HIGHEST = -14;

/** Lifts something from below the window, and lowers it again at the end. */
const raise = ({ t, leaving }: Moment, start: number, height: number) =>
  Math.round(height * (1 - easeInOut((t - start) / 0.4) + leaving));

/** Drops something on his head. On a phone it comes from the side, because there are words above him. */
function putOn(name: Prop["name"], { t, leaving, phone }: Moment, start: number): Prop[] {
  const fall = clamp((t - start) / 0.45);
  if (fall <= 0) return [];
  return [
    phone
      ? { name, x: Math.round(36 * (1 - easeOut(fall) + leaving)), y: 0, worn: true }
      : { name, x: 0, y: Math.round(-30 * (1 - fall * fall) - 40 * leaving), worn: true },
  ];
}

/** "na" folds away for a moment, so that the name becomes "kris". */
const krisna: Scene = ({ t, age, twoLines, row, width, indent }, picture) => {
  const { letters, character } = picture;
  const na = 1 - easeInOut((t - 2.1) / 0.5) + easeInOut((t - 4.1) / 0.5);
  letters[4].size = letters[5].size = na;
  if (twoLines) {
    picture.top += 0.38 * (1 - na);
  } else {
    const short = lengthAt(nickname.length, width);
    const stretched = widthFor(nickname.length, row - na * (row - short));
    letters.slice(0, 4).forEach((letter) => (letter.width = stretched));
  }
  // The page arrives with narrow letters, and they stretch out from there
  const opened = easeOut(age / 0.9);
  letters.forEach((letter) => (letter.width = NARROWEST + (letter.width - NARROWEST) * opened));
  if (!twoLines) picture.left = lengthAt(indent, letters[0].width);
  character.duck = Math.round((1 - na) * 15);
};

/** Every new score spreads out from the dot of the i. The phone in his hand shows it at the same moment. */
const live: Scene = (moment, picture) => {
  const { t, size, width, length, indent, spots, room, windowWidth } = moment;
  const { letters, character } = picture;
  const scores = [1.1, 2, 2.9, 3.8];
  const value = scores.filter((at) => t >= at).length;
  const since = t - (scores[value - 1] ?? -9);
  const beat = Math.max(0, 1 - since / 0.3);
  const speed = Math.max(windowWidth, 900) * 1.25;

  // Four letters cannot fill a low and wide window. A bit of space goes between them, and more becomes screens
  const height = 0.736 * size;
  const wordEnd = lengthAt(length, width) * size;
  const spare = room.width - wordEnd;
  const gap = 0.09 * size;
  if (spare - gap > 0.35 * height) {
    const box = { x: wordEnd + gap, y: spots[0].baseline - height, width: spare - gap, height };
    const count = clamp(Math.round(box.width / (1.05 * height)), 1, 3);
    const raised = easeInOut((t - 0.3) / 0.4) - moment.leaving;
    picture.screens = { box: { ...box, x: box.x + picture.left * size }, count, raised, value };
  } else {
    letters.forEach((letter, i) => (letter.x = (Math.max(0, spare) / size / (letters.length - 1)) * i));
  }

  const start = spots[1].left / size + letters[1].x + lengthAt(indent, width);
  const dot = (start + 0.138) * size;
  letters.forEach((letter, i) => {
    const middle = spots[i].left + letter.x * size + spots[i].width / 2;
    const passing = clamp((since - Math.abs(middle - dot) / speed) / 0.22);
    letter.y = -0.035 * Math.sin(Math.PI * passing);
  });
  picture.score = {
    x: start,
    y: spots[1].baseline / size - 0.736 + letters[1].y,
    on: t > 0.5,
    value,
    scale: 1 + 0.16 * beat * beat,
  };
  if (since < 1.1) {
    picture.ring = {
      x: room.x + dot - picture.left * size,
      y: room.y + room.height / 2 - 0.3 * size,
      radius: since * speed,
    };
  }
  const y = raise(moment, 0.35, 46);
  character.props.push({ name: "phone", x: 0, y, score: value }, { name: "fist", x: 0, y });
  character.hop = since > 0.2 && since < 0.34 ? 1 : 0;
};

/** The letters wander off, but only as far as the rails let them. */
const guardrails: Scene = (moment, picture) => {
  const { t, phone, twoLines, secondLine, size, room } = moment;
  const thickness = phone ? 8 : 14;
  const word = twoLines ? 0.77 : 0.48;
  const free = clamp((room.height / 2 - thickness - 4) / size - word, 0.05, twoLines ? 0.2 : 0.26);
  const loose = easeInOut((t - 0.55) / 0.5) * (1 - easeInOut((t - 2.5) / 0.9));

  picture.letters.forEach((letter, i) => {
    const drift = zigzag(noise(i, 5) + t * (0.55 + 0.5 * noise(i, 6)));
    // On two lines, each line only moves away from the other one
    letter.y = free * loose * (twoLines ? Math.abs(drift) * (i < secondLine ? -1 : 1) : drift);
    letter.turn = 9 * loose * Math.sin(t * 3 + i * 2.1);
  });
  const reach = (word + free) * size + 3;
  picture.rails = {
    drawn: easeInOut((t - 0.1) / 0.5),
    above: room.height / 2 - reach - thickness,
    below: room.height / 2 + reach,
    thickness,
  };
  picture.character.props.push({ name: "fist", x: 0, y: raise(moment, 3.35, 24) });
};

/** Every step corrects all the letters a little, until they are right. */
const fineTune: Scene = (moment, picture) => {
  const { t } = moment;
  const beat = 0.42;
  const progress = Math.max(0, (t - 0.45) / beat);
  const step = Math.floor(progress);
  const before = 0.58 ** step;
  const after = 0.58 ** (step + 1);
  const error = t > 4.2 ? 0 : before + (after - before) * easeInOut((progress - step) / 0.55);

  picture.letters.forEach((letter, i) => {
    letter.weight = 900 - error * (220 + 580 * noise(i, 1));
    letter.width = Math.max(50, letter.width + error * (noise(i, 2) - 0.4) * 70);
    letter.y = error * (noise(i, 3) - 0.5) * 0.3;
    letter.turn = error * (noise(i, 4) - 0.5) * 30;
  });
  picture.character.props.push(...putOn("headphones", moment, 0.25));
  if (t > 0.7 && t < 4.6) picture.character.nod = step % 2;
};

/** Blocks at first. A satellite flies over and looks at one letter after the other, and that makes them sharp. */
const detect: Scene = ({ t, still, twoLines, phone, size, pixel, room, wordTop, spots }, picture) => {
  const { letters, character } = picture;
  const count = letters.length;
  const last = count - 1;
  const margin = Math.max(9, 0.035 * size);

  const around = (i: number): Box => {
    const { height, left, right } = inkOf["detect"[i]];
    const before = lengthAt(left, letters[i].width) * size;
    const after = lengthAt(right, letters[i].width) * size;
    return {
      x: spots[i].left + before - margin,
      y: spots[i].baseline - height * size - margin,
      width: spots[i].width + 0.02 * size - before - after + 2 * margin,
      height: height * size + 2 * margin,
    };
  };
  const top = around(0).y;
  const everything: Box = {
    x: picture.left * size - margin * 1.5,
    y: top - margin * 0.5,
    width: room.width + margin * 3,
    height: spots[last].baseline + margin * 2 - top,
  };
  if (still) {
    picture.blurry = [];
    picture.frame = everything;
    return;
  }

  // Where it is, counted in letters. On two lines it comes back along the second one
  const order = twoLines ? [0, 1, 5, 4, 3, 2] : [0, 1, 2, 3, 4, 5];
  const flown = (t - 1) / 0.4;
  const middle = (i: number) => spots[order[i]].left + spots[order[i]].width / 2;
  const from = clamp(Math.floor(flown), 0, last - 1);
  // It arrives and leaves at the speed it has over the first and last letters
  const x = middle(from) + (middle(from + 1) - middle(from)) * (flown - from);
  const cell = pixel * (phone ? 0.8 : 1);
  const height = SATELLITE_HEIGHT * cell;
  // It hides the tops of the tall letters, and never gets as high as the menu
  const above = (i: number) => spots[order[i]].baseline - 0.736 * size - 0.62 * height;
  const line = twoLines ? smooth(flown - 1) : 0;
  const y = Math.max(HIGHEST - wordTop - picture.top * size, above(0) + (above(last) - above(0)) * line);

  // The frame unfolds from the lens, reaches every letter just before the satellite does, and ends up around the word
  const progress = flown - 0.325;
  const current = Math.floor(progress);
  if (progress > -1) {
    const lens: Box = { x, y: y + height, width: 0, height: 0 };
    const start = current < 0 ? lens : current > last ? everything : around(order[current]);
    const end = current + 1 > last ? everything : around(order[current + 1]);
    const moved = easeInOut((progress - current) / 0.55);
    const between = (a: number, b: number) => a + (b - a) * moved;
    picture.frame = {
      x: between(start.x, end.x),
      y: between(start.y, end.y),
      width: between(start.width, end.width),
      height: between(start.height, end.height),
    };
  }

  // A letter gets sharp shortly after the frame reaches it
  const found = progress + 1.2;
  picture.blurry = order.slice(clamp(Math.floor(found), 0, count));
  picture.blurry.forEach((i) => (letters[i].hidden = true));
  if (flown < last + 4) {
    const { frame } = picture;
    const looking = frame && progress < last;
    picture.satellite = {
      x,
      y,
      pixel: cell,
      target: looking ? { left: frame.x, right: frame.x + frame.width, bottom: frame.y + frame.height } : undefined,
    };
  }
  // His glasses catch the light at every letter, and flicker when the word is complete
  if (found > 1 && found < count + 1) character.glint = found % 1 < 0.32;
  else if (progress > count && progress < count + 1.4) character.glint = progress % 0.5 < 0.25;
};

/** One letter after the other flips to the new version. The third lands upside down, goes back, and gets it right the second time. */
const deploy: Scene = (moment, picture) => {
  const { t, still } = moment;
  const flip = (start: number) => {
    const k = clamp((t - start) / 0.32);
    return { over: k >= 0.5, height: k > 0 && k < 1 ? Math.abs(1 - 2 * k) : 1 };
  };

  picture.letters.forEach((letter, i) => {
    let { over, height } = flip([0.5, 0.8, 1.1, 2.75, 3, 3.25][i]);
    if (i === 2 && !still) {
      if (t >= 1.26) letter.turn = 180;
      if (t > 1.42 && t < 1.75) letter.x = Math.sin(t * 60) * 0.012;
      if (t >= 1.75) {
        const back = flip(1.75);
        ({ height } = back);
        over = !back.over;
        if (back.over) letter.turn = 0;
      }
      if (t >= 2.4) {
        ({ over, height } = flip(2.4));
        letter.turn = 0;
      }
    }
    letter.outlined = !over;
    letter.flip = Math.max(0.02, height);
  });
  picture.character.props.push(...putOn("cap", moment, 3.65));
  picture.character.duck = t > 4.08 && t < 4.22 ? 1 : 0;
};

export const scenes: Record<Word, Scene> = { krisna, live, guardrails, "fine-tune": fineTune, detect, deploy };
