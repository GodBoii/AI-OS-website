import Layout from "../components/Layout";
import SEO from "../components/SEO";
import WhyAetheria from "../components/WhyAetheria";

export default function WhyAetheriaPage() {
  return (
    <Layout>
      <SEO
        title="Why Aetheria AI? Compare AI Workspaces"
        description="Compare Aetheria with ChatGPT, Claude Code, Gemini, Manus, and Perplexity across desktop, cloud, design, publishing, and Android workflows."
      />
      <WhyAetheria />
    </Layout>
  );
}
