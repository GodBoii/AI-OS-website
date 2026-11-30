import Layout from "../components/Layout";
import SEO from "../components/SEO";
import WhyAetheria from "../components/homepage/WhyAetheria";

export default function WhyAetheriaPage() {
  return (
    <Layout surface>
      <SEO
        title="Why Aetheria? | Aetheria AI"
        description="Compare Aetheria with ChatGPT, Claude Code, Gemini, Manus, and Perplexity across desktop, cloud, design, publishing, and Android workflows."
      />
      <WhyAetheria />
    </Layout>
  );
}
