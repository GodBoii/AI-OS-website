import { useCallback, useEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import { createStarIntro } from "../../lib/starIntro";
import styles from "../../styles/constellation.module.css";

let introPlayed = false;

export default function LandingIntro({
  content,
  artReady,
}: {
  content: RefObject<HTMLDivElement>;
  artReady: boolean;
}) {
  const [blocking, setBlocking] = useState(() => !introPlayed);
  const ready = useRef(artReady);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => { ready.current = artReady; }, [artReady]);

  const finish = useCallback(() => {
    introPlayed = true;
    setBlocking(false);
  }, []);

  useEffect(() => {
    const page = content.current;
    if (!page || !blocking) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const surface = canvas.current;
    if (!surface || window.location.hash || reduced.matches) {
      finish();
      return;
    }
    const draw = createStarIntro(surface);
    if (!draw) {
      finish();
      return;
    }

    let frame = 0;
    const startedAt = performance.now();
    const timeout = window.setTimeout(finish, 4200);
    const tick = (now: number) => {
      if (draw(now - startedAt, ready.current && document.fonts.status === "loaded")) {
        finish();
        return;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    const scrollRoot = document.documentElement;
    const previousOverflow = scrollRoot.style.overflow;
    page.inert = true;
    scrollRoot.style.overflow = "hidden";
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") finish();
    }
    function onPreferenceChange() {
      if (reduced.matches) finish();
    }
    window.addEventListener("keydown", onKey);
    window.addEventListener("hashchange", finish);
    reduced.addEventListener("change", onPreferenceChange);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timeout);
      page.inert = false;
      scrollRoot.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("hashchange", finish);
      reduced.removeEventListener("change", onPreferenceChange);
    };
  }, [blocking, content, finish]);

  if (!blocking) return null;

  return (
    <div className={styles.intro} data-intro="" role="status" onClick={finish}>
      <span className="sr-only">Loading Aetheria AI</span>
      <canvas ref={canvas} aria-hidden="true" />
    </div>
  );
}
