import Link from "next/link";
import { Masthead } from "@/components/raster/Masthead";
import { MetaLabel } from "@/components/raster/MetaLabel";
import { Lines } from "@/components/motion/Lines";
import { Button } from "@/components/raster/Button";
import { Footer } from "@/components/raster/Footer";
import { Ticker } from "@/components/raster/Ticker";
import { PrizeGrid } from "@/components/raster/PrizeGrid";
import { listCompetitions, getPrize } from "@/lib/data";
import { PRIZES } from "@/lib/copy";
import { rand } from "@/lib/utils";

export const metadata = {
  title: "Prizes — Edge Swiss",
  description:
    "Every live and upcoming prize on Edge Swiss. Cars, gold, tech, travel, watches, art, cash and luxury — browse, filter, and play.",
};

export default function PrizesPage() {
  const competitions = listCompetitions();
  const live = competitions.find((c) => c.status === "live") ?? competitions[0];

  // Build rows server-side, pass as plain data to the client grid
  const rows = competitions
    .map((c) => ({ competition: c, prize: getPrize(c.prizeSlug)! }))
    .filter((r) => r.prize != null);

  return (
    <div className="min-h-screen">
      <Masthead current="/prizes" />

      {/* Header */}
      <section className="page border-b border-rule">
        <div className="grid-12 pt-6 pb-12">
          <div className="col-span-4 flex items-baseline justify-between border-b border-rule pb-2 md:col-span-6 lg:col-span-12">
            <MetaLabel className="text-ink">{"{01} The prize list"}</MetaLabel>
            <MetaLabel>{rows.length} prizes</MetaLabel>
          </div>

          <Lines
            as="h1"
            className="h-hero col-span-4 mt-8 md:col-span-6 lg:col-span-9"
            lines={[{ text: PRIZES.title }, { text: PRIZES.turn, className: "text-signal" }]}
          />

          <div className="col-span-4 mt-8 md:col-span-6 lg:col-span-3 lg:mt-8 lg:flex lg:items-end lg:justify-end">
            <div className="w-full max-w-[280px] border-t-2 border-ink pt-3">
              <MetaLabel className="text-ink">Live now</MetaLabel>
              <p className="mt-2 text-[15px] leading-6 text-ink-muted">
                {getPrize(live.prizeSlug)!.model} · {rand(live.ticketPriceCents)} a ticket
              </p>
              <div className="mt-4">
                <Button href={`/play/${live.slug}`} variant="signal" size="sm">
                  Play now →
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Ticker
        items={[
          "From R20 a ticket",
          "Cars · Gold · Tech · Travel",
          "Five judges",
          "Closest pick wins",
          "Watches · Art · Cash · Luxury",
        ]}
      />

      {/* Filterable prize grid */}
      <PrizeGrid rows={rows} />

      {/* Legal note */}
      <section className="page border-t border-rule py-12">
        <div className="grid-12">
          <p className="col-span-4 max-w-[62ch] text-[13px] leading-[18px] text-ink-muted md:col-span-6 lg:col-span-7">
            {PRIZES.contractNote} See{" "}
            <Link href="/judging" className="underline hover:text-signal-ink">
              judging
            </Link>{" "}
            for the full process.
          </p>
        </div>
      </section>

      <Footer />
    </div>
  );
}
