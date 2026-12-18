import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { createConstellationRenderer } from "../lib/constellation";
import StarMark from "./experience/StarMark";
import styles from "../styles/surface.module.css";

export default function AuthConstellation() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const mark = useRef<HTMLDivElement>(null);
  const setMotionPaused = useRef<(paused: boolean) => void>();
  const [ready, setReady] = useState(false);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const surface = canvas.current;
    const anchor = mark.current;
    if (!surface || !anchor) return;
    const renderer = createConstellationRenderer(surface);
    if (!renderer) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const compact = window.matchMedia("(max-width: 760px)");
    let placement = { x: 0, y: 0, scale: 0 };
    let frame = 0;
    let elapsed = 0;
    let lastPaint: number | undefined;
    let isPaused = false;

    function tick(now: number) {
      const delta = lastPaint === undefined ? 0 : now - lastPaint;
      if (lastPaint === undefined || delta >= 32) {
        elapsed += Math.min(delta, 80) / 1000;
        lastPaint = now;
        renderer?.draw({ offset: 0, chapter: 0, progress: 0, elapsed, placement });
      }
      frame = window.requestAnimationFrame(tick);
    }

    function syncMotion() {
      window.cancelAnimationFrame(frame);
      lastPaint = undefined;
      if (!document.hidden && !reducedMotion.matches && !isPaused) {
        frame = window.requestAnimationFrame(tick);
      }
    }

    function measure() {
      if (!surface || !anchor || !renderer) return;
      const bounds = surface.getBoundingClientRect();
      const star = anchor.getBoundingClientRect();
      if (!bounds.width || !bounds.height || !star.width) return;
      placement = {
        x: star.left - bounds.left + star.width / 2,
        y: star.top - bounds.top + star.height / 2,
        scale: star.width / 2,
      };
      renderer.resize(bounds.width, bounds.height, compact.matches);
      renderer.draw({ offset: 0, chapter: 0, progress: 0, elapsed, placement });
      setReady(true);
    }

    const layout = new ResizeObserver(measure);
    layout.observe(surface);
    layout.observe(anchor);
    window.addEventListener("resize", measure);
    document.addEventListener("visibilitychange", syncMotion);
    reducedMotion.addEventListener("change", syncMotion);
    setMotionPaused.current = (value) => {
      isPaused = value;
      syncMotion();
    };
    measure();
    syncMotion();

    return () => {
      window.cancelAnimationFrame(frame);
      layout.disconnect();
      window.removeEventListener("resize", measure);
      document.removeEventListener("visibilitychange", syncMotion);
      reducedMotion.removeEventListener("change", syncMotion);
      setMotionPaused.current = undefined;
    };
  }, []);

  return (
    <>
      <canvas ref={canvas} className={styles.authSky} aria-hidden="true" />
      <div className={styles.authStage} aria-hidden="true" data-particles={ready ? "active" : undefined}>
        <div ref={mark} className={styles.authMark}><StarMark /></div>
      </div>
      {ready && (
        <button
          type="button"
          className={styles.authMotion}
          aria-label={paused ? "Resume animation" : "Pause animation"}
          title={paused ? "Resume animation" : "Pause animation"}
          onClick={() => {
            setMotionPaused.current?.(!paused);
            setPaused(!paused);
          }}
        >
          {paused ? <Play size={17} aria-hidden="true" /> : <Pause size={17} aria-hidden="true" />}
        </button>
      )}
    </>
  );
}
