import { useCallback, useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { ArrowLeft, ArrowRight, LayoutGrid } from "lucide-react";
import PaperHeader from "./PaperHeader";
import { pages } from "../lib/paper";
import { illustrate } from "../lib/paperInk";
import { playPaperSound } from "../lib/paperSounds";

const extra: Record<string, [string, number]> = {
  "/terms": ["Terms", 4],
  "/404": ["Page not found", 3],
};

function SectionDial({ index, pathname }: { index: number; pathname: string }) {
  const [preview, setPreview] = useState<number | null>(null);
  const shown = preview ?? index;
  const [title, drawing] =
    shown >= 0 ? [pages[shown][0], shown] : (extra[pathname] ?? ["Account", 0]);
  const paint = useCallback(
    (node: HTMLCanvasElement | null) => {
      if (!node) return;
      illustrate(node, drawing);
    },
    [drawing],
  );

  function adjacent(step: number) {
    const [name, , url] = pages[(index + step + pages.length) % pages.length];
    const Icon = step < 0 ? ArrowLeft : ArrowRight;
    return (
      <Link
        href={url}
        aria-label={name}
        title={name}
        onClick={() => playPaperSound("turn", 360)}
      >
        <Icon size={19} aria-hidden />
      </Link>
    );
  }

  return (
    <nav className="plate" aria-label="Sections">
      <div className="dial" onMouseLeave={() => setPreview(null)}>
        <canvas ref={paint} width="900" height="540" aria-hidden="true" />
        {index >= 0 && (
          <>
            <svg className="scale" viewBox="0 0 400 400" aria-hidden="true">
              <circle cx="200" cy="200" r="175" />
              {Array.from({ length: 96 }, (_, i) => (
                <path
                  key={i}
                  transform={`rotate(${i * 3.75} 200 200)`}
                  d={
                    i % 12 === 0
                      ? "M200 25v20"
                      : i % 3 === 0
                        ? "M200 25v10"
                        : "M200 25v4"
                  }
                />
              ))}
              <path
                className="needle"
                style={{ transform: `rotate(${shown * 45}deg)` }}
                d="M194 41L200 58L206 41Z"
              />
            </svg>
            <div className="stations">
              {pages.map(([name, , url], i) => (
                <Link
                  key={url}
                  prefetch={false}
                  href={url}
                  aria-label={name}
                  title={name}
                  aria-current={index === i ? "page" : undefined}
                  style={{
                    transform: `rotate(${i * 45}deg) translateY(var(--radius)) rotate(${-i * 45}deg)`,
                  }}
                  onMouseEnter={() => setPreview(i)}
                  onMouseLeave={() => setPreview(null)}
                  onFocus={() => setPreview(i)}
                  onBlur={() => setPreview(null)}
                  onClick={() => playPaperSound("turn", 360)}
                >
                  <span>0{i + 1}</span>
                  <span>{name}</span>
                </Link>
              ))}
            </div>
          </>
        )}
      </div>
      <div className="chapter">
        {index >= 0 && adjacent(-1)}
        <span>{title}</span>
        {index >= 0 && adjacent(1)}
      </div>
      <a className="all-sections" href={index >= 4 ? "/#2" : "/"}>
        <LayoutGrid size={14} aria-hidden /> All sections
      </a>
    </nav>
  );
}

export default function Layout({ children }: { children: ReactNode }) {
  const { pathname } = useRouter();
  const index = pages.findIndex((entry) => entry[2] === pathname);
  return (
    <div className="reader">
      <div className="paper-home bar">
        <PaperHeader />
      </div>
      <SectionDial key={pathname} index={index} pathname={pathname} />
      <main id="main-content" tabIndex={-1}>
        <div className="leaves">{children}</div>
      </main>
    </div>
  );
}
