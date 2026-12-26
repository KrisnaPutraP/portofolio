import { context2d } from "@/lib/canvas";
import { easeInOut, noise } from "@/lib/math";
import { everyFrame, watchReducedMotion } from "@/lib/motion";
import { drawCharacter } from "./character";
import { lengthAt, NARROWEST, widthFor } from "./letters";
import { drawSatellite } from "./satellite";
import { scenes, type Letter, type Moment, type Picture, type Spot } from "./scenes";
import { shapes, type Word } from "./words";

/** The elements that the stage moves and draws on. They are marked with data-part in opening.tsx. */
function findParts(root: HTMLElement) {
  const find = <T extends HTMLElement>(name: string) => {
    const element = root.querySelector<T>(`[data-part="${name}"]`);
    if (!element) throw new Error(`The opening has no ${name}`);
    return element;
  };
  return {
    flood: find<HTMLCanvasElement>("flood"),
    room: find("room"),
    word: find("word"),
    blocks: find<HTMLCanvasElement>("blocks"),
    frame: find("frame"),
    score: find("score"),
    screens: find("screens"),
    satellite: find<HTMLCanvasElement>("satellite"),
    railAbove: find("rail-above"),
    railBelow: find("rail-below"),
    character: find<HTMLCanvasElement>("character"),
    captions: find("captions"),
  };
}

/** The finished pose of a scene, for people who asked for less motion. */
const FINISHED = 99;

/** Seconds at the end of a scene in which things leave again. */
const LEAVE = 0.35;

// These three repeat numbers from opening.module.css
const PHONE_WIDTH = 600;
const LINE_HEIGHT = 0.8;
const CHARACTER_ROWS = 84;

/** Plays one word at a time. React shows the words and captions, and this moves them. */
export class Stage {
  private readonly parts;
  private word: Word = "krisna";
  private color = "";
  private lastColor = "";
  private letters: HTMLElement[] = [];
  private lines: HTMLElement[] = [];
  private spots: Spot[] = [];
  private lowResolution: [x: number, y: number, ink: number][][] = [];
  private lowResolutionShown = "";

  /** The stylesheet decides how big everything is. `measure` reads it back, and adds how wide the letters should be. */
  private layout = {
    windowWidth: 0,
    phone: false,
    twoLines: false,
    size: 1,
    row: 1,
    widths: [NARROWEST, NARROWEST],
    room: { x: 0, y: 0, width: 0, height: 0 },
    wordTop: 0,
    pixel: 1,
  };

  /** Seconds into the word, seconds since the page opened, and how far the new color has spread. */
  private t = 0;
  private age = 0;
  private spread = 1;
  private floodDone = "";

  private still = false;
  private paused = false;
  private waiting = false;
  private visible = true;
  private readonly cleanUp: (() => void)[] = [];
  private stopFrames = () => {};

  constructor(
    private readonly root: HTMLElement,
    private readonly onEnd: () => void,
    private readonly onProgress: (progress: number) => void,
  ) {
    this.parts = findParts(root);
    const resized = new ResizeObserver(() => this.measure());
    [root, this.parts.room, this.parts.captions].forEach((element) => resized.observe(element));
    const seen = new IntersectionObserver((entries) => {
      this.visible = entries[entries.length - 1].isIntersecting;
    });
    seen.observe(root);
    const stopWatching = watchReducedMotion((reduced) => {
      this.still = reduced;
      this.stopFrames();
      if (reduced) {
        this.age = FINISHED;
        this.finish();
      } else {
        if (this.t === FINISHED) this.t = 0;
        this.stopFrames = everyFrame((seconds) => {
          if (this.visible && !this.paused) this.move(seconds);
        });
      }
    });
    this.cleanUp.push(
      () => resized.disconnect(),
      () => seen.disconnect(),
      stopWatching,
      () => this.stopFrames(),
    );
    // Letters have another width once the font is there
    document.fonts.ready.then(() => this.measure());
  }

  destroy() {
    this.cleanUp.forEach((stop) => stop());
  }

  /** Starts a word from the beginning. Its letters must be on the page already. */
  show(word: Word, color: string) {
    this.word = word;
    this.lastColor = this.color || color;
    this.spread = this.color && !this.still ? 0 : 1;
    this.color = color;
    this.letters = [...this.parts.word.querySelectorAll<HTMLElement>("[data-letter]")];
    this.lines = [...this.parts.word.querySelectorAll<HTMLElement>("[data-line]")];
    this.t = 0;
    this.measure();
    if (this.still) this.finish();
  }

  pause(paused: boolean) {
    this.paused = paused;
  }

  /** Stays at this word, for as long as somebody is reading or about to press its link. */
  wait(waiting: boolean) {
    this.waiting = waiting;
  }

  private finish() {
    this.t = FINISHED;
    this.spread = 1;
    this.draw();
  }

  private move(seconds: number) {
    const { stay } = shapes[this.word];
    this.t += seconds;
    this.age += seconds;
    this.spread = Math.min(1, this.spread + seconds / 0.45);
    if (this.waiting) this.t = Math.min(this.t, stay - LEAVE);
    if (this.t > stay) this.onEnd();
    else this.draw();
  }

  private measure() {
    const { room, word, character } = this.parts;
    const { length, parts } = shapes[this.word];
    const windowWidth = this.root.clientWidth;
    if (!windowWidth || !this.letters.length) return;
    const phone = windowWidth <= PHONE_WIDTH;
    const twoLines = phone && parts !== undefined;
    const size = parseFloat(getComputedStyle(word).fontSize);
    const row = room.clientWidth / size;
    this.layout = {
      windowWidth,
      phone,
      twoLines,
      size,
      row,
      widths: twoLines ? parts.map((part) => widthFor(part.length, row)) : Array(2).fill(widthFor(length, row)),
      room: { x: room.offsetLeft, y: room.offsetTop, width: room.clientWidth, height: room.clientHeight },
      wordTop: word.offsetTop,
      pixel: character.clientHeight / CHARACTER_ROWS,
    };
    this.spots = this.findSpots();
    this.lowResolution = [];
    this.draw();
  }

  /** Where every letter stands while nothing moves it. */
  private findSpots(): Spot[] {
    const { twoLines, size, widths } = this.layout;
    const { parts } = shapes[this.word];
    const height = twoLines ? LINE_HEIGHT : 1;
    this.lines.forEach((line, i) => {
      line.style.transform = twoLines && parts ? `translateX(${-lengthAt(parts[i].indent, widths[i])}em)` : "none";
    });
    this.letters.forEach((letter, i) => {
      letter.style.fontSize = "";
      letter.style.fontVariationSettings = `'wdth' ${widths[this.lineOf(i)]}, 'wght' 900`;
    });
    return this.letters.map((letter, i) => {
      const line = this.lines[this.lineOf(i)];
      const indent = twoLines && parts ? lengthAt(parts[this.lineOf(i)].indent, widths[this.lineOf(i)]) * size : 0;
      return {
        left: line.offsetLeft + letter.offsetLeft - indent,
        width: letter.offsetWidth,
        // The font reserves 1.09 em above the baseline and 0.39 em below it
        baseline: line.offsetTop + ((height - 1.48) / 2 + 1.09) * size,
      };
    });
  }

  private lineOf(letter: number) {
    const { parts } = shapes[this.word];
    return parts && letter >= parts[0].text.length ? 1 : 0;
  }

  private draw() {
    if (!this.spots.length) return;
    const { windowWidth, phone, twoLines, size, row, widths, room, wordTop, pixel } = this.layout;
    const shape = shapes[this.word];
    const picture: Picture = {
      letters: this.letters.map((_, i) => ({
        x: 0,
        y: 0,
        turn: 0,
        width: widths[this.lineOf(i)],
        weight: 900,
        size: 1,
        flip: 1,
        outlined: false,
        hidden: false,
      })),
      left: twoLines ? 0 : lengthAt(shape.indent, widths[0]),
      top: shape.shift[twoLines ? 1 : 0],
      character: { duck: 0, hop: 0, glint: false, props: [] },
    };
    const moment: Moment = {
      t: this.t,
      age: this.age,
      still: this.t === FINISHED,
      leaving: this.t === FINISHED ? 0 : easeInOut((this.t - shape.stay + LEAVE) / 0.3),
      phone,
      twoLines,
      secondLine: shape.parts?.[0].text.length ?? Infinity,
      size,
      row,
      pixel,
      room,
      wordTop,
      windowWidth,
      length: shape.length,
      indent: shape.indent,
      width: widths[0],
      spots: this.spots,
    };
    scenes[this.word](moment, picture);

    this.drawWord(picture);
    this.drawExtras(picture);
    this.drawBlocks(picture);
    this.drawSatellite(picture);
    this.drawFlood(picture);
    drawCharacter(this.parts.character, picture.character, {
      age: this.age,
      pixel,
      left: phone ? "center" : room.x,
    });
    this.onProgress(Math.min(1, this.t / shape.stay));
  }

  private drawWord({ letters, left, top }: Picture) {
    const outline = this.layout.phone ? 6 : 10;
    this.parts.word.style.transform = `translate(${-left}em, ${top}em)`;
    letters.forEach((letter: Letter, i) => {
      const { style } = this.letters[i];
      style.transform = `translate(${letter.x}em, ${letter.y}em) rotate(${letter.turn}deg) scaleY(${letter.flip})`;
      style.fontVariationSettings = `'wdth' ${letter.width.toFixed(1)}, 'wght' ${Math.round(letter.weight)}`;
      style.fontSize = letter.size === 1 ? "" : `${Math.max(0.001, letter.size)}em`;
      style.opacity = letter.hidden ? "0" : "1";
      style.color = letter.outlined ? this.color : "";
      style.webkitTextStroke = letter.outlined ? `${outline}px #000000` : "";
    });
  }

  private drawExtras({ rails, score, screens, frame }: Picture) {
    const { railAbove, railBelow } = this.parts;
    for (const [rail, top] of [[railAbove, rails?.above], [railBelow, rails?.below]] as const) {
      rail.hidden = !rails;
      if (!rails) continue;
      rail.style.top = `${top}px`;
      rail.style.height = `${rails.thickness}px`;
      rail.style.transform = `scaleX(${rails.drawn})`;
    }
    const { score: dot, screens: row, frame: box } = this.parts;
    dot.hidden = !score;
    if (score) {
      dot.style.left = `${score.x}em`;
      dot.style.top = `${score.y}em`;
      dot.style.transform = `scale(${score.scale})`;
      dot.dataset.on = String(score.on);
      dot.firstElementChild!.textContent = score.on ? String(score.value) : "";
    }
    row.hidden = !screens;
    if (screens) {
      const { x, y, width, height } = screens.box;
      Object.assign(row.style, { left: `${x}px`, top: `${y}px`, width: `${width}px`, height: `${height}px` });
      [...row.children].forEach((screen, i) => {
        (screen as HTMLElement).hidden = i >= screens.count;
        (screen as HTMLElement).style.transform = `scaleY(${screens.raised})`;
        screen.firstElementChild!.textContent = String(screens.value);
      });
    }
    box.hidden = !frame;
    if (frame) {
      const { x, y, width, height } = frame;
      Object.assign(box.style, { left: `${x}px`, top: `${y}px`, width: `${width}px`, height: `${height}px` });
    }
  }

  /** The letters that are not sharp yet, as a picture with far too few pixels: twelve for the height of the type. */
  private drawBlocks({ blurry, left }: Picture) {
    const canvas = this.parts.blocks;
    canvas.hidden = !blurry?.length;
    if (!blurry?.length) return;
    const { size, room } = this.layout;
    const cell = size / 12;
    // The blocks stand on the baseline
    const { baseline } = this.spots[0];
    const top = baseline - Math.ceil(baseline / cell) * cell;
    const columns = Math.ceil(room.width / cell) + 2;
    const rows = Math.ceil((this.spots[this.spots.length - 1].baseline - top) / cell) + 1;

    if (!this.lowResolution.length) {
      this.lowResolution = this.reduce(columns, rows, cell, left * size, top);
      this.lowResolutionShown = "";
      canvas.width = columns;
      canvas.height = rows;
      canvas.style.left = `${left * size}px`;
      canvas.style.top = `${top}px`;
      canvas.style.width = `${columns * cell}px`;
      canvas.style.height = `${rows * cell}px`;
    }
    if (this.lowResolutionShown === String(blurry)) return;
    this.lowResolutionShown = String(blurry);
    const g = context2d(canvas);
    g.clearRect(0, 0, columns, rows);
    g.fillStyle = "#000000";
    for (const letter of blurry) {
      for (const [x, y, ink] of this.lowResolution[letter]) {
        g.globalAlpha = ink;
        g.fillRect(x, y, 1, 1);
      }
    }
  }

  /** It flies over the whole window, so its canvas is wider than the word and has another corner. */
  private drawSatellite({ satellite, left, top }: Picture) {
    const canvas = this.parts.satellite;
    canvas.hidden = !satellite;
    if (!satellite) return;
    const { size, wordTop } = this.layout;
    const x = -left * size - canvas.offsetLeft;
    const y = wordTop + top * size - canvas.offsetTop;
    const { target } = satellite;
    drawSatellite(canvas, {
      ...satellite,
      x: satellite.x + x,
      y: satellite.y + y,
      target: target && { left: target.left + x, right: target.right + x, bottom: target.bottom + y },
    });
  }

  /** Draws every letter six times too big and counts how much ink ends up in each cell. */
  private reduce(columns: number, rows: number, cell: number, left: number, top: number) {
    const detail = 6;
    const canvas = document.createElement("canvas");
    canvas.width = columns * detail;
    canvas.height = rows * detail;
    const g = context2d(canvas, { willReadFrequently: true });
    g.font = `900 60px ${getComputedStyle(this.parts.word).fontFamily}`;
    const toCanvas = detail / cell;
    return [...this.word].map((letter, i) => {
      const { left: x, width, baseline } = this.spots[i];
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, canvas.width, canvas.height);
      const stretch = ((width + 0.02 * this.layout.size) * toCanvas) / g.measureText(letter).width;
      g.setTransform(stretch, 0, 0, (12 * detail) / 60, (x - left) * toCanvas, (baseline - top) * toCanvas);
      g.fillText(letter, 0, 0);
      const { data } = g.getImageData(0, 0, canvas.width, canvas.height);
      const pixels: [number, number, number][] = [];
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < columns; x++) {
          let sum = 0;
          for (let i = 0; i < detail * detail; i++) {
            const row = y * detail + Math.floor(i / detail);
            sum += data[(row * canvas.width + x * detail + (i % detail)) * 4 + 3];
          }
          const ink = Math.round((sum / (255 * detail * detail)) * 4) / 4;
          if (ink > 0) pixels.push([x, y, ink]);
        }
      }
      return pixels;
    });
  }

  /** The next color spreads out from Krisna in square blocks. A new score sends a lighter ring through them. */
  private drawFlood({ ring }: Picture) {
    const canvas = this.parts.flood;
    const { windowWidth, phone } = this.layout;
    const height = this.root.clientHeight;
    const columns = Math.max(1, Math.round(windowWidth / 48));
    const rows = Math.max(1, Math.round(height / 48));
    const resized = canvas.width !== columns || canvas.height !== rows;
    if (!resized && !ring && this.floodDone === this.color) return;
    if (resized) {
      canvas.width = columns;
      canvas.height = rows;
    }
    const g = context2d(canvas);
    const startX = phone ? 0.5 : 0.17;
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < columns; x++) {
        const distance = Math.hypot(x / columns - startX, (y / rows - 0.8) * 0.6) / 0.95;
        const reached = this.spread >= 1 || this.spread > distance * 0.72 + noise(x, y) * 0.28;
        const middleX = ((x + 0.5) * windowWidth) / columns;
        const middleY = ((y + 0.5) * height) / rows;
        const onRing = ring && Math.abs(Math.hypot(middleX - ring.x, middleY - ring.y) - ring.radius) < 34;
        g.fillStyle = !reached ? this.lastColor : onRing ? "#ffefa8" : this.color;
        g.fillRect(x, y, 1, 1);
      }
    }
    this.floodDone = this.spread >= 1 && !ring ? this.color : "";
  }
}

