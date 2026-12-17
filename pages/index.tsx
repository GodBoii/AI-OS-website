import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import Head from "next/head";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Pause,
  Play,
  Plus,
  Volume2,
  VolumeX,
} from "lucide-react";
import SEO from "../components/SEO";
import Header from "../components/homepage/Header";
import Footer from "../components/homepage/Footer";
import StarStage from "../components/homepage/StarStage";
import {
  adjacent,
  question,
  star,
  writer,
  coder,
  operator,
  organizer,
  matchRole,
  type Role,
} from "../components/homepage/roles";

import {
  Opening,
  JellyPlay,
  usePieces,
  MINI_LIMIT,
} from "../components/homepage/JellyPlay";
import JellyFallback from "../components/homepage/JellyFallback";
const day = [
  {
    time: "9 am",
    role: organizer,
    ask: "What changed in the brief?",
    title: "Find the latest request.",
    body: "Aetheria checks the project brief in Drive against your latest client email. The launch moved to Friday, and the pricing page needs an update.",
    image: "/drive-mail.png",
    alt: "Aetheria comparing Gmail and Drive results",
  },
  {
    time: "2 pm",
    role: coder,
    ask: "Update the pricing page.",
    title: "Work in your repo.",
    body: "Open the GitHub workspace, check the branch, and review the changes to the page before you commit.",
    image: "/github.png",
    alt: "GitHub branch and change review inside Aetheria",
  },
  {
    time: "5 pm",
    role: writer,
    ask: "Draft a note for the client.",
    title: "Wrap up the day.",
    body: "Turn the changes into a short email with the new launch date and a link to the updated page. Give it a final read before you send it.",
  },
];
const steps = [
  [
    "Choose the folder.",
    "Give Aetheria access to the launch assets you want to organize.",
  ],
  [
    "Break the job down.",
    "Group the screenshots, match each one to a page, and suggest a clearer file name.",
  ],
  [
    "Review the changes.",
    "Check the proposed names and decide whether to go ahead.",
  ],
];
const questions = [
  [
    "Where can I use Aetheria?",
    "Download the app for Windows, Linux, or Android. The downloads page lists current versions and system requirements.",
  ],
  [
    "Can I try it for free?",
    "Yes. The Core plan includes a daily token allowance. You can check your usage in the dashboard.",
  ],
  [
    "Which apps can I connect?",
    "The plugin catalog includes Gmail, Google Drive, GitHub, and more. Choose the accounts you want to connect for your project.",
  ],
  [
    "Can I review desktop actions?",
    "Yes. Choose the folder Aetheria can work in and review permission requests before approving a task.",
  ],
  [
    "How do I change the star?",
    "Tap to cycle through roles, or type a role like designer, analyst, or teacher. Pull a mini out, tap it to change its role, then drag it back to merge. The preview runs here in your browser.",
  ],
];

function Approval() {
  const [answer, decide] = useState<"approve" | "skip" | null>(null);
  return (
    <section className="story-row approval" id="result-story-title">
      <div className="illustration">
        <span data-star={operator.name} />
      </div>
      <div className="story-copy">
        <h2>You get the last word.</h2>
        <p>
          Try a sample permission request. This demo won’t touch your files.
        </p>
        <p className="syrup" aria-live="polite">
          {answer === null
            ? "Rename 12 screenshots in Launch assets?"
            : answer === "approve"
              ? "Approved. All 12 screenshots have new names."
              : "Skipped. Your file names stay as they are."}
        </p>
        <div className="demo-actions">
          {answer ? (
            <button onClick={() => decide(null)}>Try again</button>
          ) : (
            <>
              <button onClick={() => decide("approve")}>Approve</button>
              <button onClick={() => decide("skip")}>Skip</button>
            </>
          )}
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  const [selected, select] = useState<Role>(star);
  const [query, setQuery] = useState("");
  const [pulse, bump] = useState(0);
  const [paused, setPaused] = useState(false);
  const [sound, setSound] = useState(false);
  const audio = useRef<AudioContext | null>(null);
  const team = usePieces();
  const [intro, showIntro] = useState(true);
  const finish = useCallback(() => showIntro(false), []);
  useEffect(() => {
    if (intro || paused || query || team.pieces.length) return;
    const events = new AbortController();
    const signal = events.signal;
    let timer: number;
    let pressed = false;
    function reset() {
      clearTimeout(timer);
      timer = window.setTimeout(advance, 4600);
    }
    function advance() {
      const section =
        document.querySelector<HTMLCanvasElement>(".star-stage canvas")?.dataset
          .section;
      if (
        !document.hidden &&
        !pressed &&
        (section === "hero" || section === "roles") &&
        !document.activeElement?.matches(
          "input,.reel button,.switcher button",
        ) &&
        !document.querySelector(".menu-toggle[aria-expanded=true]")
      ) {
        select((current) => adjacent(current));
      }
      timer = window.setTimeout(advance, 3400);
    }
    window.addEventListener(
      "pointerdown",
      () => {
        pressed = true;
        reset();
      },
      { signal },
    );
    for (const event of ["pointerup", "pointercancel"])
      window.addEventListener(
        event,
        () => {
          pressed = false;
          reset();
        },
        { signal },
      );
    for (const event of ["scroll", "keydown", "visibilitychange"])
      document.addEventListener(event, reset, { signal, passive: true });
    timer = window.setTimeout(advance, 3600);
    return () => {
      events.abort();
      clearTimeout(timer);
    };
  }, [intro, paused, query, team.pieces.length, pulse]);
  const swipe = useRef<{ x: number; y: number; id: number } | null>(null);
  const moved = useRef(false);
  const previous = useRef(selected);
  useEffect(() => {
    const old = previous.current;
    previous.current = selected;
    const stage = document.querySelector<HTMLElement>(
      '.star-stage:has(canvas[data-section="roles"])',
    );
    const reel = document.querySelector<HTMLElement>(".reel");
    if (!stage || !reel || paused || selected === old) return;
    const step = [-2, -1, 1, 2].find((i) => adjacent(old, i) === selected);
    if (!step) return;
    const mobile = innerWidth <= 720;
    const slots = mobile
      ? [-0.64, -0.38, 0, 0.38, 0.64]
      : [-0.43, -0.27, 0, 0.27, 0.43];
    const width = reel.clientWidth;
    const travel = (node: HTMLElement, index: number) => {
      const source = index + step;
      const start = slots[source + 2] ?? Math.sign(source) * 0.62;
      const ratio =
        index === 0
          ? 600 / Math.max(1, stage.getBoundingClientRect().width)
          : Math.abs(index) === 2
            ? 1 / 0.72
            : 1;
      const dx = (start - slots[index + 2]) * width * ratio;
      const dy = mobile
        ? (Number(index === 0) - Number(source === 0)) *
          ratio *
          reel.clientHeight *
          0.15
        : 0;
      const scale =
        index === 0
          ? 0.54
          : source === 0
            ? 1.65
            : Math.abs(source) > 2
              ? 0.48
              : 1;
      node.animate(
        [
          {
            translate: dx + "px " + dy + "px",
            scale,
            rotate: -step * 10 + "deg",
          },
          {
            translate: -dx * 0.045 + "px -3px",
            scale: 1.04,
            rotate: step * 3 + "deg",
            offset: 0.74,
          },
          { translate: "0px 0px", scale: 1, rotate: "0deg" },
        ],
        { duration: 610, easing: "cubic-bezier(.23,.63,.26,1)" },
      );
    };
    const art =
      stage.querySelector<HTMLElement>("canvas[data-ready]") ??
      stage.querySelector<HTMLElement>(".jelly-pose");
    if (art) travel(art, 0);
    reel
      .querySelectorAll<HTMLElement>("button .jelly-pose")
      .forEach((pose, i) => travel(pose, i < 2 ? i - 2 : i - 1));
  }, [selected, paused]);
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setPaused(media.matches);
    update();
    media.addEventListener("change", update);
    return () => {
      media.removeEventListener("change", update);
      void audio.current?.close();
    };
  }, []);
  function pop() {
    const ctx = (audio.current ??= new AudioContext());
    const note = ctx.createOscillator(),
      gain = ctx.createGain();
    note.frequency.setValueAtTime(310, ctx.currentTime);
    note.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.11);
    gain.gain.setValueAtTime(0.07, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.18);
    note.connect(gain).connect(ctx.destination);
    note.start();
    note.stop(ctx.currentTime + 0.19);
  }
  function choose(role: Role) {
    team.focus(null);
    select(role);
    bump((n) => n + 1);
    setQuery("");
    if (sound) pop();
  }
  function swap(direction = 1) {
    choose(adjacent(selected, direction));
  }
  const current = team.selected?.role ?? selected;
  const next = adjacent(current);
  const title = current.name;
  function change() {
    const role = query.trim() ? matchRole(query) : next;
    if (!team.selected) return choose(role);
    team.change(role);
    setQuery("");
    if (sound) pop();
  }
  return (
    <div className="playground" data-paused={paused} data-intro-active={intro}>
      {intro && <Opening finish={finish} />}

      <JellyPlay
        team={team}
        role={selected}
        paused={paused}
        onPop={() => {
          if (sound) pop();
        }}
      />
      <Head>
        <link rel="preload" as="image" href="/jelly-cast.webp" />
      </Head>
      <SEO />
      <Header
        streamlined
        motionControl={{ paused, toggle: () => setPaused(!paused) }}
      />
      <StarStage
        selected={selected}
        paused={paused}
        pulse={pulse}
        onSwap={swap}
      />
      <main id="main-content" tabIndex={-1}>
        <section className="meet" id="be" data-chapter>
          <div className="knobs">
            <button
              aria-label={paused ? "Resume animation" : "Pause animation"}
              onClick={() => setPaused(!paused)}
            >
              {paused ? <Play /> : <Pause />}
            </button>
            <button
              aria-label={sound ? "Mute sound" : "Enable sound"}
              onClick={() => {
                if (!sound) pop();
                setSound(!sound);
              }}
            >
              {sound ? <Volume2 /> : <VolumeX />}
            </button>
          </div>

          <div className="opening">
            <h1 id="hero-title" aria-label="What do you want your AI to be?">
              {"What do you want your AI to be?".split(" ").map((word, i) => (
                <span
                  aria-hidden="true"
                  key={i}
                  style={{ animationDelay: 4230 + Math.abs(3 - i) * 54 + "ms" }}
                >
                  {word}{" "}
                </span>
              ))}
            </h1>
            <p>
              {selected === star
                ? "Aetheria AI brings your chats, code, and desktop tasks into one workspace. Pick a role and watch it change."
                : selected.description}
            </p>
          </div>
          <div className="poster">
            <span
              data-home={current === star}
              key={title}
              aria-hidden="true"
              style={{
                fontSize: title.length >= 9 ? "min(16vw,30svh)" : undefined,
              }}
            >
              {title}
            </span>
            <div data-star="selected" />
          </div>
          <div className="console-row">
            <a className="scroll-cue" href="#roles">
              <ArrowDown size={19} /> Scroll to explore
            </a>
            <div className="swap-area" data-team={team.pieces.length > 0}>
              <span>
                {team.pieces.length >= MINI_LIMIT
                  ? "Six minis are out. Drag one back to make room."
                  : team.selected
                    ? "Swap its role or drag it back to merge."
                    : paused
                      ? "Tap to switch roles."
                      : selected === star
                        ? "Pull the star to make a mini jelly."
                        : "Give it a pull and watch a piece pop off."}
              </span>
              <form
                className="syrup"
                onSubmit={(e) => {
                  e.preventDefault();
                  change();
                }}
              >
                <label htmlFor="role">
                  {next === star && !query
                    ? "Back to"
                    : (team.selected ? "Make this " : "Make it ") +
                      (/^[aeiou]/i.test(query.trim() || next.name)
                        ? "an"
                        : "a")}
                </label>
                <input
                  id="role"
                  autoComplete="off"
                  maxLength={48}
                  placeholder={
                    next === star ? "Aetheria" : next.name.toLowerCase()
                  }
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  aria-label="Preview a role or task"
                />
                {team.pieces.length > 0 && (
                  <button
                    type="button"
                    className="merge"
                    onClick={() => {
                      team.merge();
                      if (sound) pop();
                    }}
                  >
                    Merge
                  </button>
                )}
                <button
                  type="submit"
                  onPointerUp={(e) => {
                    if (e.pointerType !== "touch") return;
                    const button = e.currentTarget;
                    if (
                      document.elementFromPoint(e.clientX, e.clientY) === button
                    )
                      button.form?.requestSubmit();
                  }}
                  onClick={(e) => {
                    if (
                      "pointerType" in e.nativeEvent &&
                      e.nativeEvent.pointerType === "touch"
                    )
                      e.preventDefault();
                  }}
                >
                  Swap
                </button>
              </form>
            </div>
          </div>
        </section>
        <section className="roles" id="roles">
          <h2>One star, many roles.</h2>
          <div
            className="reel"
            onPointerDown={(e) => {
              if (!e.isPrimary || e.button !== 0) return;
              moved.current = false;
              swipe.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
              const target =
                e.target instanceof Element ? e.target.closest("button") : null;
              (target ?? e.currentTarget).setPointerCapture(e.pointerId);
            }}
            onPointerCancel={() => {
              swipe.current = null;
            }}
            onPointerUp={(e) => {
              const down = swipe.current;
              if (!down || down.id !== e.pointerId) return;
              swipe.current = null;
              const dx = e.clientX - down.x;
              moved.current =
                Math.abs(dx) > 12 || Math.abs(e.clientY - down.y) > 12;
              if (
                Math.abs(dx) > 36 &&
                Math.abs(dx) > Math.abs(e.clientY - down.y)
              )
                swap(dx < 0 ? 1 : -1);
            }}
          >
            <span className="reel-word" key={selected.name} aria-hidden="true">
              {selected.name}
            </span>
            {[-2, -1, 1, 2]
              .map((offset) => adjacent(selected, offset))
              .map((role, slot) => (
                <button
                  key={slot}
                  aria-label={"Show " + role.name}
                  onClick={(event) => {
                    if (!moved.current || event.detail === 0) choose(role);
                  }}
                >
                  <JellyFallback role={role} />
                  <span>{role.name}</span>
                </button>
              ))}
            <div data-star="selected" />
          </div>
          <div className="switcher">
            <button
              className="syrup"
              onClick={() => swap(-1)}
              aria-label="Previous role"
            >
              <ArrowLeft />
            </button>
            <p>
              <strong>{selected.name}</strong>
              <br /> {selected.description}
            </p>
            <button
              className="syrup"
              onClick={() => swap()}
              aria-label="Next role"
            >
              <ArrowRight />
            </button>
          </div>
        </section>
        <section id="workspaces" className="workspace" data-chapter>
          <div id="workspace-story">
            <h2 id="workspace-story-title">A day with Aetheria.</h2>
            <p id="product-showcase-title">
              You’re launching a website on Friday. Here’s how Thursday could
              go.
            </p>
          </div>
          {day.map(({ time, role, ask, title, body, image, alt }) => (
            <article key={time} className="story-row">
              <div className="illustration">
                <span>{time}</span>
                <div data-star={role.name} />
              </div>
              <div className="story-copy">
                <p className="syrup">{ask}</p>
                <h3>{title}</h3>
                <p>{body}</p>
                {image ? (
                  <details>
                    <summary>
                      See the workspace <Plus size={18} />
                    </summary>
                    <img loading="lazy" src={image} alt={alt} />
                  </details>
                ) : (
                  <Link href="/for-you">
                    Explore plugins <ArrowRight size={18} />
                  </Link>
                )}
              </div>
            </article>
          ))}
        </section>
        <div id="review" data-chapter>
          <section className="journey">
            <div className="story-row">
              <div className="story-copy">
                <h2>From one request to a tidy folder.</h2>
                {steps.map(([name, description], i) => (
                  <div className="step" key={name}>
                    <h3>{name}</h3>
                    <p>{description}</p>
                  </div>
                ))}
              </div>
              <div className="illustration">
                <p className="syrup">Organize my launch screenshots.</p>
                <div data-star={star.name} />
              </div>
            </div>
          </section>
        </div>
        <Approval />
        <section className="questions story-row" id="questions" data-chapter>
          <div className="illustration">
            <h2>Questions?</h2>
            <div data-star={question.name} />
          </div>
          <div>
            {questions.map(([q, a], i) => (
              <details key={q} open={i === 0}>
                <summary>
                  {q} <Plus />
                </summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </section>
        <section className="take" id="get-started">
          <h2>Take Aetheria home.</h2>
          <p>Available on Windows, Linux, and Android.</p>
          <div data-star={star.name} />
          <div className="demo-actions">
            <Link className="syrup" href="/download">
              Get Aetheria <ArrowRight />
            </Link>
            <Link href="/pricing">See plans</Link>
          </div>
          <a href="#be">Back to top ↑</a>
        </section>
      </main>
      <Footer compact />
    </div>
  );
}
