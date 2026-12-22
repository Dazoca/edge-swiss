import { notFound } from "next/navigation";
import { Masthead } from "@/components/raster/Masthead";
import { Footer } from "@/components/raster/Footer";
import { Button } from "@/components/raster/Button";
import { ResultDetail } from "@/components/results/ResultDetail";
import { publishedResult } from "@/lib/data/results";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const r = await publishedResult((await params).slug);
  if (!r) return { title: "Result not found — Edge Swiss", robots: { index: false } };
  return {
    title: `${r.number} ${r.prizeName} result — Edge Swiss`,
    description: `${r.winner} won the ${r.prizeName}, ${r.distancePx} px from the judges' position.`,
    openGraph: r.story?.photos[0] ? { images: [r.story.photos[0]] } : undefined,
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
