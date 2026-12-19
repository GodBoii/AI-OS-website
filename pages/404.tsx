import Layout from "../components/Layout";
import SEO from "../components/SEO";
export default function NotFound() {
  return <Layout><SEO title="Page not found | Aetheria AI" noIndex />
    <h1>This page is missing.</h1><a className="primary-cta" href="/">Back to Aetheria</a>
  </Layout>;
}
