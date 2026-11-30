import Layout from "../components/Layout";
import SEO from "../components/SEO";
import WhyAetheria from "../components/homepage/WhyAetheria";

export default function WhyAetheriaPage() {
  return (
    <Layout surface>
      <SEO
        title="Why Aetheria? | Aetheria AI"
        description="Explore Aetheria’s desktop and Android features and compare its workflows with ChatGPT, Perplexity, Claude Code, and Gemini."
      />
      <WhyAetheria standalone />
    </Layout>
  );
}
