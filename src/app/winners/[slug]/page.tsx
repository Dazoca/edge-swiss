import { notFound } from "next/navigation";
import { Masthead } from "@/components/raster/Masthead";
import { Footer } from "@/components/raster/Footer";
import { Button } from "@/components/raster/Button";
import { ResultDetail } from "@/components/results/ResultDetail";
import { publishedResult } from "@/lib/data/results";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const r = await publishedResult((await params).slug);
  if (!r) return { title: "Result not found", robots: { index: false } };
  const title = `${r.number} ${r.prizeName} winner`;
  const description = `${r.story?.displayName ?? r.winner} won the ${r.prizeName}, ${r.distancePx} px from the judges position. See the winning pick, the panel and the full ranking.`;
  return {
    title,
    description,
    alternates: r.slug ? { canonical: `/winners/${r.slug}` } : undefined,
    openGraph: {
      title: `${title} · Edge Swiss`,
      description,
      url: r.slug ? `/winners/${r.slug}` : undefined,
      siteName: "Edge Swiss",
      locale: "en_ZA",
      type: "article",
      images: r.story?.photos[0] ? [{ url: r.story.photos[0], alt: `${r.story.displayName} with the ${r.prizeName}` }] : undefined,
    },
    twitter: { card: "summary_large_image" },
  };
}

/** One published result. Unpublished / unknown slugs 404: only published results are public. */
export default async function ResultBySlugPage({ params }: { params: Promise<{ slug: string }> }) {
  const r = await publishedResult((await params).slug);
  if (!r) notFound();
  return (
    <div className="min-h-screen">
      <Masthead current="/winners" />
      <ResultDetail r={r} />
      <section className="page pb-16"><Button href="/winners" variant="ghost">← All winners</Button></section>
      <Footer />
    </div>
  );
}
