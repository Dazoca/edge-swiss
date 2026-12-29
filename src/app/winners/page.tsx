import { PressTitle } from "@/components/motion/PressTitle";
import { EXAMPLE_PICKS, Target } from "@/components/results/Target";
import { AutoRevealMember } from "@/components/game/GameBits";
import { Masthead } from "@/components/raster/Masthead";
import { MetaLabel } from "@/components/raster/MetaLabel";
import { Footer } from "@/components/raster/Footer";
import { Button } from "@/components/raster/Button";
import Link from "next/link";
import { ResultDetail } from "@/components/results/ResultDetail";
import { publishedResults } from "@/lib/data/results";
import { playRows } from "@/lib/data/rows";
import { WinnersWall, type WallCard } from "@/components/winners/WinnersWall";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Winners",
  description: "Every published Edge Swiss result: the winning pick, the judges position, the distance in pixels and the full ranking.",
  alternates: { canonical: "/winners" },
  openGraph: { images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "Edge Swiss · Spot the Ball prize competitions in South Africa" }],  title: "Winners · Edge Swiss", description: "Every published Edge Swiss result: the winning pick, the judges position, the distance in pixels and the full ranking.", url: "/winners", siteName: "Edge Swiss", locale: "en_ZA", type: "website" },
  twitter: { card: "summary_large_image" },
};

/** Find a prize photo for a prize name in the live catalogue. */
function photoFor(prizeName: string, rows: Awaited<ReturnType<typeof playRows>>) {
  const key = prizeName.toLowerCase().trim();
  const first = key.split(/[,\s]/)[0];
  return rows.find((row) => row.photo && row.prizeSlug.toLowerCase().includes(first))?.photo;
}

export default async function WinnersPage() {
  const [published, rows] = await Promise.all([publishedResults(), playRows()]);
  const latest = published[0];
  if (!latest) return <NoWinnersYet prizes={rows.filter((row) => row.live).length} />;

  const wall: WallCard[] = published.map((p) => ({
    id: p.number,
    name: p.story?.displayName ?? p.winner,
    town: p.story?.town,
    prize: p.prizeName,
    image: p.story?.photos[0] ?? photoFor(p.prizeName, rows),
    competition: p.number,
    date: p.published,
    distancePx: p.distancePx,
    href: p.href,
  }));

  return (
    <div className="min-h-screen">
      <Masthead current="/winners" />
      <AutoRevealMember />

      {/* ── Hero: the page earns a title, like every other editorial page. ── */}
      <section className="page border-b border-rule">
        <div className="grid-12 pb-10 pt-8">
          <p className="label col-span-4 text-ink md:col-span-6 lg:col-span-12">Winners</p>
          <PressTitle className="col-span-4 mt-4 md:col-span-6 lg:col-span-8" lines={[{ text: "Closest pick" }, { text: "Real prize", accent: true }]} />
          <div className="col-span-4 mt-5 md:col-span-6 lg:col-span-4 lg:flex lg:items-end">
            <p className="max-w-[42ch] text-[16px] leading-[1.55] text-taupe">
              Every prize we have given away, who won it, and how close they were. Read the winning pick, the panel's position and the distance in pixels.
            </p>
          </div>
        </div>
      </section>

      {/* ── The wall: six faces of the competition, photo-led. ── */}
      <WinnersWall cards={wall} />

      {/* ── How close the best tickets came ── */}
      {latest.ranking.length > 1 ? (
        <section className="wn">
          <div><h2 className="h-l">How close they came</h2><p className="wn-lead">{`The ${latest.ranking.length} closest tickets in ${latest.number}. The distance is exact. The direction is only there to spread the dots.`}</p></div>
          <figure><Target rings={[]} picks={latest.ranking.map((r, i) => ({ px: r.distancePx, me: i === 0, label: i === 0 ? `Winner, ${r.distancePx} px` : undefined }))} title={`The ${latest.ranking.length} closest tickets by distance from the ball`} /></figure>
        </section>
      ) : null}

      {/* ── Latest result: the full evidence sits below the wall. ── */}
      <ResultDetail r={latest} />

      {/* ── Judging: a short trust line, the detail lives on each result page. ── */}
      <section className="page">
        <div className="grid-12 py-16">
          <MetaLabel className="col-span-4 text-ink md:col-span-6 lg:col-span-12">How these are judged</MetaLabel>
          <div className="col-span-4 mt-6 md:col-span-6 lg:col-span-7">
            <p className="max-w-[54ch] text-[16px] leading-[1.6] text-taupe">
              Five independent football experts mark the ball privately. The consensus position is the mean of their
              marks, an attorney signs the result off, and every ticket is measured against it in a straight line.
              The full ranking and evidence are published with every result.
            </p>
            <div className="mt-8">
              <Button href="/how-it-works" variant="ghost">How it works →</Button>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

const PUBLISHED = [
  { title: "The winner", body: "First name, last initial and town, and only if they say yes to being shown." },
  { title: "The distance", body: "The winning pick, the judges' position, and the pixels between them." },
  { title: "The full ranking", body: "Every ticket and its distance. Ticket numbers only, no names." },
];

/** Shown until the first real result is published. Never filled with sample people. */
function NoWinnersYet({ prizes }: { prizes: number }) {
  return (
    <div className="min-h-screen">
      <Masthead current="/winners" />
      <AutoRevealMember />
      <main className="wn">
        <div>
          <PressTitle lines={[{ text: "No winners" }, { text: "yet", accent: true }]} />
          <p className="wn-lead">Our first result has not been judged. When it is, it goes here, and you can see how close the best tickets came.</p>
          {prizes > 0 ? <Link href="/prizes" data-ball="blue" className="fb-btn">{`See the ${prizes} prizes →`}</Link> : null}
        </div>
        <figure><Target picks={EXAMPLE_PICKS} title="Example target: the ball in the middle, rings at 10, 50 and 150 pixels, and picks as dots" /><figcaption>Example only. Not a real result.</figcaption></figure>
      </main>
      <section className="page border-t border-rule">
        <div className="grid-12 py-12 lg:py-20">
          <h2 className="h-l col-span-4 md:col-span-6 lg:col-span-12">What we publish</h2>
          <ol className="col-span-4 mt-8 grid gap-x-8 md:col-span-6 md:grid-cols-3 lg:col-span-12">
            {PUBLISHED.map((x) => (
              <li key={x.title} className="border-t border-rule py-6">
                <h3 className="font-display text-[24px] font-bold leading-[1.1] tracking-[-0.02em] text-ink">{x.title}</h3>
                <p className="mt-2 max-w-[36ch] text-[16px] leading-[1.55] text-taupe">{x.body}</p>
              </li>
            ))}
          </ol>
          <div className="col-span-4 mt-4 md:col-span-6 lg:col-span-12"><Link className="fb-link" href="/how-it-works#judging">How judging works →</Link></div>
        </div>
      </section>
      <Footer />
    </div>
  );
}
