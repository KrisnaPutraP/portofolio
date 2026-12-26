import { COLUMNS } from "@/components/projects/raster";
import { box, cut, disc, ellipse, line, polygon, tint } from "@/components/projects/shapes";
import type { moreProjects } from "@/content";
import { clamp, smooth } from "@/lib/math";

type Canvas = CanvasRenderingContext2D;
type Icon = (typeof moreProjects)[number]["icon"];

/** These are drawn on a square of 140, and end up in the same 90 by 82 pixels as the big pictures. */
const SQUARE = 140;

const { round, sin, abs, floor, PI } = Math;

/** An identity badge for a robot. */
function badge(c: Canvas, t: number) {
  c.translate(round(sin(t * 1.3) * 2) * 1.56, 0);
  box(c, 66, 0, 8, 20);
  box(c, 32, 18, 76, 102, 9);
  cut(c, () => {
    box(c, 38, 32, 64, 82, 4);
    box(c, 60, 22.5, 20, 4, 2);
  });
  const blink = abs((t % 3) - 2.8) < 0.12 ? 0.15 : 1;
  box(c, 46, 50, 48, 34, 8);
  box(c, 68.5, 41, 3, 10);
  disc(c, 70, 40, 4);
  cut(c, () => {
    for (const eye of [59, 81]) ellipse(c, eye, 64, 5.6, 5.6 * blink);
    box(c, 60, 75, 20, 3.4, 1.7);
  });
  box(c, 50, 93, 40, 5);
  tint(c, 0.5, () => box(c, 56, 102, 28, 4.5));
}

/** A chance that goes up and down while the news comes in. */
function forecast(c: Canvas, t: number) {
  const drawn = clamp((t % 6.5) / 4.6);
  const chance = (u: number) => 84 - sin(u * 7 + 1) * 17 - sin(u * 19) * 6 - u * 30;
  box(c, 14, 14, 4, 98);
  box(c, 14, 108, 114, 4);
  tint(c, 0.4, () => {
    for (let x = 24; x < 126; x += 11) box(c, x, 60, 6, 2.6);
  });
  const points: [number, number][] = [];
  for (let i = 0; i <= 90 * drawn; i++) points.push([22 + i * 1.12, chance(i / 90)]);
  if (points.length > 1) line(c, points, 5);
  const [x, y] = points[points.length - 1];
  disc(c, x, y, 7.5);
}

/** A bowl of noodles with a rooster on it. */
function bowl(c: Canvas, t: number) {
  c.lineCap = "round";
  tint(c, 0.5, () => {
    [46, 66, 86].forEach((x, i) => {
      const steam: [number, number][] = [];
      for (let y = 56; y > 12; y -= 3) steam.push([x + sin(y * 0.15 + t * 2.4 + i * 1.3) * 4.5, y]);
      line(c, steam, 5);
    });
  });
  line(c, [[100, 70], [131, 16]], 3.6);
  line(c, [[108, 70], [138, 22]], 3.6);
  c.lineCap = "butt";

  c.beginPath();
  c.moveTo(12, 66);
  c.lineTo(128, 66);
  c.bezierCurveTo(126, 96, 100, 110, 70, 110);
  c.bezierCurveTo(40, 110, 14, 96, 12, 66);
  c.fill();
  box(c, 50, 107, 40, 8, 2);

  cut(c, () => {
    box(c, 0, 71, 140, 2.6);
    ellipse(c, 68, 92, 10, 6.6, -0.25);
    disc(c, 78, 84, 3.9);
    polygon(c, [[81, 83], [86.5, 85], [81, 87]]);
    disc(c, 77, 79.6, 1.8);
    disc(c, 80, 80.2, 1.6);
    c.lineWidth = 3;
    for (const [x, y] of [[50, 80], [48, 87], [51, 94]]) {
      c.beginPath();
      c.moveTo(61, 92);
      c.quadraticCurveTo(54, 86, x, y);
      c.stroke();
    }
    line(c, [[66, 98], [65, 103.5]], 1.8);
    line(c, [[71, 98], [72, 103.5]], 1.8);
  });
}

/** A padlock that opens and closes. */
function lock(c: Canvas, t: number) {
  const now = t % 5;
  const open = 15 * (1 - smooth((now - 1) / 0.35) + smooth((now - 4.4) / 0.4));
  c.lineWidth = 10;
  c.beginPath();
  c.moveTo(47, 70);
  c.lineTo(47, 44 - open);
  c.arc(70, 44 - open, 23, PI, 0);
  c.lineTo(93, 62 - open);
  c.stroke();
  box(c, 30, 62, 80, 54, 8);
  cut(c, () => {
    disc(c, 70, 83, 7.5);
    box(c, 66.8, 85, 6.4, 17, 2);
  });
}

/** The order in which the missing blocks come back. */
const fillOrder = [5, 0, 11, 7, 2, 9, 14, 3, 12, 1, 8, 15, 6, 13, 4, 10];

/** A smiling face that lost a corner. It gets filled in block by block, and then he winks. */
function emoji(c: Canvas, t: number) {
  const now = t % 6.5;
  const wink = abs(now - 4.6) < 0.16 ? 0.12 : 1;
  disc(c, 70, 64, 52);
  cut(c, () => {
    ellipse(c, 52, 52, 6.6, 8.6);
    ellipse(c, 88, 52, 6.6, 8.6 * wink);
    c.lineWidth = 7;
    c.lineCap = "round";
    c.beginPath();
    c.arc(70, 64, 28, 0.14 * PI, 0.86 * PI);
    c.stroke();
    fillOrder.forEach((turn, i) => {
      if (now < 0.7 + turn * 0.14 || now > 6.1) {
        c.fillRect(74 + (i % 4) * 14, 8 + floor(i / 4) * 14, 14.3, 14.3);
      }
    });
  });
}

const icons: Record<Icon, (c: Canvas, t: number) => void> = { badge, forecast, bowl, lock, emoji };

export const drawIcon = (icon: Icon) => (c: Canvas, t: number) => {
  c.scale(COLUMNS / SQUARE, COLUMNS / SQUARE);
  icons[icon](c, t);
};

export type { Icon };
