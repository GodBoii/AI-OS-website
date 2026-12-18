import StarLab from "./StarLab";
import type { Form } from "../../lib/starForms";
import { useEffect, useRef } from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowUpRight,
  CodeXml,
  FileCheck,
  Workflow,
} from "lucide-react";
import StarMark from "../experience/StarMark";
import styles from "../../styles/constellation.module.css";

const idleInterval = 32;
const morphInterval = 16;

export default function ConstellationStory({
  paused,
  onReady,
}: {
  paused: boolean;
  onReady: () => void;
}) {
  const story = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const form = useRef<Form>("Star");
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
    let lastPaint = -Infinity;
    let morphUntil = 0;
    let lastFrame = 0;
    let offset = 0;
    let scrollDirty = true;
    let lightCenter: number | undefined;
    let time = 0;
    let renderer: ReturnType<
      typeof import("../../lib/constellation").createConstellationRenderer
    > = null;

    function render(now: number) {
      frame = 0;
      if (!renderer || !root || !surface || delivery <= workspace || !workspace)
        return;
      const animate = !ambientPaused.current;
      if (reducedMotion.matches) return;
      if (!animate && !scrollDirty) return;
      const interval =
        scrollDirty || now < morphUntil ? morphInterval : idleInterval;
      if (now - lastPaint < interval) {
        schedule();
        return;
      }

      if (scrollDirty) {
        offset = Math.min(
          delivery,
          Math.max(0, -root.getBoundingClientRect().top),
        );
        scrollDirty = false;
      }
      if (animate && lastFrame) time += Math.min(now - lastFrame, 80) / 1000;
      lastFrame = now;
      const chapter = offset < workspace ? 0 : 1;
      const progress =
        chapter === 0
          ? offset / workspace
          : (offset - workspace) / (delivery - workspace);
      const tucked = offset > workspace * 0.25;
      if (root.hasAttribute("data-tucked") !== tucked)
        root.toggleAttribute("data-tucked", tucked);
      const center = renderer.draw({
        offset,
        chapter,
        progress,
        elapsed: time,
        form: form.current,
        frozen: !animate,
      });
      if (center === null) return;
      lastPaint = now;
      const roundedCenter = Math.round(center * 10) / 10;
      if (roundedCenter !== lightCenter) {
        surface.style.setProperty("--star-light", `${roundedCenter}%`);
        lightCenter = roundedCenter;
      }
      if (root.dataset.particles !== "active") {
        root.dataset.particles = "active";
        onReady();
      }
      if (animate) schedule();
    }

    function schedule() {
      if (
        renderer &&
        nearby &&
        !reducedMotion.matches &&
        !document.hidden &&
        !frame
      ) {
        frame = window.requestAnimationFrame(render);
      }
    }

    function syncScroll() {
      scrollDirty = true;
      schedule();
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
      syncScroll();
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
        syncScroll();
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
          syncScroll();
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
      morphUntil = performance.now() + 1800;
      lastFrame = 0;
      scrollDirty = true;
      schedule();
    };
    window.addEventListener("scroll", syncScroll, { passive: true });
    reducedMotion.addEventListener("change", syncMotion);
    document.addEventListener("visibilitychange", syncMotion);
    measure();
    return () => {
      disposed = true;
      window.cancelAnimationFrame(frame);
      visibility.disconnect();
      layout.disconnect();
      window.removeEventListener("scroll", syncScroll);
      reducedMotion.removeEventListener("change", syncMotion);
      document.removeEventListener("visibilitychange", syncMotion);
      refresh.current = undefined;
      delete root.dataset.particles;
    };
  }, [onReady]);

  return (
    <div
      className={styles.story}
      ref={story}
      data-glass-motion={paused ? "paused" : undefined}
    >
      <div className={styles.scene} aria-hidden="true">
        <canvas className={styles.canvas} ref={canvas} data-glass-backdrop />
      </div>

      <section
        className={`${styles.chapter} ${styles.hero}`}
        aria-labelledby="hero-title"
      >
        <StarLab
          paused={paused}
          onForm={(next) => {
            form.current = next;
            refresh.current?.();
          }}
        />
        <div className={styles.fallback} aria-hidden="true">
          <StarMark />
        </div>
        <div className={styles.copy}>
          <h1 id="hero-title">
            <span>Your AI</span> <em>workspace</em>
          </h1>
          <p className={styles.subhead}>
            From first thought to <strong>finished work.</strong>
          </p>
          <p className={styles.description}>
            Use Aetheria AI to chat, write code, work with files, and hand off
            desktop tasks you can <strong>review and approve.</strong>
          </p>
          <div className={styles.actions}>
            <Link className={styles.primary} href="/download">
              Get Aetheria <ArrowUpRight size={17} aria-hidden="true" />
            </Link>
            <a className={styles.jump} href="#workspaces">
              Explore the workspace <ArrowDown size={16} aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      <section
        className={`${styles.chapter} ${styles.reverse}`}
        id="workspaces"
        aria-labelledby="workspace-story-title"
      >
        <span
          id="workspace-story"
          className={styles.anchorAlias}
          aria-hidden="true"
        />
        <div className={styles.fallback} aria-hidden="true">
          <CodeXml />
        </div>
        <div className={styles.copy}>
          <h2 id="workspace-story-title">
            Chat, files,
            <br />
            <em>and tools</em>
          </h2>
          <p className={styles.description}>
            Pull in an email from Gmail, find the file it refers to in Drive,
            and use both in the same conversation.
          </p>
          <Link className={styles.follow} data-glass-control href="/for-you">
            <span className={styles.followIcon}>
              <Workflow size={15} aria-hidden="true" />
            </span>
            Explore connected tools
          </Link>
        </div>
      </section>

      <section className={styles.chapter} aria-labelledby="result-story-title">
        <div className={styles.fallback} aria-hidden="true">
          <FileCheck />
        </div>
        <div className={styles.copy}>
          <h2 id="result-story-title">
            Review your
            <br />
            <em>results</em>
          </h2>
          <p className={styles.description}>
            Preview the slides or files Aetheria creates, and see exactly which
            folders a desktop task needs before you approve it.
          </p>
        </div>
      </section>
    </div>
  );
}
