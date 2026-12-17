import { useEffect, useRef, useState, type PointerEvent } from "react";
import { adjacent, star, forms, type Role } from "./roles";
import JellyFallback from "./JellyFallback";

export const MINI_LIMIT = 6;
type Piece = { id: number; role: Role; x: number; y: number };
type Drag = {
  id: number | null;
  x: number;
  y: number;
  offsetX: number;
  offsetY: number;
};

function center() {
  const rect = document.querySelector(".star-stage")?.getBoundingClientRect();
  return rect
    ? {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
        size: rect.width,
      }
    : { x: innerWidth / 2, y: innerHeight / 2, size: 400 };
}

export function usePieces() {
  const [pieces, setPieces] = useState<Piece[]>([]);
  const [active, focus] = useState<number | null>(null);
  const selected = pieces.find((piece) => piece.id === active);
  function change(role: Role) {
    setPieces((list) =>
      list.map((piece) => (piece.id === active ? { ...piece, role } : piece)),
    );
  }
  function merge(id?: number) {
    const target = center();
    const nodes = document.querySelectorAll<HTMLElement>(".jelly-piece");
    const stage = document.querySelector<HTMLElement>(".star-stage");
    const still =
      stage?.closest("[data-paused=true]") ||
      matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!still)
      stage?.animate(
        [
          { scale: 1 },
          { scale: "1.13 .9", offset: 0.66 },
          { scale: ".95 1.07", offset: 0.82 },
          { scale: 1 },
        ],
        { duration: 950, easing: "ease-in-out" },
      );
    nodes.forEach((node, i) => {
      if (id !== undefined && node.dataset.piece !== String(id)) return;
      const box = node.getBoundingClientRect();
      if (!still) {
        node.style.pointerEvents = "none";
        node.dataset.returning = "true";
        const dx = target.x - box.left - box.width / 2,
          dy = target.y - box.top - box.height / 2;
        const angle = Math.atan2(dy, dx) + "rad";
        const anim = node.animate(
          [
            { translate: "-50% -50%", transform: "none" },
            {
              translate: `calc(-50% + ${dx * 0.62}px) calc(-50% + ${dy * 0.62 - 18}px)`,
              transform: `rotate(${angle}) scale(1.24,.67) rotate(-${angle})`,
              offset: 0.57,
            },
            {
              translate: `calc(-50% + ${target.x - box.left - box.width / 2}px) calc(-50% + ${target.y - box.top - box.height / 2}px)`,
              transform: "scale(.03)",
            },
          ],
          {
            duration: 690,
            delay: id === undefined ? i * 55 : 0,
            easing: "cubic-bezier(.38,.05,.57,1)",
            fill: "forwards",
          },
        );
        const key = Number(node.dataset.piece);
        anim.onfinish = () =>
          setPieces((list) => list.filter((p) => p.id !== key));
      } else
        setPieces((list) =>
          list.filter((p) => p.id !== Number(node.dataset.piece)),
        );
    });
    focus(null);
  }
  return { pieces, setPieces, active, focus, selected, change, merge };
}

export function JellyPlay({
  team,
  role,
  paused,
  onPop,
}: {
  team: ReturnType<typeof usePieces>;
  role: Role;
  paused: boolean;
  onPop: () => void;
}) {
  const { pieces, setPieces, focus, merge, active } = team;
  const serial = useRef(0);
  const drag = useRef<Drag | null>(null);
  const neck = useRef<SVGGElement>(null);
  const current = useRef({ role, onPop, merge, count: pieces.length });
  useEffect(() => {
    current.current = { role, onPop, merge, count: pieces.length };
  });
  useEffect(() => {
    const canvas =
      document.querySelector<HTMLCanvasElement>(".star-stage canvas");
    if (!canvas) return;
    const events = new AbortController();
    const options = { signal: events.signal };
    canvas.addEventListener(
      "pointerdown",
      (e) => {
        if (
          !e.isPrimary ||
          e.button !== 0 ||
          canvas.dataset.section === "roles"
        )
          return;
        if (current.current.count >= MINI_LIMIT) return;
        focus(null);
        drag.current = {
          x: e.clientX,
          y: e.clientY,
          id: null,
          offsetX: 0,
          offsetY: 0,
        };
      },
      options,
    );
    const move = (e: globalThis.PointerEvent) => {
      const d = drag.current;
      if (!d || !e.isPrimary) return;
      const from = center();
      const distance = Math.hypot(e.clientX - d.x, e.clientY - d.y);
      if (d.id === null) {
        if (distance < Math.min(68, from.size * 0.15)) return;
        const id = ++serial.current;
        d.id = id;
        const copy = {
          id,
          role:
            forms.find(
              (item) =>
                item.name ===
                canvas.closest(".playground")?.getAttribute("data-role"),
            ) ?? current.current.role,
          x: e.clientX / innerWidth,
          y: e.clientY / innerHeight,
        };
        setPieces((list) =>
          list.length < MINI_LIMIT ? [...list, copy] : list,
        );
        focus(id);
        current.current.onPop();
      }
      const pad = Math.min(92, innerWidth * 0.115);
      const x = Math.max(
        pad,
        Math.min(innerWidth - pad, e.clientX - d.offsetX),
      );
      const y = Math.max(
        75 + pad * 0.85,
        Math.min(innerHeight - 122 - pad * 0.5, e.clientY - d.offsetY),
      );
      if (distance <= 3) return;
      const piece = document.querySelector<HTMLElement>(
        `[data-piece="${d.id}"]`,
      );
      if (piece) {
        piece.style.left = x + "px";
        piece.style.top = y + "px";
      }
      const length = Math.hypot(from.x - x, from.y - y);
      const reach =
        from.size * (d.offsetX !== 0 || d.offsetY !== 0 ? 0.59 : 0.88);
      const strength = Math.max(0, 1 - (length / reach) ** 3);
      if (neck.current) {
        neck.current.style.opacity = String(Math.min(1, strength * 5));
        neck.current.setAttribute(
          "transform",
          `translate(${from.x} ${from.y}) rotate(${(Math.atan2(y - from.y, x - from.x) * 180) / Math.PI}) scale(${length / 100} ${(strength * from.size) / 520})`,
        );
      }
    };
    function release(e: globalThis.PointerEvent) {
      const d = drag.current;
      if (!d || !e.isPrimary) return;
      drag.current = null;
      if (neck.current) neck.current.style.opacity = "0";
      if (d.id !== null) {
        const piece = document.querySelector<HTMLElement>(
          `[data-piece="${d.id}"]`,
        );
        if (piece) {
          const x = piece.offsetLeft / innerWidth,
            y = piece.offsetTop / innerHeight;
          piece.style.left = x * 100 + "%";
          piece.style.top = y * 100 + "%";
          setPieces((list) =>
            list.map((item) => (item.id === d.id ? { ...item, x, y } : item)),
          );
        }
      }
      const pos = center();
      if (
        d.id !== null &&
        Math.hypot(e.clientX - d.x, e.clientY - d.y) > 8 &&
        Math.hypot(
          e.clientX - d.offsetX - pos.x,
          e.clientY - d.offsetY - pos.y,
        ) <
          pos.size * 0.25
      ) {
        current.current.merge(d.id);
        current.current.onPop();
      }
    }
    window.addEventListener("pointermove", move, options);
    window.addEventListener("pointerup", release, options);
    window.addEventListener("pointercancel", release, options);
    return () => events.abort();
  }, [focus, setPieces]);
  function pick(e: PointerEvent<HTMLButtonElement>, piece: Piece) {
    if (!e.isPrimary) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    focus(piece.id);
    drag.current = {
      id: piece.id,
      x: e.clientX,
      y: e.clientY,
      offsetX: e.clientX - piece.x * innerWidth,
      offsetY: e.clientY - piece.y * innerHeight,
    };
  }
  return (
    <>
      {!paused && (
        <svg className="jelly-bridge" aria-hidden="true">
          <defs>
            <linearGradient id="tether" x2="0" y2="1">
              <stop stopColor="var(--juice)" />
              <stop offset=".22" stopColor="var(--juice)" />
              <stop offset=".34" stopColor="#fff9" />
              <stop offset=".39" stopColor="var(--juice)" />
              <stop offset=".56" stopColor="var(--juice)" />
              <stop offset=".7" stopColor="var(--berry)" />
              <stop offset="1" stopColor="var(--juice)" />
            </linearGradient>
          </defs>
          <g ref={neck} opacity="0">
            <path
              fill="url(#tether)"
              d="M4 -55 C32 -56 31 -12 55 -12 C80 -12 70 -42 96 -40 L96 40 C70 42 80 12 55 12 C31 12 32 56 4 55Z"
            />
            <path fill="#fff9" d="M30 -23 Q55 -2 79 -19 Q58 0 30 -23Z" />
          </g>
        </svg>
      )}
      {pieces.map((piece) => (
        <button
          type="button"
          key={piece.id}
          data-piece={piece.id}
          aria-label={"Select mini " + piece.role.name}
          aria-pressed={piece.id === active}
          className="jelly-piece"
          style={{ left: piece.x * 100 + "%", top: piece.y * 100 + "%" }}
          onPointerDown={(e) => pick(e, piece)}
          onClick={(e) => {
            if (!e.detail) focus(piece.id);
          }}
          onKeyDown={(e) => {
            if (e.key === "Delete") merge(piece.id);
            if (e.key === "Escape") focus(null);
          }}
        >
          <JellyFallback key={piece.role.name} role={piece.role} />
          <span>{piece.role.name}</span>
        </button>
      ))}
    </>
  );
}

export function Opening({ finish }: { finish: () => void }) {
  useEffect(() => {
    // Keep the star at its first pose during cold GPU startup and hydration.
    // Start the whole timeline on one paint, or proceed on a slow device.
    const root = document.querySelector<HTMLElement>(".playground");
    let timer = 0,
      frame = 0,
      stable = 0;
    const start = performance.now();
    let last = start;
    function begin(now: number) {
      stable = now - last < 38 ? stable + 1 : 0;
      last = now;
      if (
        (stable < 4 ||
          (!root?.querySelector("canvas[data-ready]") && now - start < 360)) &&
        now - start < 1000
      ) {
        frame = requestAnimationFrame(begin);
        return;
      }
      root?.setAttribute("data-playing", "");
      timer = window.setTimeout(finish, 5220);
    }
    frame = requestAnimationFrame(begin);
    const controller = new AbortController();
    for (const event of [
      "pointerdown",
      "keydown",
      "wheel",
      "touchstart",
      "scroll",
    ])
      window.addEventListener(event, finish, {
        signal: controller.signal,
        passive: true,
      });
    if (
      (location.hash && location.hash !== "#be") ||
      scrollY > 20 ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      finish();
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      root?.removeAttribute("data-playing");
      controller.abort();
    };
  }, [finish]);
  return (
    <div className="jelly-opening" aria-hidden="true">
      <div className="splash" />
      <div className="orbit-cast">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="orbit-arm" style={{ rotate: i * 60 + "deg" }}>
            <div className="orbit-link" />
            <div className="orbit-guest">
              <div style={{ rotate: -i * 60 + "deg" }}>
                <JellyFallback role={adjacent(star, i + 1)} />
                <JellyFallback role={adjacent(star, i + 7)} />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
