import type { GetServerSideProps } from 'next';
import { SITE_ORIGIN } from '../lib/site';

const Sitemap = () => {
  return null;
};

export const getServerSideProps: GetServerSideProps = async ({ res }) => {
  const pages = [
    '/',
    '/changelog',
    '/contact',
    '/download',
    '/for-you',
    '/pricing',
    '/privacy-policy',
    '/terms',
    '/why-aetheria',
    '/workspaces',
  ];

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map((page) => `  <url><loc>${SITE_ORIGIN}${page}</loc></url>`).join('\n')}
</urlset>
`;

  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=300');
  res.end(sitemap);

  return {
    props: {},
  };
};

export default Sitemap;
