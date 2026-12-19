import type { IconType } from "react-icons";
import { SiGithub, SiGmail, SiGoogledrive, SiGooglesheets, SiSupabase, SiVercel, SiWhatsapp } from "react-icons/si";
import { useState } from "react";
import Link from "next/link";

import PluginCatalog from "./PluginCatalog";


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

const examples = [...developerTools, ...everydayTools];

export default function ForYouSection() {
  const [selected, setSelected] = useState(examples[0]);
  return <>
    <h1>Your apps, <em>one conversation.</em></h1>
    <p>Choose an app to try an example, or <a href="#plugin-catalog">browse all plugins</a>.</p>
    <section id="workflow-examples">
      <div className="options">{examples.map(item =>
        <button key={item.name} aria-pressed={item === selected} onClick={() => setSelected(item)}>
          <item.icon size={16}/>{item.name}
        </button>)}</div>
      <article aria-live="polite">
        <h2>{selected.task}</h2>
        <blockquote>&ldquo;{selected.prompt}&rdquo;</blockquote>
        <p>{selected.result}</p>
      </article>
    </section>
    <PluginCatalog />
    <Link className="primary-cta" href="/download">Get Aetheria &nearr;</Link>
  </>;
}
