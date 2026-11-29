import { useEffect, useRef, useState } from "react";
import type { IconType } from "react-icons";
import { SiGithub, SiGmail, SiGoogledrive, SiGooglesheets, SiSupabase, SiVercel, SiWhatsapp } from "react-icons/si";
import { ArrowDown, ArrowUpRight, Check } from "lucide-react";
import Link from "next/link";
import StarMark from "./experience/StarMark";
import PluginCatalog from "./PluginCatalog";
import styles from "../styles/for-you.module.css";

type Integration = {
  name: string;
  icon: IconType;
  task: string;
  prompt: string;
  result: string;
};

const developerTools: [Integration, ...Integration[]] = [
  {
    name: "GitHub",
    icon: SiGithub,
    task: "Review a pull request",
    prompt: "Review the open pull request and explain what changed.",
    result: "A summary of the diff, with the files and changes worth a closer look.",
  },
  {
    name: "Vercel",
    icon: SiVercel,
    task: "Deploy a project",
    prompt: "Deploy this project and show me the build logs.",
    result: "The deployment status and build logs together, so you can see what shipped or what needs fixing.",
  },
  {
    name: "Supabase",
    icon: SiSupabase,
    task: "Explore a database",
    prompt: "Show me how the tables in this project fit together.",
    result: "An overview of the schema, with key tables and their relationships explained.",
  },
];

const everydayTools: [Integration, ...Integration[]] = [
  {
    name: "Gmail",
    icon: SiGmail,
    task: "Draft an email reply",
    prompt: "Summarize this thread and draft a short reply.",
    result: "The decisions from the thread and a draft reply you can review before sending.",
  },
  {
    name: "Google Drive",
    icon: SiGoogledrive,
    task: "Find project files",
    prompt: "Find the project notes we were working on last week.",
    result: "A shortlist of relevant documents, so you can reopen the notes and pick up where you left off.",
  },
  {
    name: "Google Sheets",
    icon: SiGooglesheets,
    task: "Summarize a spreadsheet",
    prompt: "Look through this spreadsheet and summarize the changes.",
    result: "A summary of what changed in the sheet and the numbers that deserve your attention.",
  },
  {
    name: "WhatsApp Business",
    icon: SiWhatsapp,
    task: "Collect open questions",
    prompt: "Collect the open questions from my business messages.",
    result: "A list of unanswered questions gathered from the conversations you’re working through.",
  },
];

function Workflow({ title, items }: { title: string; items: [Integration, ...Integration[]] }) {
  const [selected, setSelected] = useState(items[0]);
  const SelectedIcon = selected.icon;

  return (
    <article className={styles.workflow}>
      <div className={styles.workflowControls}>
        <h3>{title}</h3>
        <div className={styles.options} role="group" aria-label={`${title} workflow examples`}>
          {items.map((item) => (
            <button
              key={item.name}
              type="button"
              className={styles.option}
              aria-pressed={selected === item}
              onClick={() => setSelected(item)}
            >
              <item.icon size={19} aria-hidden="true" />
              <span>{item.name}</span>
              <Check className={styles.selection} size={16} aria-hidden="true" />
            </button>
          ))}
        </div>
      </div>
      <div className={styles.stage} aria-live="polite" aria-atomic="true">
        <div className={styles.preview} key={selected.name}>
          <div className={styles.previewHeading}>
            <SelectedIcon size={17} aria-hidden="true" />
            <span>{selected.task}</span>
          </div>
          <div className={styles.conversation}>
            <p className={styles.prompt}>“{selected.prompt}”</p>
            <div className={styles.result}>
              <StarMark />
              <div>
                <span>Example result</span>
                <p>{selected.result}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

export default function ForYouSection() {
  const page = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!page.current || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        target.setAttribute("data-entered", "");
        observer.unobserve(target);
      }
    }, { rootMargin: "0px 0px -12% 0px" });
    page.current.querySelectorAll("section[id]").forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  return (
    <div className={styles.page} ref={page}>
      <div className={styles.container}>
        <section className={styles.hero} aria-labelledby="plugins-title">
          <div className={styles.heroArtwork} aria-hidden="true">
            <div className={styles.heroArt} />
            <div className={`${styles.orbitBadge} ${styles.brandBadge}`}><StarMark /></div>
            <div className={`${styles.orbitBadge} ${styles.appBadge}`}>
              <SiGithub /> <SiGmail /> <SiGoogledrive />
            </div>
          </div>
          <div className={styles.heroCopy}>
            <p className={styles.kicker}>Aetheria plugins</p>
            <h1 id="plugins-title" className={styles.title}>Your apps.<br /><em>One conversation.</em></h1>
            <p className={styles.intro}>Bring the tools you work in every day into Aetheria. Draft from your inbox, review a pull request, or find a file without breaking the thread.</p>
            <div className={styles.heroActions}>
              <a className={styles.primaryLink} href="#plugin-catalog">Browse plugins <ArrowDown size={16} aria-hidden="true" /></a>
              <a className={`${styles.textLink} ${styles["t-learn"]}`} href="#workflow-examples">
                See workflows
                <span className={styles["t-learn-chevron"]} aria-hidden="true">
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                    <path className={`${styles["t-learn-arm"]} ${styles["t-learn-arm-top"]}`} d="M6 4L10 8" />
                    <path className={`${styles["t-learn-arm"]} ${styles["t-learn-arm-bot"]}`} d="M10 8L6 12" />
                  </svg>
                </span>
              </a>
            </div>
          </div>
        </section>

        <section className={styles.section} id="workflow-examples" aria-labelledby="workflow-title">
          <div className={styles.sectionHeading}>
            <h2 id="workflow-title">See the tools <em>in action.</em></h2>
            <p>Choose an app to see what you could ask Aetheria to do.</p>
          </div>
          <div className={styles.workflows}>
            <Workflow title="Build and ship" items={developerTools} />
            <Workflow title="Everyday work" items={everydayTools} />
          </div>
        </section>

        <PluginCatalog />

        <div className={styles.download}>
          <p>Connect your accounts in the Aetheria app.</p>
          <Link className={styles.textLink} href="/download">Get Aetheria <ArrowUpRight size={17} aria-hidden="true" /></Link>
        </div>
      </div>
    </div>
  );
}
