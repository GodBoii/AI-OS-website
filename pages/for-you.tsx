import SEO from '../components/SEO';
import Layout from '../components/Layout';
import ForYouSection from '../components/ForYouSection';

export default function ForYouPage() {
  return (
    <Layout>
      <SEO 
        title="Plugins | Aetheria AI"
        description="Explore Aetheria’s built-in plugins and third-party connections, including PowerPoint, Browser, DuckDuckGo, GitHub, and Slack."
      />
      <div className="min-h-screen">
        {/* We reuse the ForYouSection component here */}
        <ForYouSection />
      </div>
    </Layout>
  );
}
