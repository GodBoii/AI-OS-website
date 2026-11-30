import { useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowDown, ArrowUpRight, CodeXml, FileCheck, Workflow } from "lucide-react";
import StarMark from "../experience/StarMark";
import styles from "../../styles/constellation.module.css";

export default function ConstellationStory({
  paused,
  onReady,
}: {
  paused: boolean;
  onReady: () => void;
}) {
  const story = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const ambientPaused = useRef(paused);
  const refresh = useRef<() => void>();

  useEffect(() => {
    ambientPaused.current = paused;
    refresh.current?.();
  }, [paused]);

  useEffect(() => {
    const root = story.current;
    const surface = canvas.current;
    if (!root || !surface) return;
    const chapters = root.querySelectorAll<HTMLElement>("section");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const compact = window.matchMedia("(max-width: 600px)");
    let width = 0;
    let height = 0;
    let workspace = 0;
    let delivery = 0;
    let frame = 0;
    let nearby = false;
    let disposed = false;
    let loading = false;
    let lastFrame = 0;
    let lastPaint = -Infinity;
    let lastOffset = -1;
    let time = 0;
    let renderer: ReturnType<typeof import("../../lib/constellation").createConstellationRenderer> = null;

    function render(now: number) {
      frame = 0;
      if (!renderer || !root || !surface || delivery <= workspace || !workspace) return;
      const offset = Math.min(delivery, Math.max(0, -root.getBoundingClientRect().top));
      if (!ambientPaused.current && lastFrame) time += Math.min(now - lastFrame, 80) / 1000;
      lastFrame = now;

      if (offset !== lastOffset || now - lastPaint >= 32) {
        const chapter = offset < workspace ? 0 : 1;
        const progress = chapter === 0 ? offset / workspace : (offset - workspace) / (delivery - workspace);
        const center = renderer.draw({ offset, chapter, progress, elapsed: time });
        if (center === null) return;
        if (offset !== lastOffset) {
          surface.style.transform = `translate3d(0, ${offset}px, 0)`;
          surface.style.setProperty("--star-light", `${center.toFixed(1)}%`);
        }
        lastOffset = offset;
        lastPaint = now;
        if (root.dataset.particles !== "active") {
          root.dataset.particles = "active";
          onReady();
        }
      }
      if (!ambientPaused.current) schedule();
    }

    function schedule() {
      if (renderer && nearby && !reducedMotion.matches && !document.hidden && !frame) {
        frame = window.requestAnimationFrame(render);
      }
    }

    function measure() {
      if (!surface) return;
      workspace = chapters[1].offsetTop;
      delivery = chapters[2].offsetTop;
      if (surface.clientWidth !== width || surface.clientHeight !== height) {
        width = surface.clientWidth;
        height = surface.clientHeight;
        renderer?.resize(width, height, compact.matches);
      }
      lastPaint = -Infinity;
      schedule();
    }

    function syncMotion() {
      if (!root || !surface) return;
      if (!nearby || reducedMotion.matches || document.hidden) {
        window.cancelAnimationFrame(frame);
        frame = 0;
        lastFrame = 0;
        if (reducedMotion.matches) {
          delete root.dataset.particles;
          onReady();
        }
        return;
      }
      if (renderer) {
        lastPaint = -Infinity;
        schedule();
        return;
      }
      if (loading) return;
      loading = true;
      void import("../../lib/constellation")
        .then(({ createConstellationRenderer }) => {
          if (disposed || reducedMotion.matches) return;
          renderer = createConstellationRenderer(surface);
          if (!renderer) onReady();
          renderer?.resize(width, height, compact.matches);
          schedule();
        })
        .catch(() => {
          if (disposed) return;
          delete root.dataset.particles;
          onReady();
        })
        .finally(() => {
          loading = false;
        });
    }

    const visibility = new IntersectionObserver(([entry]) => {
      nearby = entry.isIntersecting;
      syncMotion();
    });
    const layout = new ResizeObserver(measure);
    visibility.observe(root);
    layout.observe(root);
    layout.observe(surface);
    refresh.current = () => {
      lastFrame = 0;
      schedule();
    };
    window.addEventListener("scroll", schedule, { passive: true });
    reducedMotion.addEventListener("change", syncMotion);
    document.addEventListener("visibilitychange", syncMotion);
    measure();
    return () => {
      disposed = true;
      window.cancelAnimationFrame(frame);
      visibility.disconnect();
      layout.disconnect();
      window.removeEventListener("scroll", schedule);
      reducedMotion.removeEventListener("change", syncMotion);
      document.removeEventListener("visibilitychange", syncMotion);
      refresh.current = undefined;
      delete root.dataset.particles;
    };
  }, [onReady]);

  return (
    <div className={styles.story} ref={story} data-glass-motion={paused ? "paused" : undefined}>
      <canvas className={styles.canvas} ref={canvas} data-glass-backdrop aria-hidden="true" />

      <section className={`${styles.chapter} ${styles.hero}`} aria-labelledby="hero-title">
        <div className={styles.fallback} aria-hidden="true"><StarMark /></div>
        <div className={styles.copy}>
          <h1 id="hero-title" aria-label="Ideas in orbit.">
            <span className={styles.ideas} aria-hidden="true">
              I<span className={styles.driftLetter}>d</span>e<span className={styles.outlineLetter}>a</span>s
            </span>
            <span className={styles.orbitLine} aria-hidden="true">
              <span className={styles.orbitPreposition}>in</span>{" "}
              <em>orbit<span className={styles.orbitStop}>.</span></em>
            </span>
          </h1>
          <p className={styles.subhead}>
            <em>Follow a hunch.</em>{" "}<strong>Land something real.</strong>
          </p>
          <p className={styles.description}>
            Aetheria is your AI workspace for working with files, making things, and running desktop tasks you approve.
          </p>
          <div className={styles.actions}>
            <Link className={styles.primary} href="/download">Get Aetheria <ArrowUpRight size={17} aria-hidden="true" /></Link>
            <a className={styles.jump} href="#workspaces">Explore the workspace <ArrowDown size={16} aria-hidden="true" /></a>
          </div>
        </div>
      </section>

      <section className={`${styles.chapter} ${styles.reverse}`} id="workspaces" aria-labelledby="workspace-story-title">
        <span id="workspace-story" className={styles.anchorAlias} aria-hidden="true" />
        <div className={styles.fallback} aria-hidden="true"><CodeXml /></div>
        <div className={styles.copy}>
          <h2 id="workspace-story-title">Make your <em>apps talk.</em></h2>
          <p className={styles.description}>
            Pull in an email from Gmail, find the file it refers to in Drive, and use both in the same conversation.
          </p>
          <Link className={styles.follow} data-glass-control href="/for-you">
            <span className={styles.followIcon}><Workflow size={15} aria-hidden="true" /></span>
            Explore connected tools
          </Link>
        </div>
      </section>

      <section className={`${styles.chapter} ${styles.results}`} aria-labelledby="result-story-title">
        <div className={styles.fallback} aria-hidden="true"><FileCheck /></div>
        <div className={styles.copy}>
          <h2 id="result-story-title">Check the <em>landing.</em></h2>
          <p className={styles.description}>
            Preview the slides or files Aetheria creates, and see exactly which folders a desktop task needs before you approve it.
          </p>
        </div>
      </section>
    </div>
  );
}
