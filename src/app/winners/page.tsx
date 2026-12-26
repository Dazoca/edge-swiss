import { AutoRevealMember } from "@/components/game/GameBits";
import { Masthead } from "@/components/raster/Masthead";
import { MetaLabel } from "@/components/raster/MetaLabel";
import { Footer } from "@/components/raster/Footer";
import Link from "next/link";
import { ResultDetail } from "@/components/results/ResultDetail";
import { latestResult, publishedResults } from "@/lib/data/results";
import { WinnersCarousel } from "@/components/home/WinnersCarousel";
import { PAST_WINNERS } from "@/lib/mock/past-winners";
import { playRows } from "@/lib/data/rows";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Winners",
  description: "Meet every Edge Swiss winner. See the winning pick, the judges position, the distance in pixels and the full ranking for each past prize.",
  alternates: { canonical: "/winners" },
  openGraph: { images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "Edge Swiss · Spot the Ball prize competitions in South Africa" }],  title: "Winners · Edge Swiss", description: "Meet every Edge Swiss winner. See the winning pick, the judges position, the distance in pixels and the full ranking for each past prize.", url: "/winners", siteName: "Edge Swiss", locale: "en_ZA", type: "website" },
  twitter: { card: "summary_large_image" },
};

// Fixture archive, shown only until the first real result is published.
const PAST_RESULTS = [
  { number: "N°041", prize: "Volkswagen Golf R",        winner: "Ticket N°000418", distancePx: 3.2,  players: 41,  published: "2026-11-30" },
  { number: "N°040", prize: "Toyota GR86",              winner: "Ticket N°001204", distancePx: 5.8,  players: 38,  published: "2026-10-31" },
  { number: "N°039", prize: "Rolex Datejust 36",        winner: "Ticket N°000077", distancePx: 2.1,  players: 29,  published: "2026-09-30" },
  { number: "N°038", prize: "Toyota Hilux Legend",      winner: "Ticket N°002891", distancePx: 8.4,  players: 55,  published: "2026-08-31" },
  { number: "N°037", prize: "Apple Pro Setup",          winner: "Ticket N°000334", distancePx: 4.7,  players: 72,  published: "2026-07-31" },
  { number: "N°036", prize: "Maldives — Velaa Island",  winner: "Ticket N°000912", distancePx: 6.3,  players: 44,  published: "2026-06-30" },
];

export default async function WinnersPage() {
  const [r, published, rows] = await Promise.all([latestResult(), publishedResults(), playRows()]);
  const archive = published.length
    ? published.map((p) => ({ number: p.number, prize: p.prizeName, winner: p.story ? `${p.winner} · ${p.story.displayName}` : p.winner, distancePx: p.distancePx, players: p.players, published: p.published, href: p.href }))
    : PAST_RESULTS.map((p) => ({ ...p, href: null as string | null }));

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

      {/* Past winners (mock data until real results are published) */}
      <WinnersCarousel bare winners={PAST_WINNERS.map((w) => ({ ...w, prizeImage: w.prizeImage ?? rows.find((row) => row.prizeSlug === w.prizeSlug && row.photo)?.photo }))} />

      <ResultDetail r={r} />

      {/* ── Past results archive ── */}
      <section className="page border-b border-rule">
        <div className="grid-12 py-16">
          <div className="col-span-4 flex items-baseline justify-between border-b border-rule pb-2 md:col-span-6 lg:col-span-12">
            <MetaLabel className="text-ink">{"All winners"}</MetaLabel>
            <MetaLabel>{archive.length} published</MetaLabel>
          </div>

          <div className="col-span-4 mt-8 md:col-span-6 lg:col-span-12">
            {/* Table header */}
            <div className="hidden grid-cols-5 gap-4 border-b border-rule pb-3 lg:grid">
              {["Competition", "Prize", "Winner", "Distance", "Published"].map((h) => (
                <MetaLabel key={h}>{h}</MetaLabel>
              ))}
            </div>

            {/* Rows */}
            {archive.map((pr) => (
              <div
                key={pr.number}
                className="edge-archive-row grid grid-cols-2 gap-x-4 gap-y-1 border-b border-rule py-5 lg:grid-cols-5 lg:items-baseline lg:gap-4 lg:py-4"
              >
                {pr.href ? <Link href={pr.href} className="meta text-ink underline underline-offset-4">{pr.number}</Link> : <MetaLabel className="text-ink">{pr.number}</MetaLabel>}
                <p className="font-display text-[17px] font-medium leading-none tracking-[-0.01em] lg:col-start-2">
                  {pr.prize}
                </p>
                <p className="col-span-2 mt-1 font-mono text-[11px] uppercase tracking-[0.04em] text-ink-muted lg:col-span-1 lg:col-start-3 lg:mt-0">
                  {pr.winner}
                </p>
                <p className="font-mono text-[13px] text-signal-ink lg:col-start-4">
                  {pr.distancePx} px
                </p>
                <MetaLabel className="lg:col-start-5">{pr.published}</MetaLabel>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
