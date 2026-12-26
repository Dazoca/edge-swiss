import { notFound } from "next/navigation";
import { Masthead } from "@/components/raster/Masthead";
import { MetaLabel } from "@/components/raster/MetaLabel";
import { Footer } from "@/components/raster/Footer";
import { Button } from "@/components/raster/Button";
import { Lines } from "@/components/motion/Lines";
import { CountUp } from "@/components/motion/CountUp";
import { ResultDetail } from "@/components/results/ResultDetail";
import { WinnerStory } from "@/components/results/WinnerStory";
import { publishedResult } from "@/lib/data/results";
import { PAST_WINNERS, pastWinnerSlug } from "@/lib/mock/past-winners";
import { playRows } from "@/lib/data/rows";

export const dynamic = "force-dynamic";

const mockBySlug = (slug: string) => PAST_WINNERS.find((w) => pastWinnerSlug(w) === slug) ?? null;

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
  const m = mockBySlug(slug);
  if (m) {
    return {
      title: `${m.name} won the ${m.prize}`,
      description: `${m.name} of ${m.town} won the ${m.prize} — ${m.distancePx} px from the ball.`,
    };
  }
  return { title: "Result not found", robots: { index: false } };
}

/** One published result — a real one if there is one, else the fixture archive entry. */
export default async function ResultBySlugPage({ params }: { params: Promise<{ slug: string }> }) {
  const slug = (await params).slug;
  const r = await publishedResult(slug);

  if (r) {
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

  const m = mockBySlug(slug);
  if (!m) notFound();

  // Fixture winner page: the same shape, without the judging evidence (none exists yet).
  const rows = await playRows();
  const photo = rows.find((row) => row.prizeSlug === m.prizeSlug && row.photo)?.photo;

  return (
    <div className="min-h-screen">
      <Masthead current="/winners" />

      <section className="page border-b border-rule">
        <div className="grid-12 pb-10 pt-8">
          <p className="label col-span-4 text-ink md:col-span-6 lg:col-span-12">{m.competition} · Winner</p>

          <div className="col-span-4 md:col-span-6 lg:col-span-8">
            <Lines
              as="h1"
              className="display-l mt-4"
              lines={[{ text: m.name }, { text: m.prize, className: "accent" }]}
            />
            <p className="mt-6 max-w-[46ch] text-[17px] leading-[1.55] text-taupe">
              {m.town} · Won on {m.date} · {m.distancePx.toFixed(1)} px from the ball
            </p>
          </div>

          <div className="col-span-4 mt-8 flex flex-col gap-2 border-t border-ink pt-3 md:col-span-6 lg:col-span-4 lg:mt-0">
            <MetaLabel>— Winning distance</MetaLabel>
            <span className="tabular font-display text-[clamp(56px,6vw,88px)] font-semibold leading-[0.85] tracking-[-0.05em]">
              <CountUp value={m.distancePx} decimals={1} delay={300} duration={1400} />{" "}
              <span className="text-[36px] tracking-[-0.03em]">px</span>
            </span>
            <span className="text-[13px] leading-[18px] text-ink-muted">
              Straight-line distance from the winning pick to the judges&rsquo; position.
            </span>
          </div>
        </div>
      </section>

      {photo ? (
        <section className="page border-b border-rule">
          <div className="grid-12 pb-16">
            <MetaLabel className="col-span-4 text-ink md:col-span-6 lg:col-span-12">The prize</MetaLabel>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={photo}
              alt={`${m.prize} — the prize won by ${m.name}`}
              className="edge-story-lead col-span-4 mt-6 w-full object-cover md:col-span-6 lg:col-span-12"
              style={{ aspectRatio: "3 / 2" }}
            />
          </div>
        </section>
      ) : null}

      <section className="page">
        <div className="grid-12 py-12">
          <div className="col-span-4 md:col-span-6 lg:col-span-12">
            <Button href="/winners" variant="ghost">← All winners</Button>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
