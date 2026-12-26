"use client";

import { useEffect, useRef } from "react";
import { colors, type projects } from "@/content";
import { Cutaway } from "./cutaway";
import { pictures } from "./pictures";
import styles from "./project.module.css";

interface Props {
  project: (typeof projects)[number];
  /** Puts the picture on the left. */
  flipped: boolean;
  /** Says on the handle that it can be dragged. */
  hint: boolean;
}

export function Project({ project, flipped, hint }: Props) {
  const { id, name, when, about, built, picture, pictureLabel } = project;
  const section = useRef<HTMLElement>(null);

  useEffect(() => {
    const cutaway = new Cutaway(section.current!, pictures[picture], flipped ? "left" : "right");
    return () => cutaway.destroy();
  }, [picture, flipped]);

  const className = [styles.project, flipped && styles.flipped, picture === "land" && styles.bleeds];

  return (
    <section
      ref={section}
      id={id}
      className={className.filter(Boolean).join(" ")}
      aria-labelledby={`${id}-name`}
      style={{ "--tint": colors[project.color] } as React.CSSProperties}
    >
      <div className={styles.about}>
        <h2 id={`${id}-name`}>{name}</h2>
        <p className={styles.when}>{when}</p>
        <p className={styles.text}>{about}</p>
      </div>

      <div className={styles.inside}>
        {/* The same words again, for when the line is dragged over them */}
        <div className={styles.about} aria-hidden>
          <p className={styles.hollow}>{name}</p>
          <p className={styles.when}>{when}</p>
          <p className={styles.text}>{about}</p>
        </div>
        <div className={styles.built} data-part="list">
          <h3>What I built</h3>
          <ul>
            {built.map((part) => (
              <li key={part}>{part}</li>
            ))}
          </ul>
        </div>
      </div>

      <canvas className={styles.picture} data-part="picture" role="img" aria-label={pictureLabel} />

      <div className={styles.line}>
        <div
          className={styles.handle}
          data-part="handle"
          role="slider"
          tabIndex={0}
          aria-label={`Move the line to see what is inside ${name}`}
          aria-orientation="vertical"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={0}
        >
          <svg aria-hidden width="24" height="27" viewBox="0 0 24 27" fill="currentColor">
            <path d="M9 0h6v3h-6zM6 3h12v3h-12zM3 6h6v3h-6zM15 6h6v3h-6zM3 18h6v3h-6zM15 18h6v3h-6zM6 21h12v3h-12zM9 24h6v3h-6z" />
          </svg>
          {hint && <span>Drag</span>}
        </div>
      </div>
    </section>
  );
}
