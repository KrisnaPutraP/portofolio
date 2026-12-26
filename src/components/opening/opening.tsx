"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { colors, opening, site } from "@/content";
import { Stage } from "./stage";
import { shapes } from "./words";
import styles from "./opening.module.css";

export function Opening() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const stage = useRef<Stage>(null);
  const { word, color } = opening[index];

  useLayoutEffect(() => {
    const created = new Stage(
      root.current!,
      () => setIndex((current) => (current + 1) % opening.length),
      (progress) => list.current?.style.setProperty("--progress", String(progress)),
    );
    stage.current = created;
    return () => created.destroy();
  }, []);

  useLayoutEffect(() => stage.current?.show(word, colors[color]), [word, color]);
  useEffect(() => stage.current?.pause(paused), [paused]);

  const pick = (picked: number) => {
    setPaused(false);
    if (picked === index) stage.current?.show(word, colors[color]);
    else setIndex(picked);
  };
  // A finger has no way to leave the caption, so only a mouse makes the word wait
  const hover = (event: PointerEvent, over: boolean) => {
    if (event.pointerType === "mouse") stage.current?.wait(over);
  };

  const shape = shapes[word];
  const parts = shape.parts ?? [shape];
  // How big the word can get, on one line and on two. The stylesheet turns these into a font size
  const style = {
    background: colors[color],
    "--length": shape.length[0],
    "--length-phone": Math.max(...parts.map((part) => part.length[0])),
    "--height": shape.height[0],
    "--height-phone": shape.height[1],
    "--indent": shape.indent[0],
    "--shift": shape.shift[0],
    "--shift-phone": shape.shift[1],
  } as CSSProperties;

  return (
    <div className={styles.opening} ref={root} style={style}>
      <canvas className={styles.flood} data-part="flood" width={1} height={1} aria-hidden />

      <header className={styles.header}>
        <h1>{site.name}</h1>
        <nav aria-label="On this page">
          <a href="#work">Work</a>
          <a className={styles.extra} href="#more">
            More projects
          </a>
          <a className={styles.extra} href="#awards">
            Awards
          </a>
          <a href={site.resume}>Résumé</a>
          <a className={styles.extra} href="#contact">
            Contact
          </a>
        </nav>
      </header>

      <div className={styles.room} data-part="room" aria-hidden>
        <div className={styles.rail} data-part="rail-above" hidden />
        <div className={styles.rail} data-part="rail-below" hidden />
        <div className={styles.word} data-part="word">
          {parts.map(({ text }) => (
            <span key={`${word} ${text}`} className={styles.line} data-line>
              {[...text].map((letter, i) => (
                <span key={i} className={styles.letter} data-letter>
                  {letter}
                </span>
              ))}
            </span>
          ))}
          <canvas className={styles.blocks} data-part="blocks" hidden />
          <div className={styles.frame} data-part="frame" hidden />
          <div className={styles.score} data-part="score" hidden>
            <span />
          </div>
          <div className={styles.screens} data-part="screens" hidden>
            {[1.3, 0.7, 1].map((width) => (
              <div key={width} className={styles.screen} style={{ flexGrow: width }}>
                <span />
              </div>
            ))}
          </div>
        </div>
        <canvas className={styles.satellite} data-part="satellite" hidden />
      </div>

      <canvas
        className={styles.character}
        data-part="character"
        role="img"
        aria-label="Pixel drawing of Krisna: parted black hair, round glasses and a dark polo shirt"
      />

      <div className={styles.bottom}>
        <div
          className={styles.captions}
          data-part="captions"
          onPointerEnter={(event) => hover(event, true)}
          onPointerLeave={(event) => hover(event, false)}
          onFocus={() => stage.current?.wait(true)}
          onBlur={() => stage.current?.wait(false)}
        >
          {opening.map(({ word, title, body, link }, i) => (
            <div key={word} className={i === index ? styles.current : undefined}>
              <p className={styles.title}>{title}</p>
              <p className={styles.body}>{body}</p>
              <a href={link.href}>{link.label}</a>
            </div>
          ))}
        </div>

        <div className={styles.list} ref={list}>
          {opening.map(({ word, from }, i) => (
            <button key={word} type="button" aria-pressed={i === index} onClick={() => pick(i)}>
              <span className={styles.progress} aria-hidden />
              <span className={styles.name}>{word}</span>
              <span className={styles.from}>{from}</span>
            </button>
          ))}
          <button type="button" className={styles.pause} onClick={() => setPaused(!paused)}>
            {paused ? "Play" : "Pause"}
          </button>
        </div>
      </div>
    </div>
  );
}
