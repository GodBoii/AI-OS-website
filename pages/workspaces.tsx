import PosterStudio from "../components/PosterStudio";
import Link from "next/link";
import Layout from "../components/Layout";
import SEO from "../components/SEO";

export default function Workspaces() {
  return <Layout>
    <SEO
      title="Chat, Code and Computer Use | Aetheria AI Workspaces"
      description="Try Aetheria AI’s Chat, Code and Computer modes in one interactive project. Name a poster, edit its design and save the artwork as an SVG."
    />
    <h1>One project, <em>three ways to work.</em></h1>
    <PosterStudio />
    <div className="workspace-actions">
      <Link href="/download" className="primary-cta">Download Aetheria ↗</Link>
      <Link href="/for-you">Explore connected tools ↗</Link>
    </div>
  </Layout>;
}
