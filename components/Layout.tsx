import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/router";
import PaperHeader from "./PaperHeader";
import StarMark from "./StarMark";
import { pages } from "../lib/paper";
import { illustrate } from "../lib/paperInk";
import { playPaperSound } from "../lib/paperSounds";

const extra: Record<string, [string, number]> = {
  "/terms": ["Terms", 4], "/dashboard": ["Dashboard", 1],
  "/404": ["Page not found", 3],
};

export default function Layout({ children }: { children: ReactNode }) {
  const { pathname } = useRouter();
  const index = pages.findIndex(entry => entry[4] === pathname);
  const [title, drawing] = index >= 0 ? [pages[index][0], index] : extra[pathname] ?? ["Account", 0];
  // Paint during commit so the incoming transition snapshot includes the ink.
  const plate = useRef<HTMLCanvasElement | null>(null);
  const paint = useCallback((node: HTMLCanvasElement | null) => {
    plate.current = node;
    if (!node) return;
    const width = node.clientWidth;
    if (!width) {
      node.width = 5;
      node.height = 3;
      return;
    }
    node.width = Math.min(900, Math.ceil(width * Math.max(1.5, window.devicePixelRatio) / 5) * 5);
    node.height = node.width * 3 / 5;
    illustrate(node, drawing);
  }, [drawing]);
  const viewport = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(0);
  const [count, setCount] = useState(1);

  const turnTarget = useRef<number | null>(null);
  function turn(direction: number) {
    const box = viewport.current!;
    const stride = box.getBoundingClientRect().width + 40;
    const last = Math.round((box.scrollWidth - box.clientWidth) / stride);
    const from = turnTarget.current ?? Math.round(box.scrollLeft / stride);
    const next = Math.min(last, Math.max(0, from + direction));
    if (from === next) return;
    playPaperSound("turn", 420);
    turnTarget.current = next;
    box.scrollTo({
      left: next * stride,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
  }

  // Each printed column is one viewport wide. Keep links, focus and fragment
  // navigation on their corresponding sheet when the reader changes size.
  useEffect(() => {
    const box = viewport.current!;
    let frame = 0;
    let stride: number;
    let page = -1;
    const sync = () => {
      const left = box.scrollLeft;
      if (turnTarget.current !== null && Math.abs(left - turnTarget.current * stride) < 1)
        turnTarget.current = null;
      const next = Math.round(left / stride);
      if (next !== page) {
        page = next;
        setCurrent(next);
      }
    };
    function show(target: Element) {
      const left = (target.getClientRects()[0] ?? target.getBoundingClientRect()).left - box.getBoundingClientRect().left + box.scrollLeft;
      turnTarget.current = null;
      box.scrollLeft = Math.floor((left + 2) / stride) * stride;
      sync();
    }
    function jump() {
      const target = document.getElementById(location.hash.slice(1));
      if (target && box.contains(target)) show(target);
    }
    function focus(e: FocusEvent) {
      if (e.target instanceof Element && box.contains(e.target)) show(e.target);
    }
    function measure() {
      stride = box.getBoundingClientRect().width + 40;
      setCount(Math.max(1, Math.round((box.scrollWidth + 40) / stride)));
      turnTarget.current = null;
      box.scrollLeft = Math.round(box.scrollLeft / stride) * stride;
      sync();
    }
    function update() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    }
    function key(e: KeyboardEvent) {
      if (e.altKey || e.metaKey || e.ctrlKey || document.querySelector("dialog[open], #menu:not([hidden])") ||
          (e.target instanceof Element && e.target.closest("input,textarea,select"))) return;
      if (["ArrowRight","ArrowLeft","PageUp","PageDown"].includes(e.key)) {
        e.preventDefault();
        turn(["ArrowLeft","PageUp"].includes(e.key) ? -1 : 1);
      }
    }
    const observer = new ResizeObserver(update);
    const artwork = new ResizeObserver(([entry]) => {
      const node = plate.current;
      if (node && entry.contentRect.width * window.devicePixelRatio > node.width + 5 && node.width < 900)
        paint(node);
    });
    if (plate.current) artwork.observe(plate.current);
    const changes = new MutationObserver(update);
    observer.observe(box);
    changes.observe(box, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ["open","hidden"] });
    box.addEventListener("focusin", focus);
    box.addEventListener("scroll", sync);
    window.addEventListener("hashchange", jump);
    window.addEventListener("keydown", key);
    measure();
    jump();
    return () => {
      observer.disconnect();
      artwork.disconnect();
      changes.disconnect();
      cancelAnimationFrame(frame);
      box.removeEventListener("focusin", focus);
      box.removeEventListener("scroll", sync);
      window.removeEventListener("hashchange", jump);
      window.removeEventListener("keydown", key);
    };
  }, [pathname, paint]);


  return (
    <div className="reader">
      <div className="paper-home bar"><PaperHeader /></div>
      <aside className="plate">
        <canvas ref={paint} width="900" height="540" aria-hidden="true" />
        <div>{title}</div>
        <a href="/">All sections</a>
      </aside>
      <svg className="seam" viewBox="0 0 100 800" preserveAspectRatio="none" aria-hidden="true">
        <path d="M33 -1 C190 148 -48 229 50 400 C132 548 -90 672 62 801" />
      </svg>
      <a className="seal" href="/" aria-label="Return home"><StarMark /></a>
      <main id="main-content" tabIndex={-1}>
        <div ref={viewport} className="leaves">{children}</div>
        {count > 1 && <nav className="turn" aria-label="Page controls">
          <button disabled={!current} onClick={() => turn(-1)} aria-label="Previous page">Prev</button>
          <span aria-live="polite">{current + 1} / {count}</span>
          <button disabled={current >= count - 1} onClick={() => turn(1)} aria-label="Next page">Next</button>
        </nav>}
      </main>
    </div>
  );
}
