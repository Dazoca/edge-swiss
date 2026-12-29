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
          <h1 className="display-l col-span-4 mt-4 md:col-span-6 lg:col-span-8">
            Closest pick.
            <br />
            <span className="accent">Real prize.</span>
          </h1>
          <div className="col-span-4 mt-5 md:col-span-6 lg:col-span-4 lg:flex lg:items-end">
            <p className="max-w-[42ch] text-[16px] leading-[1.55] text-taupe">
              Every prize we have given away, who won it, and how close they were. Read the winning pick, the panel's position and the distance in pixels.
            </p>
          </div>
        </div>
      </section>

      {/* ── The wall: six faces of the competition, photo-led. ── */}
      <WinnersWall cards={wall} />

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
      <section className="page">
        <div className="grid-12 pb-14 pt-8 lg:pb-24">
          <p className="label col-span-4 text-ink md:col-span-6 lg:col-span-12">Winners</p>
          <h1 className="display-l col-span-4 mt-4 md:col-span-6 lg:col-span-8">
            No winners yet.
            <br />
            <span className="accent">Be the first.</span>
          </h1>
          <div className="col-span-4 mt-6 md:col-span-6 lg:col-span-4 lg:flex lg:flex-col lg:justify-end">
            <p className="max-w-[42ch] text-[16px] leading-[1.55] text-taupe">
              Our first result has not been judged. When it is, it goes on this page.
            </p>
            {prizes > 0 ? (
              <div className="mt-6">
                <Button href="/prizes" variant="signal">{`See the ${prizes} prizes →`}</Button>
              </div>
            ) : null}
          </div>
        </div>
      </section>
      <section className="page border-t border-rule">
        <div className="grid-12 py-12 lg:py-20">
          <MetaLabel className="col-span-4 text-ink md:col-span-6 lg:col-span-12">What we publish</MetaLabel>
          <ol className="col-span-4 mt-6 grid gap-x-8 md:col-span-6 md:grid-cols-3 lg:col-span-12">
            {PUBLISHED.map((x) => (
              <li key={x.title} className="border-t border-rule py-6">
                <h2 className="font-display text-[24px] font-medium leading-[1.1] tracking-[-0.02em] text-ink">{x.title}</h2>
                <p className="mt-2 max-w-[36ch] text-[16px] leading-[1.55] text-taupe">{x.body}</p>
              </li>
            ))}
          </ol>
          <div className="col-span-4 mt-6 md:col-span-6 lg:col-span-12">
            <Button href="/how-it-works#judging" variant="ghost">How judging works →</Button>
          </div>
        </div>
      </section>
      <Footer />
    </div>
  );
}
