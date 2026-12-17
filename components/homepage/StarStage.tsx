import { ripple } from "./water";
import { mountWaves } from "./waveRenderer";
import { mountJelly } from "./jellyInput";
import { useEffect, useRef, useState } from "react";
import JellyFallback from "./JellyFallback";
import { forms, star, type Role } from "./roles";

export default function StarStage({
  selected,
  paused,
  pulse,
  onSwap,
}: {
  selected: Role;
  paused: boolean;
  pulse: number;
  onSwap: (direction?: number) => void;
}) {
  const [fallback, setFallback] = useState(selected);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const state = useRef({ role: star, paused, split: false, pulse });
  useEffect(() => {
    const root = stage.current?.parentElement;
    const art = canvas.current;
    if (!root || !art || paused) return;
    // The worker starts the GPU off the main thread. Until its first paint
    // the native CSS wave is already available for early interactions.
    if (art.dataset.ready) return mountWaves(root);
    let dispose: (() => void) | undefined;
    const observer = new MutationObserver(() => {
      if (!art.dataset.ready) return;
      observer.disconnect();
      dispose = mountWaves(root);
    });
    observer.observe(art, { attributes: true, attributeFilter: ["data-ready"] });
    return () => {
      observer.disconnect();
      dispose?.();
    };
  }, [paused]);
  useEffect(() => {
    const node = stage.current,
      art = canvas.current;
    if (!node || !art) return;
    let stop: (() => void) | undefined;
    let disposed = false;
    // Let Strict Mode finish its setup/cleanup cycle before transferring the canvas.
    queueMicrotask(() => {
      if (!disposed) stop = mountJelly(art, state.current);
    });
    return () => {
      disposed = true;
      stop?.();
    };
  }, []);
  useEffect(() => {
    const node = stage.current;
    const root = node?.parentElement;
    if (!node || !root) return;
    const anchors = Array.from(
      root.querySelectorAll<HTMLElement>("[data-star]"),
    );
    const review = root.querySelector<HTMLElement>("#review");
    const links = root.querySelectorAll<HTMLAnchorElement>(".desktop-nav a");
    const reel = root.querySelector<HTMLElement>(".reel");
    let reelY = 0;
    let frame = 0,
      glide = 0,
      last = 0;
    let current:
      { x: number; y: number; size: number; spread: number } | undefined;
    let target: NonNullable<typeof current>;
    function follow(now: number) {
      glide = 0;
      if (!node) return;
      // Keep a stable landing point while the last loose piece is absorbed.
      if (current && scrollY > 6 && root?.querySelector(".jelly-piece")) {
        glide = requestAnimationFrame(follow);
        last = now;
        return;
      }
      const k =
        paused || !last ? 1 : 1 - Math.exp(-Math.min(65, now - last) / 155);
      last = now;
      current ??= { ...target };
      let moving = false;
      for (const key of ["x", "y", "size", "spread"] as const) {
        const delta = target[key] - current[key];
        current[key] += delta * k;
        if (Math.abs(delta) > (key === "spread" ? 0.001 : 0.2)) moving = true;
      }
      const { x, y, size, spread } = current;
      const hidden = y + size / 2 < 0 || y - size / 2 > innerHeight;
      node.style.transform = `translate3d(${x}px,${y}px,0) translate(-50%,-50%) scale(${size / 600})`;
      node.style.visibility = hidden ? "hidden" : "visible";
      if (reel) {
        const value = spread.toFixed(4);
        // Once open, the origin's coefficient in the CSS translation is zero.
        if (value !== "1.0000")
          reel.style.setProperty("--origin-y", y - reelY + "px");
        if (reel.inert !== (spread < 0.55)) reel.inert = spread < 0.55;
        if (reel.style.getPropertyValue("--spread") !== value)
          reel.style.setProperty("--spread", value);
      }
      if (moving && !paused) glide = requestAnimationFrame(follow);
    }
    function position() {
      frame = 0;
      if (!node || !root) return;
      const center =
        innerHeight *
        (innerWidth <= 720 && scrollY > innerHeight * 1.6 ? 0.37 : 0.52);
      const points = anchors.map((anchor) => {
        const rect = anchor.getBoundingClientRect();
        return {
          anchor,
          x: rect.left + rect.width / 2,
          y: rect.top + rect.height / 2,
          size: rect.width,
        };
      });
      const next = points.findIndex((point) => point.y >= center);
      const b = points[next < 0 ? points.length - 1 : next];
      const a = points[next > 0 ? next - 1 : 0];
      const t =
        next < 0
          ? 1
          : a === b
            ? 0
            : Math.max(0, Math.min(1, (center - a.y) / (b.y - a.y)));
      // Finish the move before the next illustration's caption comes into view.
      const travel = Math.max(0, Math.min(1, (t - 0.105) / 0.79));
      const smooth = paused
        ? Math.round(t)
        : travel * travel * (3 - 2 * travel);
      const spot = t < 0.5 ? a : b;
      const between = next > 0 && !paused ? Math.sin(travel * Math.PI) ** 4 : 0;
      const x = a.x + (b.x - a.x) * smooth;
      const y = next <= 0 || paused ? spot.y : a.y + (b.y - a.y) * smooth;
      const size =
        (a.size + (b.size - a.size) * smooth) *
        (1 - between * (innerWidth <= 720 ? 0.56 : 0.23));
      reelY = points[1].y;
      const reelView = (innerHeight - reelY) / innerHeight;
      const spread = reelView > 0.32 || spot.anchor.closest("#roles") ? 1 : 0;
      target = { x, y, size, spread };
      const track = review?.getBoundingClientRect();
      if (!current) node.style.setProperty("--intro-size", String(size / 600));
      if (!glide) glide = requestAnimationFrame(follow);
      const role =
        forms.find((item) => item.name === spot.anchor.dataset.star) ??
        selected;
      const step = track
        ? Math.round(
            2 *
              Math.min(
                1,
                Math.max(
                  0,
                  -track.top / Math.max(1, track.height - innerHeight),
                ),
              ),
          )
        : 0;
      if (review && review.dataset.step !== String(step))
        review.dataset.step = String(step);
      const split = step === 1 && spot.anchor.closest("#review") !== null;
      const prev = state.current;
      if (
        prev.role !== role ||
        prev.paused !== paused ||
        prev.pulse !== pulse ||
        prev.split !== split
      ) {
        const wake = paused || prev.paused;
        Object.assign(prev, { role, paused, pulse, split });
        if (wake) canvas.current?.dispatchEvent(new Event("jellychange"));
      }
      if (root.dataset.role !== role.name) {
        root.dataset.role = role.name;
        setFallback(role);
        if (!paused && root.style.backgroundColor) {
          ripple(root, current?.x ?? x, current?.y ?? y, role.sky);
        } else {
          root
            .querySelectorAll(".color-wave")
            .forEach((w) => w.getAnimations().forEach((a) => a.cancel()));
          root.style.backgroundColor = role.sky;
        }
        root.style.setProperty("--sky", role.sky);
        root.style.setProperty("--berry", role.ink);
        root.style.setProperty("--juice", role.color);
      }
      const section = spot.anchor.closest("#roles")
        ? "roles"
        : spot.anchor.closest("#be")
          ? "hero"
          : "story";
      if (canvas.current && canvas.current.dataset.section !== section)
        canvas.current.dataset.section = section;
      const chapter =
        spot.anchor.closest("[data-chapter]")?.id ??
        (spot.anchor.closest("#roles")
          ? "be"
          : spot.anchor.closest(".approval")
            ? "review"
            : undefined);
      links.forEach((link) => {
        const active = link.hash === "#" + chapter;
        if (link.getAttribute("aria-current") === (active ? "location" : null))
          return;
        if (active) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });
    }
    function queue() {
      if (!frame) frame = requestAnimationFrame(position);
    }
    const observer = new ResizeObserver(queue);
    observer.observe(root);
    anchors.forEach((anchor) => observer.observe(anchor));
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    position();
    return () => {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(glide);
      observer.disconnect();
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
    };
  }, [selected, paused, pulse]);
  useEffect(() => {
    const icon = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
    const meta = document.querySelector<HTMLMetaElement>(
      'meta[name="theme-color"]',
    );
    if (!icon || !meta) return;
    const original = icon.href;
    const tint = meta.content;
    icon.href =
      "data:image/svg+xml," +
      encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><path fill="${fallback.color}" stroke="${fallback.ink}" stroke-width="2" d="M32 1 Q37 1 41 16 Q43 22 49 24 Q77 32 49 40 Q43 42 41 48 Q32 78 23 48 Q21 42 15 40 Q-13 32 15 24 Q21 22 23 16 Q27 1 32 1"/><path stroke="white" stroke-linecap="round" stroke-width="4" d="M26 29v5m12-5v5"/></svg>`,
      );
    meta.content = fallback.sky;
    return () => {
      icon.href = original;
      meta.content = tint;
    };
  }, [fallback]);
  useEffect(() => {
    const root = stage.current?.parentElement;
    if (!root || paused) return;
    let gesture: { id: number; x: number; y: number } | undefined;
    const events = new AbortController();
    const options = { signal: events.signal, passive: true };
    root.addEventListener(
      "pointerdown",
      (event) => {
        if (
          !event.isPrimary ||
          event.button !== 0 ||
          !(event.target instanceof Element)
        )
          return;
        if (!event.target.closest('.reel,canvas[data-section="roles"]')) return;
        gesture = { id: event.pointerId, x: event.clientX, y: event.clientY };
      },
      options,
    );
    window.addEventListener(
      "pointermove",
      (event) => {
        if (gesture?.id !== event.pointerId) return;
        const dx = event.clientX - gesture.x;
        if (Math.abs(dx) < Math.abs(event.clientY - gesture.y)) return;
        const travel = 11 * Math.tanh(dx / (innerWidth * 0.18));
        root.style.setProperty("--swipe", travel + "vw");
      },
      options,
    );
    function finish(event: PointerEvent) {
      if (gesture?.id !== event.pointerId) return;
      gesture = undefined;
      root?.style.removeProperty("--swipe");
    }
    window.addEventListener("pointerup", finish, options);
    window.addEventListener("pointercancel", finish, options);
    return () => {
      events.abort();
      root.style.removeProperty("--swipe");
    };
  }, [paused]);
  const start = useRef({ x: 0, y: 0, section: "" });
  return (
    <div ref={stage} className="star-stage" aria-hidden="true">
      <canvas
        width="600"
        height="600"
        ref={canvas}

        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          start.current = {
            x: e.clientX,
            y: e.clientY,
            section: e.currentTarget.dataset.section ?? "",
          };
        }}
        onPointerUp={(e) => {
          if (
            !e.isPrimary ||
            e.button !== 0 ||
            start.current.section !== e.currentTarget.dataset.section
          )
            return;
          if (
            e.currentTarget.dataset.section === "roles" &&
            Math.abs(e.clientX - start.current.x) >
              Math.max(38, Math.abs(e.clientY - start.current.y))
          ) {
            onSwap(e.clientX < start.current.x ? 1 : -1);
            return;
          }
          if (
            Math.hypot(
              e.clientX - start.current.x,
              e.clientY - start.current.y,
            ) < 9 &&
            e.currentTarget.dataset.section !== "story"
          )
            onSwap();
        }}
      />
      <JellyFallback role={fallback} />
    </div>
  );
}
