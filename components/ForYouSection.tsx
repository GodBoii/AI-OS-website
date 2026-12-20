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
  result: React.ReactNode;
};

const developerTools: [Integration, ...Integration[]] = [
  {
    name: "GitHub",
    icon: SiGithub,
    task: "Review a pull request",
    prompt: "Review the open pull request and explain what changed.",
    result: <code>theme.css &nbsp; <span className="plus">+12</span> <span className="minus">−4</span></code>,
  },
  {
    name: "Vercel",
    icon: SiVercel,
    task: "Deploy a project",
    prompt: "Deploy this project and show me the build logs.",
    result: <code>✓ Build &nbsp; → &nbsp; ✓ Deploy &nbsp; → &nbsp; Live</code>,
  },
  {
    name: "Supabase",
    icon: SiSupabase,
    task: "Explore a database",
    prompt: "Show me how the tables in this project fit together.",
    result: <code>users.id &nbsp; ⟵ &nbsp; posts.author_id</code>,
  },
];

const everydayTools: [Integration, ...Integration[]] = [
  {
    name: "Gmail",
    icon: SiGmail,
    task: "Draft an email reply",
    prompt: "Summarize this thread and draft a short reply.",
    result: <div>Draft · Friday works for me. I’ll bring the launch brief.</div>,
  },
  {
    name: "Google Drive",
    icon: SiGoogledrive,
    task: "Find project files",
    prompt: "Find the project notes we were working on last week.",
    result: <div>📄 Launch notes.docx &nbsp; · &nbsp; 📄 Brief.pdf</div>,
  },
  {
    name: "Google Sheets",
    icon: SiGooglesheets,
    task: "Summarize a spreadsheet",
    prompt: "Look through this spreadsheet and summarize the changes.",
    result: <div className="slide">Orders ↑ 24% <span><i style={{height:25}}/><i style={{height:31}}/></span></div>,
  },
  {
    name: "WhatsApp Business",
    icon: SiWhatsapp,
    task: "Collect open questions",
    prompt: "Collect the open questions from my business messages.",
    result: <div>01 &nbsp; Is pickup available? <br/>02 &nbsp; When will orders ship?</div>,
  },
];

const examples = [...developerTools, ...everydayTools];

export default function ForYouSection() {
  const [selected, setSelected] = useState(examples[0]);
  return <>
    <h1>Your apps, <em>one conversation.</em></h1>
    <p><a href="#plugin-catalog">Browse all plugins &rarr;</a></p>
    <section id="workflow-examples">
      <div className="options">{examples.map(item =>
        <button title={item.name} aria-label={item.name} key={item.name} aria-pressed={item === selected} onClick={() => setSelected(item)}>
          <item.icon size={16}/><span>{item.name}</span>
        </button>)}</div>
      <figure className="sample scene" key={selected.name} aria-live="polite">
        <figcaption><selected.icon />{selected.task}<small>Example</small></figcaption>
        <div><q>{selected.prompt}</q>{selected.result}</div>
      </figure>
    </section>
    <PluginCatalog />
    <Link className="primary-cta" href="/download">Get Aetheria &nearr;</Link>
  </>;
}
