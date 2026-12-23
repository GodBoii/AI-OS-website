import { useRef, useState } from "react";
import {
  MessageCircle,
  Code2,
  Monitor,
  Download,
  RotateCcw,
} from "lucide-react";
import s from "../styles/demos.module.css";

const modes = [
  {
    label: "Chat",
    icon: MessageCircle,
    title: "Name the night hike",
    prompt: "Suggest a short title for a midnight walk in the mountains.",
  },
  {
    label: "Code",
    icon: Code2,
    title: "Change the sky",
    prompt: "Update the poster’s sky colour and show me the result.",
  },
  {
    label: "Computer",
    icon: Monitor,
    title: "Save the artwork",
    prompt:
      "Give the finished poster a filename and save it as an editable SVG.",
  },
];
const titles = ["Night Shift", "After Dark", "Moon Walk"];
const colours = ["#bc4827", "#235851", "#384577"];

export default function PosterStudio() {
  const [mode, setMode] = useState(0);
  const [title, setTitle] = useState(titles[0]);
  const [sky, setSky] = useState(colours[0]);
  const art = useRef<SVGSVGElement>(null);
  const name = title.toLowerCase().replace(" ", "-") + ".svg";
  const current = modes[mode];

  function download() {
    if (!art.current) return;
    const svg = new XMLSerializer().serializeToString(art.current);
    const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <section className={s.demo} aria-label="Poster project">
      <div className={s.tabs} role="group" aria-label="Workspace">
        {modes.map(({ label, icon: Icon }, i) => (
          <button
            key={label}
            aria-pressed={i === mode}
            onClick={() => setMode(i)}
          >
            <Icon size={16} />
            {label}
          </button>
        ))}
      </div>
      <div className={s.studio}>
        <svg
          className={s.poster}
          role="img"
          aria-label={title + " mountain poster"}
          ref={art}
          viewBox="0 0 300 400"
          width="900"
          height="1200"
          xmlns="http://www.w3.org/2000/svg"
        >
          <rect width="300" height="400" fill="#fff4d9" />
          <rect x="12" y="12" width="276" height="376" fill={sky} />
          <g fill="#fff4d9" textAnchor="middle">
            <text
              x="150"
              y="46"
              fontFamily="monospace"
              fontSize="12"
              letterSpacing="3"
            >
              ALPINE CLUB
            </text>
            <text
              x="150"
              y="102"
              fontFamily="Georgia,serif"
              fontSize="52"
              letterSpacing="-3"
            >
              {title}
            </text>
            <circle cx="176" cy="206" r="66" />
            {[
              [46, 143],
              [240, 133],
              [77, 179],
              [259, 192],
              [104, 123],
            ].map(([x, y]) => (
              <path
                key={x}
                transform={`translate(${x} ${y})`}
                d="M0-10Q1 0 8 0Q1 0 0 10Q-1 0-8 0Q-1 0 0-10"
              />
            ))}
          </g>
          <path
            fill="#21221d"
            d="M12 268L68 211L94 224L137 171L151 189L160 192L188 234L213 207L235 227L246 219L288 277V388H12Z"
          />
          <path
            fill="#fff4d9"
            d="M24 262L67 217L52 242L66 234L43 268L57 241ZM70 267L137 175L129 209L111 228L121 207ZM97 271L141 213L132 244L124 241ZM171 264L214 212L202 238L195 235ZM224 255L247 224L243 243Z"
          />
          {Array.from({ length: 14 }, (_, i) => (
            <path
              key={i}
              d={`M12 ${280 + i * 5} Q80 ${259 + i * 6} 150 ${285 + i * 5} T288 ${279 + i * 5}`}
              stroke="#fff4d9"
              fill="none"
              strokeWidth={i % 3 === 0 ? 1.4 : 0.6}
            />
          ))}
          <text
            x="150"
            y="374"
            textAnchor="middle"
            fontFamily="monospace"
            fill="#fff4d9"
            fontSize="13"
            letterSpacing="2"
          >
            12 OCT / 00:00
          </text>
        </svg>
        <div>
          <small>Poster demo · 0{mode + 1} / 03</small>
          <h2>{current.title}</h2>
          <p>“{current.prompt}”</p>
          {mode === 0 && (
            <div className={s.choices}>
              {titles.map((t) => (
                <button
                  key={t}
                  aria-pressed={title === t}
                  onClick={() => setTitle(t)}
                >
                  {t}
                </button>
              ))}
            </div>
          )}
          {mode === 1 && (
            <>
              <code>fill: {sky}</code>
              <div className={s.choices}>
                {colours.map((c, i) => (
                  <button
                    key={c}
                    className={s.swatch}
                    style={{ background: c }}
                    aria-label={["Rust", "Pine", "Indigo"][i]}
                    aria-pressed={sky === c}
                    onClick={() => setSky(c)}
                  />
                ))}
              </div>
            </>
          )}
          {mode === 2 && (
            <>
              <code>{name}</code>
              <button className={s.action} onClick={download}>
                <Download size={16} />
                Download SVG
              </button>
            </>
          )}
          <button
            className={s.reset}
            onClick={() => {
              setSky(colours[0]);
              setTitle(titles[0]);
              setMode(0);
            }}
          >
            <RotateCcw size={13} /> Reset poster
          </button>
        </div>
      </div>
    </section>
  );
}
