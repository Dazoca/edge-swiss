import { Masthead } from "@/components/raster/Masthead";
import { MetaLabel } from "@/components/raster/MetaLabel";
import { Stat } from "@/components/raster/Stat";
import { SpecTable } from "@/components/raster/SpecTable";
import { Button } from "@/components/raster/Button";
import { Lines } from "@/components/motion/Lines";
import { Ticker } from "@/components/raster/Ticker";
import { Footer } from "@/components/raster/Footer";
import { RECENT_RESULT } from "@/lib/data/store";

export const metadata = {
  title: "Results — Edge Swiss",
  description: "Latest and past results from Edge Swiss skill-based prize competitions.",
};

// Past results archive — replace with database query when live
const PAST_RESULTS = [
  { number: "N°041", prize: "Volkswagen Golf R",        winner: "Ticket N°000418", distancePx: 3.2,  players: 41,  published: "2026-11-30" },
  { number: "N°040", prize: "Toyota GR86",              winner: "Ticket N°001204", distancePx: 5.8,  players: 38,  published: "2026-10-31" },
  { number: "N°039", prize: "Rolex Datejust 36",        winner: "Ticket N°000077", distancePx: 2.1,  players: 29,  published: "2026-09-30" },
  { number: "N°038", prize: "Toyota Hilux Legend",      winner: "Ticket N°002891", distancePx: 8.4,  players: 55,  published: "2026-08-31" },
  { number: "N°037", prize: "Apple Pro Setup",          winner: "Ticket N°000334", distancePx: 4.7,  players: 72,  published: "2026-07-31" },
  { number: "N°036", prize: "Maldives — Velaa Island",  winner: "Ticket N°000912", distancePx: 6.3,  players: 44,  published: "2026-06-30" },
];

export default function ResultsPage() {
  const r = RECENT_RESULT;

  return (
    <div className="min-h-screen">
      <Masthead current="/results" />

      {/* ── Latest result hero ── */}
      <section className="page border-b border-rule">
        <div className="grid-12 pt-6 pb-16">
          <div className="col-span-4 flex items-baseline justify-between border-b border-rule pb-2 md:col-span-6 lg:col-span-12">
            <MetaLabel className="text-ink">{"{01} Latest result"}</MetaLabel>
            <MetaLabel>Published {r.published}</MetaLabel>
          </div>

          <Lines
            as="h1"
            className="h-xl col-span-4 mt-8 md:col-span-6 lg:col-span-8"
            lines={[
              { text: r.winner },
              { text: `${r.distancePx} px from the ball.`, className: "text-ink-faint" },
            ]}
          />

          <div className="col-span-4 mt-8 md:col-span-6 lg:col-span-4 lg:flex lg:items-end">
            <p className="max-w-[42ch] text-[17px] leading-[26px] text-ink-muted">
              {r.competition}. The panel marked the ball, the attorney signed the consensus, and
              every ticket was ranked by straight-line distance.
            </p>
          </div>
        </div>
      </section>

      {/* ── Stats ── */}
      <section className="page border-b border-rule">
        <div className="grid-12 py-12">
          <div className="col-span-4 md:col-span-2 lg:col-span-3">
            <Stat
              label="Winning distance"
              value={`${r.distancePx}px`}
              tone="signal"
              size="md"
            />
          </div>
          <div className="col-span-4 md:col-span-2 lg:col-span-3">
            <Stat label="Tickets judged" value={r.ticketsJudged.toLocaleString("en-ZA")} size="md" />
          </div>
          <div className="col-span-4 md:col-span-2 lg:col-span-3">
            <Stat label="Players" value={String(r.players)} size="md" />
          </div>
          <div className="col-span-4 md:col-span-2 lg:col-span-3">
            <Stat label="Judges" value={String(r.judges)} size="md" />
          </div>
        </div>
      </section>

      <Ticker
        items={[
          `${r.competition}`,
          `Winner · ${r.winner}`,
          `${r.distancePx} px from the ball`,
          `${r.ticketsJudged.toLocaleString("en-ZA")} tickets judged`,
          "Attorney sign-off · complete",
        ]}
      />

      {/* ── Result detail ── */}
      <section className="page border-b border-rule">
        <div className="grid-12 py-16">
          <div className="col-span-4 flex items-baseline justify-between border-b border-rule pb-2 md:col-span-6 lg:col-span-12">
            <MetaLabel className="text-ink">{"{02} Result detail"}</MetaLabel>
          </div>

          <div className="col-span-4 mt-8 md:col-span-6 lg:col-span-5">
            <SpecTable
              rows={[
                { label: "Competition",        value: r.competition },
                { label: "Winner",             value: r.winner },
                { label: "Winning distance",   value: `${r.distancePx} px` },
                { label: "Tie-break stage",    value: r.tieBreak },
                { label: "Judges",             value: String(r.judges) },
                { label: "Tickets judged",     value: r.ticketsJudged.toLocaleString("en-ZA") },
                { label: "Published",          value: r.published },
                {
                  label: "Ledger head hash",
                  value: (
                    <span className="font-mono text-[11px] tracking-[0.02em]">
                      {r.ledgerHeadHash.slice(0, 20)}…
                    </span>
                  ),
                },
              ]}
            />
          </div>

          <div className="col-span-4 mt-8 md:col-span-6 lg:col-span-5 lg:col-start-8">
            <div className="border-t-2 border-ink pt-6">
              <MetaLabel className="text-ink">Evidence package</MetaLabel>
              <p className="mt-4 text-[15px] leading-6 text-ink-muted">
                Every result is published with the full ranking CSV, judge marks, consensus
                coordinates, image hashes and the attorney's signed validation letter.
              </p>
              {/* Placeholder for downloadable evidence — wire to real files when live */}
              <div className="mt-6 flex flex-col gap-3">
                {[
                  "Full ranking · CSV",
                  "Judge marks · JSON",
                  "Validation letter · PDF",
                ].map((item) => (
                  <div
                    key={item}
                    className="flex items-center justify-between border border-rule px-4 py-3"
                  >
                    <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-ink-muted">
                      {item}
                    </span>
                    <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-ink-faint border border-dashed border-rule px-2 py-0.5">
                      Coming
                    </span>
                  </div>
                ))}
              </div>
              <div className="mt-8">
                <Button href="/judging" variant="ghost">
                  How judging works →
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Past results archive ── */}
      <section className="page border-b border-rule">
        <div className="grid-12 py-16">
          <div className="col-span-4 flex items-baseline justify-between border-b border-rule pb-2 md:col-span-6 lg:col-span-12">
            <MetaLabel className="text-ink">{"{03} All results"}</MetaLabel>
            <MetaLabel>{PAST_RESULTS.length} published</MetaLabel>
          </div>

          <div className="col-span-4 mt-8 md:col-span-6 lg:col-span-12">
            {/* Table header */}
            <div className="hidden grid-cols-5 gap-4 border-b border-rule pb-3 lg:grid">
              {["Competition", "Prize", "Winner", "Distance", "Published"].map((h) => (
                <MetaLabel key={h}>{h}</MetaLabel>
              ))}
            </div>

            {/* Rows */}
            {PAST_RESULTS.map((pr) => (
              <div
                key={pr.number}
                className="grid grid-cols-2 gap-x-4 gap-y-1 border-b border-rule py-5 lg:grid-cols-5 lg:items-baseline lg:gap-4 lg:py-4"
              >
                <MetaLabel className="text-ink">{pr.number}</MetaLabel>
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
