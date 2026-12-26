import { addCell, COLUMNS, emptyGrid, isInk, rasterize, ROWS } from "@/components/projects/raster";
import { context2d, sharpen } from "@/lib/canvas";
import { everyFrame, watchReducedMotion } from "@/lib/motion";
import { drawIcon, type Icon } from "./icons";

/** Pixels per second for the edge between the old picture and the new one. */
const SPEED = 170;
const DONE = COLUMNS + ROWS;
/** The pictures move in whole pixels, so 24 a second look the same as 60. */
const PICTURE_TIME = 1 / 24;
/** A moment at which every icon looks finished, for people who asked for less motion. */
const FINISHED = 2.4;

/** The colored panel next to the small projects. A new picture slides over the old one. */
export class Panel {
  private readonly next = emptyGrid();
  private readonly shown = emptyGrid();
  private icon?: Icon;
  private t = 0;
  private edge = DONE;
  private still = false;
  private visible = false;
  private sincePicture = 0;
  private readonly cleanUp: (() => void)[] = [];
  private stopFrames = () => {};

  constructor(private readonly canvas: HTMLCanvasElement) {
    const seen = new IntersectionObserver((entries) => {
      this.visible = entries[entries.length - 1].isIntersecting;
      this.stopFrames();
      this.stopFrames = this.visible && !this.still ? everyFrame((seconds) => this.move(seconds)) : () => {};
      this.paint();
    });
    const resized = new ResizeObserver(() => this.paint());
    resized.observe(canvas);
    const stopWatching = watchReducedMotion((reduced) => {
      this.still = reduced;
      if (reduced) this.finish();
      seen.unobserve(canvas);
      seen.observe(canvas);
    });
    this.cleanUp.push(
      () => seen.disconnect(),
      () => resized.disconnect(),
      stopWatching,
      () => this.stopFrames(),
    );
  }

  destroy() {
    this.cleanUp.forEach((stop) => stop());
  }

  show(icon: Icon) {
    this.edge = this.icon ? 0 : DONE;
    this.icon = icon;
    this.t = 0;
    if (this.still) this.finish();
    else this.paint();
  }

  private finish() {
    this.t = FINISHED;
    this.edge = DONE;
    this.paint();
  }

  private move(seconds: number) {
    this.t += seconds;
    this.sincePicture += seconds;
    const sliding = this.edge < DONE;
    this.edge = Math.min(DONE, this.edge + seconds * SPEED);
    if (sliding || this.sincePicture > PICTURE_TIME) this.paint();
  }

  private paint() {
    const { canvas, next, shown, edge } = this;
    if (!this.visible || !this.icon || !canvas.clientWidth) return;
    this.sincePicture = 0;
    sharpen(canvas);
    rasterize(drawIcon(this.icon), this.t, next);
    const c = context2d(canvas);
    const size = canvas.width / COLUMNS;
    c.clearRect(0, 0, canvas.width, canvas.height);
    c.fillStyle = "#000000";
    c.beginPath();
    for (let y = 0; y < ROWS; y++) {
      for (let x = 0; x < COLUMNS; x++) {
        const i = y * COLUMNS + x;
        if (x < edge - y * 0.35) shown[i] = next[i];
        if (isInk(x, y, shown[i])) addCell(c, x, y, size);
      }
    }
    c.fill();
  }
}
