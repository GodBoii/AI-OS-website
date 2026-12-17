import { useEffect, useRef, useState, type PointerEvent } from "react";
import { adjacent, star, forms, type Role } from "./roles";
import JellyFallback from "./JellyFallback";

type Piece = { id: number; role: Role; x: number; y: number };
type Drag = {
  id: number | null;
  x: number;
  y: number;
  offsetX: number;
  offsetY: number;
};
type Point = { x: number; y: number };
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
    nodes.forEach((node) => {
      if (id !== undefined && node.dataset.piece !== String(id)) return;
      const box = node.getBoundingClientRect();
      if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
        const anim = node.animate(
          [
            { translate: "-50% -50%" },
            {
              translate: `calc(-50% + ${target.x - box.left - box.width / 2}px) calc(-50% + ${target.y - box.top - box.height / 2}px)`,
              scale: 0.05,
            },
          ],
          { duration: 360, easing: "ease-in", fill: "forwards" },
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
  const [bridge, connect] = useState<{ from: Point; to: Point } | null>(null);
  const current = useRef({ role, onPop, merge });
  useEffect(() => {
    current.current = { role, onPop, merge };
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
        setPieces((list) => [...list.slice(-7), copy]);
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
      if (distance > 3)
        setPieces((list) =>
          list.map((piece) =>
            piece.id === d.id
              ? { ...piece, x: x / innerWidth, y: y / innerHeight }
              : piece,
          ),
        );
      const length = Math.hypot(from.x - x, from.y - y);
      connect(length < from.size * 0.98 ? { from, to: { x, y } } : null);
    };
    function release(e: globalThis.PointerEvent) {
      const d = drag.current;
      if (!d || !e.isPrimary) return;
      drag.current = null;
      connect(null);
      const pos = center();
      if (
        d.id !== null &&
        Math.hypot(e.clientX - d.x, e.clientY - d.y) > 8 &&
        Math.hypot(e.clientX - pos.x, e.clientY - pos.y) < pos.size * 0.25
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
      {bridge && !paused && (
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
          <g
            transform={`translate(${bridge.from.x} ${bridge.from.y}) rotate(${(Math.atan2(bridge.to.y - bridge.from.y, bridge.to.x - bridge.from.x) * 180) / Math.PI}) scale(${Math.hypot(bridge.to.y - bridge.from.y, bridge.to.x - bridge.from.x) / 100} 1)`}
          >
            <path
              fill="url(#tether)"
              d="M8 -39 C38 -6 75 -6 94 -30 L94 30 C75 6 38 6 8 39Z"
            />
            <path fill="#ffffffba" d="M36 -14 Q62 -9 78 -13 Q61 -7 36 -14Z" />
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
    const timer = setTimeout(finish, 4020);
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
