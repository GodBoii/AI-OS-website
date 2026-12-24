import { useEffect, useRef } from "react";
import { useRouter } from "next/router";
import SEO from "../components/SEO";
import PaperHeader from "../components/PaperHeader";
import { Volume2 } from "lucide-react";
import { pages, mountPaper } from "../lib/paper";

export default function Home() {
  const router = useRouter();
  const entering = useRef(false);

  async function openDetail(event: React.MouseEvent<HTMLAnchorElement>) {
    if (
      event.button ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    )
      return;
    event.preventDefault();
    if (entering.current) return;
    entering.current = true;
    const canvas = Array.from(
      event.currentTarget.querySelectorAll("canvas"),
    ).find((node) => node.offsetWidth);
    const path = event.currentTarget.pathname;
    const navigate = async () => {
      if (await router.push(path)) {
        document.getElementById("main-content")?.focus({ preventScroll: true });
      }
    };
    try {
      if (
        typeof document.startViewTransition === "function" &&
        !matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        if (canvas) canvas.style.viewTransitionName = "ink-drawing";
        await document.startViewTransition(navigate).finished;
      } else {
        await navigate();
      }
    } catch (error) {
      if (!(error as { cancelled?: boolean }).cancelled) location.assign(path);
    } finally {
      if (canvas) canvas.style.viewTransitionName = "";
      entering.current = false;
    }
  }

  const root = useRef<HTMLDivElement>(null);
  useEffect(() => mountPaper(root.current), []);
  return (
    <>
      <SEO description="Aetheria AI is a workspace for chat, coding, and desktop tasks you can review and approve. Download it for Windows, Linux, or Android." />
      <div ref={root} className="paper-home" data-intro="logo">
        <PaperHeader />
        <button id="hear-sketch" hidden>
          <Volume2 size={16} aria-hidden="true" /> Hear sketch
        </button>
        <main id="main-content" tabIndex={-1}>
          <h1 className="sr-only">Aetheria AI workspace for chat, coding and computer use</h1>
          <svg id="sheet" aria-hidden="true">
            <g id="areas" />
            <g id="lines" />
          </svg>
          <div id="items">
            {pages.slice(0, 4).map(([title, subtitle, url]) => (
              <a
                key={title}
                className="tile"
                href={url}
                onClick={openDetail}
                onMouseEnter={(e) =>
                  void router.prefetch(e.currentTarget.pathname)
                }
                onFocus={(e) => void router.prefetch(e.currentTarget.pathname)}
              >
                <canvas width="900" height="540" aria-hidden="true" />
                <strong>
                  <span>{title}</span>
                </strong>
                <small>{subtitle}</small>
              </a>
            ))}
          </div>
          <button id="star" aria-label="Show page 2">
            <svg viewBox="-64 -64 128 128">
              <circle r="37" />
              <path d="M0 -64 C5 -18 12 -6 64 0 C13 5 5 17 0 64 C-5 18 -13 5 -64 0 C-13 -5 -5 -18 0 -64Z" />
            </svg>
          </button>
        </main>
        <footer>
          <button aria-label="Page 1" aria-pressed="true">
            01
          </button>
          <em aria-hidden="true">/</em>
          <button aria-label="Page 2" aria-pressed="false">
            02
          </button>
        </footer>
      </div>
    </>
  );
}
