import { useState } from "react";
import { capabilities, products, support } from "../lib/workspaceComparison";
import Link from "next/link";

const features = [
  {
    title: "Chat with your files and apps",
    description: "Find an email in Gmail and the file it mentions in Drive, then use both in the same conversation.",
  },
  {
    title: "Code locally or in a cloud sandbox",
    description: "Choose a local project folder or a cloud sandbox. Review diffs, stage changes, commit, and push. On compatible projects, adjust styles in Design Mode and redeploy from the workspace.",
  },
  {
    title: "Choose what desktop tools can access",
    description: "Review what Computer Use can do before enabling it, choose a folder for file tools, and revoke access in settings.",
  },
  {
    title: "Preview and export editable PowerPoints",
    description: "Generate slides with editable charts and tables. Review slide previews and layout checks before downloading a PowerPoint you can keep editing.",
  },
  {
    title: "Ask about your Android screen",
    description: "Set Aetheria as your Android assistant to open apps or set timers. Circle part of your screen to ask about it, or save a screen analysis in Mindspace.",
  },
  {
    title: "Chat offline on Android",
    description: "Download a model on a compatible device to run text chat on your phone without an internet connection.",
  },
];

export default function WhyAetheria() {
  const [other, setOther] = useState(products[1].key as typeof products[number]["key"]);
  return <>
    <h1>Why <em>Aetheria?</em></h1>
    <p><a href="#comparison">Compare workspaces</a> or <Link href="/download">get the app</Link>.</p>
    {features.map(item => <article key={item.title}><h2>{item.title}</h2><p>{item.description}</p></article>)}
    <section id="comparison">
      <h2>Compare workspaces</h2>
      <div className="options">{products.slice(1).map(({name,key}) =>
        <button key={key} aria-pressed={other === key} onClick={() => setOther(key)}>{name}</button>)}</div>
      {capabilities.map(({label,details}) => <article key={label}>
        <h3>{label}</h3>
        {products.filter(p => p.key === "aetheria" || p.key === other).map(({name,key}) => {
          const d = details[key];
          return <p key={key}><strong>{name}</strong> &middot; {support[d.kind].label}
            {d.kind !== "unverified" && <> &mdash; {d.source ? <a href={d.source}>{d.text}</a> : d.text}</>}
          </p>;
        })}
      </article>)}
    </section>
  </>;
}
