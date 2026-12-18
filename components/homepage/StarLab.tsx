import { useEffect, useRef, useState } from "react";
import { PencilLine, RotateCcw, Check, X, Undo2 } from "lucide-react";
import { surprises, type Form, type Stroke } from "../../lib/starForms";
import styles from "../../styles/constellation.module.css";

const sculptures = ["Star", ...surprises] as const;
const cycleMs = 5500;

export default function StarLab({
  paused,
  onForm,
}: {
  paused: boolean;
  onForm: (form: Form) => void;
}) {
  const [drawing, setDrawing] = useState(false);
  const [form, setForm] = useState<Form>("Star");
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const pen = useRef<number | null>(null);
  const sculpture = useRef<HTMLButtonElement>(null);
  function show(next: Form) {
    pen.current = null;
    setDrawing(false);
    setStrokes([]);
    setForm(next);
    onForm(next);
  }
  const index = typeof form === "string" ? sculptures.indexOf(form) : -1;
  const next = sculptures[(index + 1) % sculptures.length];
  useEffect(() => {
    if (paused || drawing || index === -1) return;
    const timer = window.setInterval(() => {
      const button = sculpture.current;
      if (
        !button ||
        document.hidden ||
        !button.offsetWidth ||
        button.closest("[data-tucked]") ||
        document.querySelector("[data-intro]")
      )
        return;
      setForm(next);
      onForm(next);
    }, cycleMs);
    return () => window.clearInterval(timer);
  }, [paused, drawing, index, next, onForm]);

  function point(e: React.PointerEvent<SVGSVGElement>): [number, number] {
    const r = e.currentTarget.getBoundingClientRect();
    const unit = (value: number) => Math.min(1, Math.max(0, value));
    return [
      unit((e.clientX - r.left) / r.width),
      unit((e.clientY - r.top) / r.height),
    ];
  }
  return (
    <div className={styles.lab} data-drawing={drawing}>
      <span className="sr-only">
        {drawing
          ? "Draw your shape, then choose Bring to life"
          : typeof form === "string"
            ? form
            : "Your drawing"}
      </span>
      {drawing ? (
        <svg
          className={styles.pad}
          data-sketchpad=""
          aria-label="Draw a shape"
          viewBox="0 0 1 1"
          onPointerDown={(e) => {
            if (!e.isPrimary || e.button !== 0 || strokes.length >= 60) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            pen.current = e.pointerId;
            setStrokes([...strokes, [point(e)]]);
          }}
          onPointerMove={(e) => {
            if (pen.current !== e.pointerId) return;
            const p = point(e);
            setStrokes((all) => {
              const stroke = all[all.length - 1];
              if (!stroke || stroke.length >= 1400) return all;
              const last = stroke[stroke.length - 1];
              if (Math.hypot(p[0] - last[0], p[1] - last[1]) < 0.005)
                return all;
              return [...all.slice(0, -1), [...stroke, p]];
            });
          }}
          onLostPointerCapture={() => {
            pen.current = null;
          }}
        >
          {!strokes.length && (
            <text
              x=".5"
              y=".53"
              textAnchor="middle"
              fill="#ebdeff"
              fontSize=".068"
            >
              Draw anything
            </text>
          )}
          {strokes.map((stroke, i) => (
            <polyline
              key={i}
              points={[stroke[0], ...stroke].join(" ")}
              fill="none"
              stroke="#efceff"
              strokeWidth=".014"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ))}
        </svg>
      ) : (
        <button
          ref={sculpture}
          data-sculpture
          className={styles.hit}
          aria-label={`Next sculpture. Showing ${typeof form === "string" ? form : "your drawing"}`}
          onClick={() => show(next)}
        />
      )}
      <div className={styles.tools}>
        {drawing ? (
          <>
            <button aria-label="Cancel drawing" onClick={() => show(form)}>
              <X />
            </button>
            <button
              aria-label="Undo last stroke"
              disabled={!strokes.length}
              onClick={() => setStrokes(strokes.slice(0, -1))}
            >
              <Undo2 />
            </button>
            <button
              disabled={!strokes.length}
              onClick={() => show({ sketch: strokes })}
            >
              <Check />
              Bring to life
            </button>
          </>
        ) : (
          <>
            <button onClick={() => setDrawing(true)}>
              <PencilLine />
              Draw
            </button>
            {form !== "Star" && (
              <button
                onClick={() => show("Star")}
                aria-label="Restore Aetheria star"
              >
                <RotateCcw />
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
}
