"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { colors, moreProjects } from "@/content";
import { Panel } from "./panel";
import styles from "./more-projects.module.css";

export function MoreProjects() {
  const [index, setIndex] = useState(0);
  const canvas = useRef<HTMLCanvasElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const panel = useRef<Panel>(null);
  const { icon, color } = moreProjects[index];

  useLayoutEffect(() => {
    const created = new Panel(canvas.current!);
    panel.current = created;
    return () => created.destroy();
  }, []);

  useLayoutEffect(() => panel.current?.show(icon), [icon]);

  // Without a mouse there is nothing to hover, so the picture follows the project in the middle of the screen
  useEffect(() => {
    if (window.matchMedia("(hover: hover)").matches) return;
    const items = [...list.current!.children];
    const middle = new IntersectionObserver(
      (entries) => {
        const entered = entries.find((entry) => entry.isIntersecting);
        if (entered) setIndex(items.indexOf(entered.target));
      },
      { rootMargin: "-55% 0px -44% 0px" },
    );
    items.forEach((item) => middle.observe(item));
    return () => middle.disconnect();
  }, []);

  return (
    <section id="more" className={styles.more} aria-labelledby="more-name">
      <div className={styles.words}>
        <h2 id="more-name">More projects</h2>
        <ul ref={list}>
          {moreProjects.map((project, i) => (
            <li key={project.name}>
              <button
                type="button"
                aria-pressed={i === index}
                style={{ "--tint": colors[project.color] } as CSSProperties}
                onPointerEnter={(event) => event.pointerType === "mouse" && setIndex(i)}
                onFocus={() => setIndex(i)}
                onClick={() => setIndex(i)}
              >
                <b>{project.name}</b>
                {project.about}
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div className={styles.panel} style={{ background: colors[color] }} aria-hidden>
        <canvas ref={canvas} />
      </div>
    </section>
  );
}
