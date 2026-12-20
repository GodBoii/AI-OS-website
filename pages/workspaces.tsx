import Examples from "../components/Examples";
import Link from "next/link";
import Layout from "../components/Layout";
import SEO from "../components/SEO";

export default function Workspaces() {
  return <Layout>
    <SEO title="Workspaces | Aetheria AI" description="Explore chat, coding, and desktop tools in Aetheria." />
    <h1>One project, <em>three ways to work.</em></h1>
    <Examples workspaces />
    <Link href="/for-you">Explore connected tools &nearr;</Link>{" · "}
    <Link href="/download" className="primary-cta">Download Aetheria &nearr;</Link>
  </Layout>;
}
