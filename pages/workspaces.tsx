import Link from "next/link";
import Layout from "../components/Layout";
import SEO from "../components/SEO";

export default function Workspaces() {
  return <Layout>
    <SEO title="Workspaces | Aetheria AI" description="Explore chat, coding, and desktop tools in Aetheria." />
    <h1>One project, <em>three ways to work.</em></h1>
    <article><h2>Chat</h2>
      <p>Find an email in Gmail, pull up the file it mentions in Drive, and draft a reply with both in view.</p>
      <Link href="/for-you">Explore connected tools &nearr;</Link>
    </article>
    <article><h2>Code</h2>
      <p>Open a local project or a cloud sandbox. Review the changes line by line before you stage, commit, and push.</p>
    </article>
    <article><h2>Computer</h2>
      <p>Choose which folders Aetheria can use. Review the actions it proposes and preview the files or slides it creates.</p>
    </article>
    <Link href="/download" className="primary-cta">Download Aetheria &nearr;</Link>
  </Layout>;
}
