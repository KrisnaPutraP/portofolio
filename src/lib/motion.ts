/** Calls `move` before every frame with the seconds that went by. Returns a function that stops it. */
export function everyFrame(move: (seconds: number) => void) {
  let last = performance.now();
  let request = requestAnimationFrame(function tick(now) {
    // After a pause, such as a hidden tab, carry on instead of jumping ahead
    const seconds = Math.min(0.08, (now - last) / 1000);
    last = now;
    move(seconds);
    request = requestAnimationFrame(tick);
  });
  return () => cancelAnimationFrame(request);
}

/** Tells `change` whether the visitor prefers less motion, now and whenever that changes. Returns a function that stops it. */
export function watchReducedMotion(change: (reduced: boolean) => void) {
  const query = window.matchMedia("(prefers-reduced-motion: reduce)");
  const tell = () => change(query.matches);
  query.addEventListener("change", tell);
  tell();
  return () => query.removeEventListener("change", tell);
}
