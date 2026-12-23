import { useState } from "react";
import {
  Mail,
  Code2,
  Monitor,
  Presentation,
  Scan,
  WifiOff,
  Plane,
  Folder,
  FileText,
  Paperclip,
} from "lucide-react";
import { illustrate } from "../lib/paperInk";
import s from "../styles/demos.module.css";

function stamp(node: HTMLCanvasElement | null) {
  if (node) illustrate(node, 3);
}

function Letter() {
  const [brief, attach] = useState(true);
  return (
    <>
      <div className={s.letter}>
        <div className={s.stamp} aria-hidden>
          <canvas width="300" height="180" ref={stamp} /> AIR MAIL
        </div>
        <small>Reply to Jo · Draft</small>
        <h3>Re: The field trip</h3>
        <div aria-live="polite">
          Hi Jo,{" "}
          {brief
            ? "let’s meet at the east trailhead on Friday at 8. I’ll bring the maps and two spare raincoats."
            : "Friday works for me. Where should we meet, and what should I bring?"}
        </div>
      </div>
      <button className={s.action} onClick={() => attach(!brief)}>
        <Paperclip size={16} />
        {brief ? "Remove" : "Attach"} Trip brief.pdf
      </button>
    </>
  );
}

function Code() {
  const [applied, set] = useState(false);
  return (
    <>
      <div className={s.split}>
        <div>
          <small>trail.css</small>
          <code className={s.removed}>− color: #aca998</code>
          <code className={s.added}>+ color: #234e43</code>
        </div>
        <div
          className={s.sign}
          style={{ color: applied ? "#234e43" : "#aca998" }}
        >
          East trail ↗
        </div>
      </div>
      <button className={s.action} onClick={() => set(!applied)}>
        {applied ? "Undo change" : "Apply change"}
      </button>
    </>
  );
}

function Files() {
  const [approved, set] = useState(false);
  return (
    <>
      <div className={s.files} aria-live="polite">
        <small>Trip folder</small>
        <div>
          <Folder /> Trail notes
        </div>
        <div style={{ paddingLeft: approved ? 34 : 0 }}>
          <FileText /> Route.pdf
        </div>
        <div style={{ paddingLeft: approved ? 34 : 0 }}>
          <FileText /> Packing list.docx
        </div>
      </div>
      <button className={s.action} onClick={() => set(!approved)}>
        {approved ? "Undo move" : "Move both files into Trail notes"}
      </button>
    </>
  );
}

function Slides() {
  const [miles, set] = useState(false);
  return (
    <>
      <div className={s.slide}>
        <div>
          <small>Field notes / 01</small>
          <h3>Distance by day</h3>
          {miles ? "Miles" : "Kilometres"}
        </div>
        <div className={s.bars}>
          {[6, 9, 13, 8].map((n, i) => (
            <div key={i}>
              {miles ? (n / 1.609344).toFixed(1) : n}
              <i style={{ height: n * 5 }} />D{i + 1}
            </div>
          ))}
        </div>
      </div>
      <button className={s.action} onClick={() => set(!miles)}>
        Convert to {miles ? "kilometres" : "miles"}
      </button>
    </>
  );
}

function Ticket() {
  const [index, set] = useState(0);
  const fields = [
    ["Gate", "B12", "Head to gate B12 in concourse B."],
    ["Boarding", "09:40", "Boarding starts 30 minutes before takeoff."],
    ["Seat", "14A", "You have a window seat in row 14."],
  ];
  return (
    <>
      <div className={s.ticket}>
        <h3>
          DEL <Plane size={23} /> IXB
        </h3>
        <div>
          {fields.map(([label, value], i) => (
            <button
              key={label}
              aria-pressed={index === i}
              onClick={() => set(i)}
            >
              <small>{label}</small>
              <span>{value}</span>
            </button>
          ))}
        </div>
      </div>
      <div role="status">{fields[index][2]}</div>
    </>
  );
}

function Offline() {
  const [language, set] = useState("Hindi");
  return (
    <>
      <div className={s.translation}>
        <small>
          <WifiOff size={15} /> Airplane mode · On-device model
        </small>
        <p>“Where does the trail start?”</p>
        <h3 aria-live="polite" lang={language === "Hindi" ? "hi" : "ne"}>
          {language === "Hindi"
            ? "पगडंडी कहाँ से शुरू होती है?"
            : "गोरेटो कहाँबाट सुरु हुन्छ?"}
        </h3>
      </div>
      <button
        className={s.action}
        onClick={() => set(language === "Hindi" ? "Nepali" : "Hindi")}
      >
        Translate into {language === "Hindi" ? "Nepali" : "Hindi"}
      </button>
    </>
  );
}

const scenes = [
  {
    label: "Chat",
    icon: Mail,
    title: "Give a draft more context",
    caption:
      "Remove the trip brief to see what the reply can use from Jo’s email alone.",
    demo: Letter,
  },
  {
    label: "Code",
    icon: Code2,
    title: "Test a contrast fix",
    caption:
      "Try the proposed CSS on the trail sign before keeping the change.",
    demo: Code,
  },
  {
    label: "Computer",
    icon: Monitor,
    title: "Review a file move",
    caption: "Only the two documents inside the trip folder will move.",
    demo: Files,
  },
  {
    label: "Slides",
    icon: Presentation,
    title: "Edit a chart in a slide",
    caption:
      "Switch units for a different audience. The chart keeps the same proportions.",
    demo: Slides,
  },
  {
    label: "Screen",
    icon: Scan,
    title: "Ask about a boarding pass",
    caption: "Pick a detail to see how a screen selection works on Android.",
    demo: Ticket,
  },
  {
    label: "Offline",
    icon: WifiOff,
    title: "Ask for directions offline",
    caption:
      "With a model downloaded on a compatible Android phone, you can chat without a signal.",
    demo: Offline,
  },
];

export default function Examples() {
  const [index, select] = useState(0);
  const scene = scenes[index];
  return (
    <section className={s.demo} aria-label="Feature examples">
      <div className={s.tabs} role="group" aria-label="Choose an example">
        {scenes.map(({ label, icon: Icon }, i) => (
          <button
            key={label}
            aria-pressed={i === index}
            onClick={() => select(i)}
          >
            <Icon size={16} aria-hidden />
            {label}
          </button>
        ))}
      </div>
      <div key={scene.label} className={s.stage}>
        <small>Interactive example · 0{index + 1} / 06</small>
        <h2>{scene.title}</h2>
        <p>{scene.caption}</p>
        <scene.demo />
      </div>
    </section>
  );
}
