import { useEffect, useRef, useState } from "react";
import JellyFallback from "./JellyFallback";
import { roles, star, type Role } from "./roles";

export default function StarStage({
  selected,
  paused,
  pulse,
  onSwap,
}: {
  selected: Role;
  paused: boolean;
  pulse: number;
  onSwap: () => void;
}) {
  const [fallback, setFallback] = useState(selected);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const state = useRef({ role: star, paused, split: false, pulse });
  useEffect(() => {
    const node = stage.current,
      art = canvas.current;
    if (!node || !art) return;
    let stop: (() => void) | undefined;
    let disposed = false;
    void import("./jelly")
      .then(({ mountJelly }) => {
        if (!disposed) stop = mountJelly(art, state.current);
      })
      .catch((error) => console.warn("Using the static Aetheria mark", error));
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
    let frame = 0;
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
      const travel = Math.max(0, Math.min(1, (t - 0.22) / 0.56));
      const smooth = paused ? Math.round(t) : travel * travel * (3 - 2 * travel);
      const spot = t < 0.5 ? a : b;
      const between = next > 0 && !paused ? Math.sin(travel * Math.PI) ** 4 : 0;
      const x = a.x + (b.x - a.x) * smooth;
      const y =
        next < 0 || next === 0 || paused || innerWidth <= 720
          ? spot.y
          : a.y + (b.y - a.y) * smooth;
      const size =
        (a.size + (b.size - a.size) * smooth) *
        (innerWidth <= 720
          ? 1
          : 1 - between * (Math.abs(b.x - a.x) < 40 ? 0.92 : 0.6));
      node.style.transform =
        "translate3d(" +
        x +
        "px," +
        y +
        "px,0) translate(-50%,-50%) scale(" +
        size / 600 +
        ")";
      node.style.visibility =
        y + size / 2 < 0 || y - size / 2 > innerHeight ? "hidden" : "visible";
      const role =
        roles.find((item) => item.name === spot.anchor.dataset.star) ??
        selected;
      const track = review?.getBoundingClientRect();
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
      if (review) review.dataset.step = String(step);
      Object.assign(state.current, {
        role,
        paused,
        pulse,
        split: spot.anchor.closest("#review") !== null && step === 1,
      });
      if (root.dataset.role !== role.name) {
        root.dataset.role = role.name;
        setFallback(role);
        root.style.setProperty("--sky", role.sky);
        root.style.setProperty("--berry", role.ink);
        root.style.setProperty("--juice", role.color);
      }
      const chapter =
        spot.anchor.closest("[data-chapter]")?.id ??
        (spot.anchor.closest("#roles")
          ? "be"
          : spot.anchor.closest(".approval")
            ? "review"
            : undefined);
      links.forEach((link) => {
        if (link.hash === "#" + chapter)
          link.setAttribute("aria-current", "location");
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
      observer.disconnect();
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
    };
  }, [selected, paused, pulse]);
  const start = useRef({ x: 0, y: 0 });
  return (
    <div ref={stage} className="star-stage" aria-hidden="true">
      <canvas
        width="600"
        height="600"
        ref={canvas}

        onPointerDown={(e) => {
          start.current = { x: e.clientX, y: e.clientY };
        }}
        onPointerUp={(e) => {
          if (
            Math.hypot(
              e.clientX - start.current.x,
              e.clientY - start.current.y,
            ) < 9 &&
            window.scrollY < innerHeight * 1.45
          )
            onSwap();
        }}
      />
      <JellyFallback role={fallback} />
    </div>
  );
}
