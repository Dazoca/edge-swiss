import type { Metadata } from "next";
import { AutoRevealMember } from "@/components/game/GameBits";
import { Masthead } from "@/components/raster/Masthead";
import { MetaLabel } from "@/components/raster/MetaLabel";
import { Footer } from "@/components/raster/Footer";
import { Button } from "@/components/raster/Button";
import Link from "next/link";
import { ResultDetail } from "@/components/results/ResultDetail";
import { latestResult, publishedResults } from "@/lib/data/results";
import { PAST_WINNERS, pastWinnerSlug } from "@/lib/mock/past-winners";
import { playRows } from "@/lib/data/rows";
import { WinnersWall, type WallCard } from "@/components/winners/WinnersWall";
import { getBrand } from "@/lib/skin";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { name } = await getBrand();
  return {
  title: "Winners",
  description: `Meet every ${name} winner. See the winning pick, the judges position, the distance in pixels and the full ranking for each past prize.`,
  alternates: { canonical: "/winners" },
  openGraph: { images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: `${name} · Spot the Ball prize competitions in South Africa` }],  title: `Winners · ${name}`, description: `Meet every ${name} winner. See the winning pick, the judges position, the distance in pixels and the full ranking for each past prize.`, url: "/winners", siteName: `${name}`, locale: "en_ZA", type: "website" },
  twitter: { card: "summary_large_image" },
};
}

// Fixture archive, shown only until the first real result is published.
const PAST_RESULTS = [
  { number: "N°041", prize: "Volkswagen Golf R",        winner: "Ticket N°000418", distancePx: 3.2,  players: 41,  published: "2026-11-30" },
  { number: "N°040", prize: "Toyota GR86",              winner: "Ticket N°001204", distancePx: 5.8,  players: 38,  published: "2026-10-31" },
  { number: "N°039", prize: "Rolex Datejust 36",        winner: "Ticket N°000077", distancePx: 2.1,  players: 29,  published: "2026-09-30" },
  { number: "N°038", prize: "Toyota Hilux Legend",      winner: "Ticket N°002891", distancePx: 8.4,  players: 55,  published: "2026-08-31" },
  { number: "N°037", prize: "Apple Pro Setup",          winner: "Ticket N°000334", distancePx: 4.7,  players: 72,  published: "2026-07-31" },
  { number: "N°036", prize: "Maldives — Velaa Island",  winner: "Ticket N°000912", distancePx: 6.3,  players: 44,  published: "2026-06-30" },
];

/** Archive prizes are no longer in the live catalogue, so their photos are matched by name here. */
const ARCHIVE_PHOTO: Record<string, string> = {
  "vw polo gti": "/prizes/polo-gti.jpg",
  "rolex submariner": "/prizes/rolex-submariner.jpg",
  "r250 000 cash": "/prizes/cash-100k.jpg",
  "apple setup pro": "/prizes/apple-pro-setup.jpg",
  "maldives, seven nights": "/prizes/maldives-velaa.jpg",
  "1oz krugerrand": "/prizes/krugerrand-10oz.jpg",
  "volkswagen golf r": "/prizes/polo-gti.jpg",
  "toyota gr86": "/prizes/hilux.jpg",
  "rolex datejust 36": "/prizes/rolex-submariner.jpg",
  "toyota hilux legend": "/prizes/hilux.jpg",
  "apple pro setup": "/prizes/apple-pro-setup.jpg",
  "maldives — velaa island": "/prizes/maldives-velaa.jpg",
};

/** Find a prize photo for a prize name: the archive map first (exact), then the live catalogue. */
function photoFor(prizeName: string, rows: Awaited<ReturnType<typeof playRows>>) {
  const key = prizeName.toLowerCase().trim();
  const mapped = ARCHIVE_PHOTO[key];
  if (mapped) return mapped;
  const first = key.split(/[,\s]/)[0];
  return rows.find((row) => row.photo && row.prizeSlug.toLowerCase().includes(first))?.photo;
}

export default async function WinnersPage() {
  const [r, published, rows] = await Promise.all([latestResult(), publishedResults(), playRows()]);

  // The wall: published results first, then the fixture archive. Both are the same card.
  const wall: WallCard[] = published.length
    ? published.map((p) => ({
        id: p.number,
        name: p.story?.displayName ?? p.winner,
        town: p.story?.town,
        prize: p.prizeName,
        image: p.story?.photos[0] ?? photoFor(p.prizeName, rows),
        competition: p.number,
        date: p.published,
        distancePx: p.distancePx,
        href: p.href,
      }))
    : PAST_WINNERS.map((w) => ({
        id: w.id,
        name: w.name,
        town: w.town,
        prize: w.prize,
        image: w.prizeImage ?? photoFor(w.prize, rows) ?? rows.find((row) => row.prizeSlug === w.prizeSlug && row.photo)?.photo,
        competition: w.competition,
        date: w.date,
        distancePx: w.distancePx,
        href: `/winners/${pastWinnerSlug(w)}`,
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
      <ResultDetail r={r} />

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
