import { useState } from "react";
import { Mail, Code2, Monitor, Presentation, Scan, WifiOff, Folder, Check, ArrowDownRight } from "lucide-react";

const scenes = [
  { label: "Chat", icon: Mail, title: "Draft from an email and a file", caption: "Bring a Gmail thread and a Drive file into one conversation.", file: "Re: Autumn launch", sample: <>
    <div className="sources">Gmail &nbsp; + &nbsp; Brief.pdf</div>
    <div>Hi Jo, the new artwork is ready. Can we review it on Friday?</div>
  </> },
  { label: "Code", icon: Code2, title: "Review a change before you commit", caption: "Work locally or in a cloud sandbox. Stage and push the lines you approve.", file: "theme.css", sample: <>
    <code className="minus">− &nbsp; background: white;</code>
    <code className="plus">+ &nbsp; background: #faf9f4;</code>
  </> },
  { label: "Computer", icon: Monitor, title: "Choose what Aetheria can access", caption: "Limit file tools to a folder and review proposed desktop actions.", file: "Folder access", sample: <>
    <div><Folder /> Launch files <Check /></div>
    <div><ArrowDownRight /> Preview the campaign slides</div>
  </> },
  { label: "Slides", icon: Presentation, title: "Make an editable PowerPoint", caption: "Preview the layout and keep editing charts and tables after export.", file: "Launch.pptx", sample:
    <div className="slide">Weekly visits <span>{[18,32,24,48,62].map((height,i) => <i key={i} style={{height}} />)}</span></div> },
  { label: "Screen", icon: Scan, title: "Ask about your Android screen", caption: "Circle a detail to ask about it or save the analysis in Mindspace.", file: "Screen selection", sample:
    <div>Boarding gate <strong className="circled">B12</strong> at 09:40</div> },
  { label: "Offline", icon: WifiOff, title: "Chat offline on Android", caption: "Download a model on a compatible phone to run text chat on the device.", file: "On-device model", sample: <>
    <div><WifiOff /> Airplane mode</div><div><Check /> Local model ready</div>
  </> },
];

export default function Examples({ workspaces = false }: { workspaces?: boolean }) {
  const [index, select] = useState(0);
  const scene = scenes[index];
  return <div className="examples">
    <div className="options" role="group" aria-label="Choose an example">
      {scenes.slice(0, workspaces ? 3 : scenes.length).map(({ label, icon: Icon }, i) =>
        <button key={label} aria-pressed={i === index} onClick={() => select(i)}>
          <Icon size={16} aria-hidden />{label}
        </button>)}
    </div>
    <div aria-live="polite" key={scene.label} className="scene">
      <figure className="sample">
        <figcaption><scene.icon size={16} />{scene.file}<small>Example</small></figcaption>
        <div>{scene.sample}</div>
      </figure>
      <h2>{scene.title}</h2>
      <p>{scene.caption}</p>
    </div>
  </div>;
}
