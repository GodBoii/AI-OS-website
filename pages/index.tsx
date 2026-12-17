import { useEffect, useRef, useState } from "react";
import Link from "next/link";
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
  roles,
  star,
  writer,
  coder,
  operator,
  organizer,
  matchRole,
  type Role,
} from "../components/homepage/roles";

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
    "Tap the star or try a role like coder, organizer, writer, or operator in the box at the top. The preview runs here in your browser.",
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
  const swipe = useRef({ start: 0, moved: false });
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
    select(role);
    bump((n) => n + 1);
    setQuery("");
    if (sound) pop();
  }
  function swap(direction = 1) {
    choose(
      roles[
        (roles.indexOf(selected) + direction + roles.length) % roles.length
      ],
    );
  }
  const next = roles[(roles.indexOf(selected) + 1) % roles.length];
  return (
    <div className="playground" data-paused={paused}>
      <SEO />
      <Header
        streamlined
        motionControl={{ paused, toggle: () => setPaused(!paused) }}
      />
      <StarStage
        selected={selected}
        paused={paused}
        pulse={pulse}
        onSwap={() => swap()}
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
            <h1 id="hero-title">What do you want your AI to be?</h1>
            <p aria-live="polite">
              {selected === star
                ? "Aetheria AI brings your chats, code, and desktop tasks into one workspace. Pick a role and watch it change."
                : selected.description}
            </p>
          </div>
          <div className="poster">
            <span key={selected.name} aria-hidden="true">
              {selected.name}
            </span>
            <div data-star="selected" />
          </div>
          <div className="console-row">
            <a className="scroll-cue" href="#roles">
              <ArrowDown size={19} /> Scroll to explore
            </a>
            <div className="swap-area">
              <span>
                {paused
                  ? "Tap to switch roles."
                  : selected === star
                    ? "Tap the star or drag to stretch it."
                    : "Give it a pull and watch a piece pop off."}
              </span>
              <form
                className="syrup"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (query.trim()) choose(matchRole(query));
                  else swap();
                }}
              >
                <label htmlFor="role">
                  {next === star && !query
                    ? "Back to"
                    : "Make it " +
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
                <button>Swap</button>
              </form>
            </div>
          </div>
        </section>
        <section className="roles" id="roles">
          <h2>One star, many roles.</h2>
          <div
            className="reel"
            onPointerDown={(e) => {
              swipe.current = { start: e.clientX, moved: false };
            }}
            onPointerUp={(e) => {
              const dx = e.clientX - swipe.current.start;
              swipe.current.moved = Math.abs(dx) > 45;
              if (Math.abs(dx) > 45) swap(dx < 0 ? 1 : -1);
            }}
          >
            {roles.map((role) => (
              <button
                key={role.name}
                aria-pressed={selected === role}
                onClick={(event) => {
                  if (!swipe.current.moved || event.detail === 0) choose(role);
                }}
              >
                {role.name}
              </button>
            ))}
          </div>
          <div data-star="selected" />
          <div className="switcher">
            <button
              className="syrup"
              onClick={() => swap(-1)}
              aria-label="Previous role"
            >
              <ArrowLeft />
            </button>
            <p aria-live="polite">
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
                <div data-star={coder.name} />
              </div>
            </div>
          </section>
        </div>
        <Approval />
        <section className="questions story-row" id="questions" data-chapter>
          <div className="illustration">
            <h2>Questions?</h2>
            <div data-star={writer.name} />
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
