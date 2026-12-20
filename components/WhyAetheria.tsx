import { useState } from "react";
import { capabilities, products, support } from "../lib/workspaceComparison";
import Link from "next/link";

import Examples from "./Examples";

export default function WhyAetheria() {
  const [other, setOther] = useState(products[1].key as typeof products[number]["key"]);
  return <>
    <h1>Why <em>Aetheria?</em></h1>
    <Examples />
    <p><a href="#comparison">Compare workspaces</a> or <Link href="/download">get the app</Link>.</p>
    <section id="comparison">
      <h2>Compare workspaces</h2>
      <div className="options">{products.slice(1).map(({name,key}) =>
        <button key={key} aria-pressed={other === key} onClick={() => setOther(key)}>{name}</button>)}</div>
      {capabilities.map(({label,details}) => <article key={label}>
        <h3>{label}</h3>
        {products.filter(p => p.key === "aetheria" || p.key === other).map(({name,key}) => {
          const d = details[key];
          return <p key={key}><span className={"support-dot " + d.kind} aria-hidden /> <strong>{name}</strong> &middot; {support[d.kind].label}
            {d.kind !== "unverified" && <> &mdash; {d.source ? <a href={d.source}>{d.text}</a> : d.text}</>}
          </p>;
        })}
      </article>)}
    </section>
  </>;
}
