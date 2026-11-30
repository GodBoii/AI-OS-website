import React from "react";
import Head from "next/head";
import { useRouter } from "next/router";
import { SITE_NAME, SITE_ORIGIN } from "../lib/site";

interface SEOProps {
  title?: string;
  description?: string;
  ogImage?: string;
  canonicalUrl?: string;
  ogType?: "website" | "article" | "profile";
  noIndex?: boolean;
}

const SEO: React.FC<SEOProps> = ({
  title,
  description,
  ogImage,
  canonicalUrl,
  ogType = "website",
  noIndex = false,
}) => {
  const { pathname } = useRouter();
  const homeUrl = `${SITE_ORIGIN}/`;

  const defaultTitle = `${SITE_NAME} | AI Workspace for Chat, Code & Desktop Tasks`;
  const defaultDescription =
    "A workspace for conversation, code, and computer tasks. Bring project context and connected tools into one place.";
  const defaultOgImage = `${SITE_ORIGIN}/og-experience.png`;

  const metaTitle = title ? title : defaultTitle;
  const metaDescription = description ? description : defaultDescription;

  const canonical = canonicalUrl ?? `${SITE_ORIGIN}${pathname}`;
  const finalOgImage = ogImage
    ? ogImage.startsWith("http")
      ? ogImage
      : `${SITE_ORIGIN}${ogImage}`
    : defaultOgImage;

  const schemaData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${homeUrl}#website`,
        url: homeUrl,
        name: SITE_NAME,
        alternateName: "Aetheria",
        publisher: { "@id": `${homeUrl}#organization` },
      },
      {
        "@type": "Organization",
        "@id": `${homeUrl}#organization`,
        url: homeUrl,
        name: SITE_NAME,
        logo: `${SITE_ORIGIN}/icon-192.png`,
        sameAs: [
          "https://youtube.com/@aetheriaai.007",
          "https://x.com/Aetheria__ai",
          "https://www.instagram.com/aetheria._.ai/",
          "https://www.threads.com/@aetheria._.ai",
        ],
      },
    ],
  };

  return (
    <Head>
      <meta
        name="viewport"
        content="width=device-width, initial-scale=1, maximum-scale=5"
      />
      {/* Standard Meta Tags */}
      <title>{metaTitle}</title>
      <meta name="description" content={metaDescription} />
      {!noIndex && <link rel="canonical" href={canonical} />}

      {/* Robots Instructions */}
      <meta name="robots" content={noIndex ? "noindex, nofollow" : "max-image-preview:large"} />

      {/* Open Graph / Facebook */}
      <meta property="og:type" content={ogType} />
      <meta property="og:title" content={metaTitle} />
      <meta property="og:description" content={metaDescription} />
      <meta property="og:url" content={canonical} />
      <meta property="og:image" content={finalOgImage} />
      <meta property="og:site_name" content={SITE_NAME} />

      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={metaTitle} />
      <meta name="twitter:description" content={metaDescription} />
      <meta name="twitter:image" content={finalOgImage} />
      <meta name="twitter:site" content="@Aetheria__ai" />

      {/* Schema.org Structured Data */}
      {pathname === "/" && !noIndex && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaData) }}
        />
      )}
    </Head>
  );
};

export default SEO;
