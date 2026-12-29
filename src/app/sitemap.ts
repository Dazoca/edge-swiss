import type { MetadataRoute } from "next";
import { listOffers } from "@/lib/data";
import { publishedResults } from "@/lib/data/results";
import { SITE_URL } from "@/lib/seo";

/** Public, indexable pages. Prize and winner entries come from the database; mock/fixture rows are skipped. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const staticPages: { path: string; priority: number; changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"] }[] = [
    { path: "/", priority: 1, changeFrequency: "daily" },
    { path: "/prizes", priority: 0.9, changeFrequency: "daily" },
    { path: "/winners", priority: 0.8, changeFrequency: "weekly" },
    { path: "/how-it-works", priority: 0.7, changeFrequency: "monthly" },
    { path: "/judging", priority: 0.6, changeFrequency: "monthly" },
    { path: "/help", priority: 0.6, changeFrequency: "monthly" },
    { path: "/free-play", priority: 0.7, changeFrequency: "daily" },
    { path: "/legal/privacy", priority: 0.3, changeFrequency: "yearly" },
    { path: "/legal/cookies", priority: 0.3, changeFrequency: "yearly" },
    { path: "/legal/paia", priority: 0.3, changeFrequency: "yearly" },
    { path: "/terms", priority: 0.4, changeFrequency: "yearly" },
    { path: "/responsible-play", priority: 0.4, changeFrequency: "yearly" },
  ];
  const out: MetadataRoute.Sitemap = staticPages.map((p) => ({
    url: `${SITE_URL}${p.path}`,
    lastModified: now,
    changeFrequency: p.changeFrequency,
    priority: p.priority,
  }));

  try {
    const offers = await listOffers();
    for (const o of offers) {
      out.push({
        url: `${SITE_URL}/prizes/${o.prizeSlug}`,
        lastModified: new Date(o.opensAt || now),
        changeFrequency: "daily",
        priority: 0.8,
      });
    }
  } catch {
    // Catalogue unavailable: ship the static pages rather than no sitemap.
  }

  try {
    const results = await publishedResults();
    for (const r of results) {
      if (!r.slug || r.source !== "database") continue;
      out.push({
        url: `${SITE_URL}/winners/${r.slug}`,
        lastModified: new Date(r.published),
        changeFrequency: "weekly",
        priority: 0.7,
      });
    }
  } catch {
    // No published results yet.
  }
  return out;
}
