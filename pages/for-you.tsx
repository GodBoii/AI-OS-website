import SEO from '../components/SEO';
import Layout from '../components/Layout';
import ForYouSection from '../components/ForYouSection';

export default function ForYouPage() {
  return (
    <Layout>
      <SEO
        title="AI Plugins and Integrations | Aetheria AI"
        description="Explore Aetheria AI plugins for GitHub, Gmail, Google Drive, Slack and more. Try sample tasks like reviewing code and working with spreadsheets."
      />
      <ForYouSection />
    </Layout>
  );
}
