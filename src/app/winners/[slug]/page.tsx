import { notFound } from "next/navigation";
import { Masthead } from "@/components/raster/Masthead";
import { Footer } from "@/components/raster/Footer";
import { ResultDetail } from "@/components/results/ResultDetail";
import { WinnerStory } from "@/components/results/WinnerStory";
import { publishedResult } from "@/lib/data/results";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const slug = (await params).slug;
  const r = await publishedResult(slug);
  if (r) {
    const title = `${r.number} ${r.prizeName} winner`;
    return {
      title,
      description: `${r.story?.displayName ?? r.winner} won the ${r.prizeName}, ${r.distancePx} px from the judges position. See the winning pick, the panel and the full ranking.`,
      alternates: r.slug ? { canonical: `/winners/${r.slug}` } : undefined,
      twitter: { card: "summary_large_image" },
    };
  }
  return { title: "Result not found", robots: { index: false } };
}

/** One published result. */
export default async function ResultBySlugPage({ params }: { params: Promise<{ slug: string }> }) {
  const slug = (await params).slug;
  const r = await publishedResult(slug);

  if (!r) notFound();

  return (
    <div className="min-h-screen">
      <Masthead current="/winners" />
      {/* The winner's own page: name, story, photos and handover video. */}
      <WinnerStory r={r} />
      {/* Then the full evidence stack: the photo band, judging details and ranking. */}
      <ResultDetail r={r} />
      <Footer />
    </div>
  );
}
