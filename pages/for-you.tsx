import SEO from '../components/SEO';
import Layout from '../components/Layout';
import ForYouSection from '../components/ForYouSection';

export default function ForYouPage() {
  return (
    <Layout surface>
      <SEO
        title="Plugins | Aetheria AI"
        description="Explore Aetheria’s built-in plugins and third-party connections, including PowerPoint, Browser, DuckDuckGo, GitHub, and Slack."
      />
      <ForYouSection />
    </Layout>
  );
}
