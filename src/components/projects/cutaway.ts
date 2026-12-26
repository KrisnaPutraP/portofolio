import { context2d, screenScale, sharpen } from "@/lib/canvas";
import { clamp, easeOut } from "@/lib/math";
import { everyFrame, watchReducedMotion } from "@/lib/motion";
import type { Picture } from "./pictures";
import { addCell, COLUMNS, emptyGrid, isInk, rasterize, ROWS } from "./raster";

/** The row of the picture that sits on the line while nobody drags it. */
const LINE_ROW = 42;
/** How close the line gets to the top and bottom, in px. */
const EDGE = 16;
/** Where the line starts before it rises, in px from the bottom. */
const START = 40;
const RISE = 1.2;
/** The pictures move in whole pixels, so 24 a second look the same as 60. */
const PICTURE_TIME = 1 / 24;

// All pictures take turns with these
const face = emptyGrid();
const outline = emptyGrid();
const inside = emptyGrid();

/**
 * The black line across a project. Above it you see what people see, and below it what is inside.
 * The line rises when the project scrolls into view, and it can be dragged.
 */
export class Cutaway {
  private readonly canvas: HTMLCanvasElement;
  private readonly handle: HTMLElement;
  private readonly list: HTMLElement;

  private position = 0;
  private height = 0;
  /** Seconds since the line started to rise. */
  private rising = Infinity;
  private risen = false;
  private held = false;
  private moved = false;
  private still = false;
  private visible = false;
  private t = 2;
  private sincePicture = 0;

  private readonly cleanUp: (() => void)[] = [];
  private stopFrames = () => {};

  constructor(
    private readonly section: HTMLElement,
    private readonly picture: Picture,
    /** Which edge the picture keeps to when it does not fill its whole space. */
    private readonly side: "left" | "right",
  ) {
    const find = <T extends HTMLElement>(name: string) => section.querySelector<T>(`[data-part="${name}"]`)!;
    this.canvas = find<HTMLCanvasElement>("picture");
    this.handle = find("handle");
    this.list = find("list");

    const resized = new ResizeObserver(() => this.measure());
    [section, this.list].forEach((element) => resized.observe(element));
    const seen = new IntersectionObserver(
      (entries) => {
        const { isIntersecting, intersectionRatio } = entries[entries.length - 1];
        this.visible = isIntersecting;
        this.stopFrames();
        this.stopFrames = isIntersecting && !this.still ? everyFrame((seconds) => this.move(seconds)) : () => {};
        if (intersectionRatio > 0.3 && !this.risen) this.rise();
        else this.paint();
      },
      { threshold: [0, 0.32] },
    );
    seen.observe(section);
    const stopWatching = watchReducedMotion((reduced) => {
      this.still = reduced;
      if (reduced) {
        this.stopFrames();
        this.rise();
      }
      // Being observed again starts or leaves out the frames
      seen.unobserve(section);
      seen.observe(section);
    });

    const listeners = new AbortController();
    const listen = { signal: listeners.signal };
    this.handle.addEventListener("pointerdown", (event) => this.grab(event), listen);
    this.handle.addEventListener("keydown", (event) => this.nudge(event), listen);
    this.cleanUp.push(
      () => resized.disconnect(),
      () => seen.disconnect(),
      stopWatching,
      () => listeners.abort(),
      () => this.stopFrames(),
    );
    document.fonts.ready.then(() => this.measure());
  }

  destroy() {
    this.cleanUp.forEach((stop) => stop());
  }

  /** The stylesheet leaves room for the picture around the top of the list, and that is where the line rests. */
  private get resting() {
    return this.list.offsetTop;
  }

  private get starting() {
    return this.section.offsetHeight - START;
  }

  private rise() {
    this.risen = true;
    this.rising = this.still ? Infinity : 0;
    this.place(this.still ? this.resting : this.starting);
    this.paint();
  }

  private measure() {
    const height = this.section.offsetHeight;
    const before = this.height || height;
    this.height = height;
    if (!this.held) {
      if (this.moved) this.place((this.position * height) / before);
      else this.place(this.risen && this.rising > RISE ? this.resting : this.starting);
    }
    this.paint();
  }

  private place(position: number) {
    this.position = clamp(position, EDGE, this.section.offsetHeight - EDGE);
    this.section.style.setProperty("--line", `${this.position}px`);
    const open = 1 - (this.position - EDGE) / (this.section.offsetHeight - 2 * EDGE);
    this.handle.setAttribute("aria-valuenow", String(Math.round(open * 100)));
  }

  private move(seconds: number) {
    this.t += seconds;
    const rising = this.rising < RISE && !this.held && !this.moved;
    if (rising) {
      this.rising += seconds;
      const from = this.starting;
      this.place(from + (this.resting - from) * easeOut(this.rising / RISE));
    }
    this.sincePicture += seconds;
    if (rising || this.held || this.sincePicture > PICTURE_TIME) this.paint();
  }

  private grab(event: PointerEvent) {
    event.preventDefault();
    this.handle.focus({ preventScroll: true });
    this.handle.setPointerCapture(event.pointerId);
    this.held = this.moved = true;
    const offset = this.position - event.clientY;
    const released = new AbortController();
    const listen = { signal: released.signal };
    const release = () => {
      this.held = false;
      released.abort();
    };
    this.handle.addEventListener(
      "pointermove",
      (moving) => {
        this.place(offset + moving.clientY);
        if (this.still) this.paint();
      },
      listen,
    );
    this.handle.addEventListener("pointerup", release, listen);
    this.handle.addEventListener("pointercancel", release, listen);
  }

  private nudge(event: KeyboardEvent) {
    const targets: Record<string, number> = {
      ArrowUp: this.position - 32,
      ArrowDown: this.position + 32,
      Home: this.section.offsetHeight,
      End: 0,
    };
    if (!(event.key in targets)) return;
    event.preventDefault();
    this.moved = true;
    this.place(targets[event.key]);
    this.paint();
  }

  private paint() {
    const { canvas, picture, t } = this;
    if (!this.visible || !canvas.clientWidth) return;
    this.sincePicture = 0;
    sharpen(canvas);
    const c = context2d(canvas);
    const scale = screenScale();
    const cell = (canvas.clientWidth / COLUMNS) * scale;
    // Whole pixels look sharpest. A picture that fills a phone from edge to edge cannot have them
    const fills = canvas.clientWidth === this.section.clientWidth;
    const size = fills ? cell : Math.max(1, Math.floor(cell + 0.01));
    const left = this.side === "left" ? 0 : canvas.width - COLUMNS * size;
    const top = Math.round(LINE_ROW * (cell - size));
    const lineAt = (this.position - canvas.offsetTop) * scale;
    const firstRowInside = clamp(Math.round((lineAt - top) / size), 0, ROWS);

    rasterize((g, seconds) => picture.outside(g, seconds, false), t, face);
    rasterize((g, seconds) => picture.outside(g, seconds, true), t, outline);
    rasterize((g, seconds) => picture.inside(g, seconds), t, inside);

    const fill = (color: string, from: number, to: number, wanted: (x: number, y: number, i: number) => boolean) => {
      c.fillStyle = color;
      c.beginPath();
      for (let y = from; y < to; y++) {
        for (let x = 0; x < COLUMNS; x++) {
          if (wanted(x, y, y * COLUMNS + x)) addCell(c, x, y, size, left, top);
        }
      }
      c.fill();
    };
    // An edge is where the shape ends, or where two shades of it meet
    const isEdge = (x: number, y: number, i: number) => {
      if (outline[i] <= 0.3) return false;
      const differs = (neighbor: number) => Math.abs(outline[i] - neighbor) > 0.2;
      return (
        differs(x ? outline[i - 1] : 0) ||
        differs(x < COLUMNS - 1 ? outline[i + 1] : 0) ||
        differs(y ? outline[i - COLUMNS] : 0) ||
        differs(y < ROWS - 1 ? outline[i + COLUMNS] : 0)
      );
    };

    c.clearRect(0, 0, canvas.width, canvas.height);
    fill("#000000", 0, firstRowInside, (x, y, i) => isInk(x, y, face[i]));
    fill("#ffffff", firstRowInside, ROWS, (x, y, i) => outline[i] > 0.3);
    fill("#000000", firstRowInside, ROWS, (x, y, i) => isEdge(x, y, i) || isInk(x, y, inside[i]));
  }
}
