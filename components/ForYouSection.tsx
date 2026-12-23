import { useState } from "react";
import {
  SiGithub,
  SiGmail,
  SiGoogledrive,
  SiGooglesheets,
  SiSupabase,
  SiVercel,
  SiWhatsapp,
} from "react-icons/si";
import { ArrowRight, Check, FileText, GitPullRequest } from "lucide-react";
import Link from "next/link";
import PluginCatalog from "./PluginCatalog";
import s from "../styles/demos.module.css";

function Review() {
  const [diff, show] = useState(false);
  return (
    <>
      <h3>
        <GitPullRequest size={20} /> #42 · Fix mobile checkout
      </h3>
      {diff ? (
        <div>
          <small>checkout.css</small>
          <code className={s.removed}>− width: 480px;</code>
          <code className={s.added}>+ width: min(480px, 100%);</code>
        </div>
      ) : (
        <p>
          The checkout form now fits narrow screens. On desktop it stays 480
          pixels wide.
        </p>
      )}
      <button className={s.action} onClick={() => show(!diff)}>
        {diff ? "Read review" : "Inspect diff"}
      </button>
    </>
  );
}

function Build() {
  const [log, set] = useState(false);
  return (
    <>
      <h3>Preview deployment</h3>
      <div className={s.pipeline}>
        {["Build", "Checks", "Preview"].map((step) => (
          <span key={step}>
            <Check size={16} />
            {step}
          </span>
        ))}
      </div>
      {log && (
        <code>
          00:03 &nbsp; Compiled checkout.tsx
          <br />
          00:06 &nbsp; 8 tests passed
          <br />
          00:09 &nbsp; Preview ready
        </code>
      )}
      <button className={s.action} onClick={() => set(!log)}>
        {log ? "Hide build log" : "View build log"}
      </button>
    </>
  );
}

function Tables() {
  const [orders, set] = useState(true);
  return (
    <>
      <h3>Store database</h3>
      <div className={s.choices}>
        {["Orders", "Products"].map((name, i) => (
          <button
            key={name}
            aria-pressed={orders === (i === 0)}
            onClick={() => set(i === 0)}
          >
            {name}
          </button>
        ))}
      </div>
      <code>
        {orders
          ? "customers.id → orders.customer_id"
          : "products.id → order_items.product_id"}
      </code>
      <div role="status">
        {orders
          ? "One customer can place many orders."
          : "Each line item points to one product."}
      </div>
    </>
  );
}

function Email() {
  const [short, set] = useState(false);
  return (
    <>
      <h3>Re: Friday pickup</h3>
      <small>Draft · To Sam</small>
      <p aria-live="polite">
        {short
          ? "Yes, Friday at 4 works. See you then!"
          : "Hi Sam, you can collect your order on Friday at 4 pm. Just bring your order number to the front desk. See you then!"}
      </p>
      <button className={s.action} onClick={() => set(!short)}>
        {short ? "Restore details" : "Make it shorter"}
      </button>
    </>
  );
}

function Drive() {
  const [index, set] = useState(0);
  return (
    <>
      <h3>2 matching files</h3>
      <div className={s.choices}>
        {["Launch.pdf", "Stock.csv"].map((name, i) => (
          <button key={name} aria-pressed={index === i} onClick={() => set(i)}>
            <FileText size={14} />
            {name}
          </button>
        ))}
      </div>
      <p role="status">
        {index
          ? "Stock.csv · 180 prints, 60 frames and 30 shipping tubes available."
          : "Launch.pdf · Open the print shop on Friday. Offer local pickup from 4 pm."}
      </p>
    </>
  );
}

function Sales() {
  const [revenue, set] = useState(false);
  const data = revenue ? [840, 680, 970, 1150, 1260] : [50, 39, 52, 61, 62];
  const unit = revenue ? "$" : "";
  return (
    <>
      <h3>
        {revenue ? "Revenue" : "Orders"} ↑{" "}
        {Math.round((data[4] / data[0] - 1) * 100)}% since Monday
      </h3>
      <div className={s.bars}>
        {data.map((n, i) => (
          <div key={i}>
            {unit}
            {n}
            <i style={{ height: (60 * n) / Math.max(...data) }} />
            {["Mon", "Tue", "Wed", "Thu", "Fri"][i]}
          </div>
        ))}
      </div>
      <button className={s.action} onClick={() => set(!revenue)}>
        Show {revenue ? "orders" : "revenue"}
      </button>
    </>
  );
}

function Inquiries() {
  const [answered, set] = useState<string[]>([]);
  return (
    <>
      <h3>{2 - answered.length} unanswered</h3>
      {["Is Friday pickup available?", "When do prints ship?"].map((q) => (
        <label className={s.question} key={q}>
          <input
            type="checkbox"
            checked={answered.includes(q)}
            onChange={(e) =>
              set(
                e.target.checked
                  ? [...answered, q]
                  : answered.filter((item) => item !== q),
              )
            }
          />
          {q}
        </label>
      ))}
      <small>Check off a question as answered</small>
    </>
  );
}

const examples = [
  {
    name: "GitHub",
    icon: SiGithub,
    prompt: "Review the checkout fix. What changed?",
    demo: Review,
  },
  {
    name: "Vercel",
    icon: SiVercel,
    prompt: "Did the shop preview build successfully?",
    demo: Build,
  },
  {
    name: "Supabase",
    icon: SiSupabase,
    prompt: "Show me how the store tables connect.",
    demo: Tables,
  },
  {
    name: "Gmail",
    icon: SiGmail,
    prompt: "Confirm Sam’s pickup time in a reply.",
    demo: Email,
  },
  {
    name: "Google Drive",
    icon: SiGoogledrive,
    prompt: "Find the files for the print shop launch.",
    demo: Drive,
  },
  {
    name: "Google Sheets",
    icon: SiGooglesheets,
    prompt: "How did the shop do this week?",
    demo: Sales,
  },
  {
    name: "WhatsApp Business",
    icon: SiWhatsapp,
    prompt: "Which customer questions still need a reply?",
    demo: Inquiries,
  },
];

export default function ForYouSection() {
  const [item, set] = useState(examples[0]);
  return (
    <>
      <h1>
        Your apps, <em>one conversation.</em>
      </h1>
      <section
        id="workflow-examples"
        className={s.demo}
        aria-label="Plugin examples"
      >
        <div className={s.apps} role="group" aria-label="Choose an app">
          {examples.map((app) => (
            <button
              key={app.name}
              aria-label={app.name}
              title={app.name}
              aria-pressed={item === app}
              onClick={() => set(app)}
            >
              <app.icon />
            </button>
          ))}
        </div>
        <div className={s.plugin} key={item.name}>
          <div>
            <small>Sample request</small>
            <h2>“{item.prompt}”</h2>
          </div>
          <div>
            <small>
              <item.icon size={16} /> {item.name}
            </small>
            <item.demo />
          </div>
        </div>
      </section>
      <a href="#plugin-catalog" className={s.browse}>
        Browse all plugins <ArrowRight size={16} />
      </a>
      <PluginCatalog />
      <Link className="primary-cta" href="/download">
        Get Aetheria ↗
      </Link>
    </>
  );
}
