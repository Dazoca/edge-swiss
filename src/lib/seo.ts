import type { Metadata } from "next";

/**
 * Single source of truth for the public site URL. Set NEXT_PUBLIC_SITE_URL in Vercel when the custom
 * domain arrives (e.g. https://www.edgeswiss.co.za); canonicals, OG URLs, robots.txt and the sitemap follow.
 */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://edge-swiss.vercel.app").replace(/\/+$/, "");
export const SITE_NAME = "Edge Swiss";
export const SITE_TAGLINE = "Spot the Ball prize competitions in South Africa";
export const DEFAULT_DESCRIPTION =
  "Spot the ball and win a car, a watch, gold or cash. Edge Swiss runs skill competitions for adults in South Africa, judged by an expert panel. Tickets from R10.";

/** Only the production deployment may be indexed; previews and branch URLs are noindex. */
export const IS_INDEXABLE_ENV = (process.env.VERCEL_ENV ?? "production") === "production";

export const absoluteUrl = (path = "/") => (/^https?:\/\//.test(path) ? path : `${SITE_URL}${path.startsWith("/") ? "" : "/"}${path}`);

/** Metadata for an indexable public page: title (template adds "· Edge Swiss"), description, canonical, OG/Twitter. */
export function pageMeta(path: string, title: string, description: string, extra: Metadata = {}): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "Edge Swiss · Spot the Ball prize competitions in South Africa" }],  title: `${title} · ${SITE_NAME}`, description, url: path, siteName: SITE_NAME, locale: "en_ZA", type: "website" },
    twitter: { card: "summary_large_image", title: `${title} · ${SITE_NAME}`, description },
    ...extra,
  };
}

/** Metadata for private / transactional pages. */
export const privateMeta = (title: string): Metadata => ({ title, robots: { index: false, follow: false } });

/** ZAR price as a plain decimal string for schema.org ("10.00"). */
export const zar = (cents: number) => (cents / 100).toFixed(2);

/** Serialise JSON-LD safely for an inline <script> (no "</script>" breakouts). */
export const jsonLdString = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c");

export const organizationLd = (name: string = SITE_NAME) => ({
  "@type": "Organization",
  "@id": `${SITE_URL}/#organization`,
  name,
  url: SITE_URL,
  logo: absoluteUrl("/icon-512.png"),
  email: "support@edgeswiss.co.za",
  areaServed: { "@type": "Country", name: "South Africa" },
});

export const websiteLd = (name: string = SITE_NAME) => ({
  "@type": "WebSite",
  "@id": `${SITE_URL}/#website`,
  name,
  url: SITE_URL,
  inLanguage: "en-ZA",
  publisher: { "@id": `${SITE_URL}/#organization` },
});

/** The default page description, with the brand name swapped in. */
export const descriptionFor = (name: string = SITE_NAME) =>
  `Spot the ball and win a car, a watch, gold or cash. ${name} runs skill competitions for adults in South Africa, judged by an expert panel. Tickets from R10.`;

export const breadcrumbLd = (items: { name: string; path: string }[]) => ({
  "@type": "BreadcrumbList",
  itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: absoluteUrl(it.path) })),
});

export const faqLd = (qa: { q: string; a: string }[]) => ({
  "@type": "FAQPage",
  mainEntity: qa.map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
});

export const graph = (...nodes: object[]) => ({ "@context": "https://schema.org", "@graph": nodes });
