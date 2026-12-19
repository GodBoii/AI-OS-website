import { useEffect, useRef } from "react";
import SEO from "../components/SEO";
import PaperHeader from "../components/PaperHeader";
import { pages, mountPaper } from "../lib/paper";

export default function Home() {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => mountPaper(root.current), []);
  return (
    <>
      <SEO description="Aetheria AI is a workspace for chat, coding, and desktop tasks you can review and approve. Download it for Windows, Linux, or Android." />
      <div ref={root} className="paper-home">
        <PaperHeader />
        <main id="main-content" tabIndex={-1}>
          <svg id="sheet" aria-hidden="true">
            <g id="areas" />
            <g id="lines" />
          </svg>
          <div id="items">
            {pages.slice(0, 4).map(([title, subtitle, , , url]) => (
              <a key={title} className="tile" href={url}>
                <canvas width="900" height="540" aria-hidden="true" />
                <strong>
                  <span>{title}</span>
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 20 20"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                  >
                    <path d="M2 18L18 2M3 2H18V17" />
                  </svg>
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
          <section hidden>
            <button id="back">&larr; &nbsp; All sections</button>
            <canvas width="900" height="540" aria-hidden="true" />
            <h1 />
            <p />
            <a />
          </section>
        </main>
        <footer>
          <button aria-label="Previous page">&larr;</button>
          <span aria-live="polite">01</span>
          <em>/</em>02<button aria-label="Next page">&rarr;</button>
        </footer>
      </div>
    </>
  );
}
