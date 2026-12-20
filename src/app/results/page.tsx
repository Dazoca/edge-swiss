import { Masthead } from "@/components/raster/Masthead";
import { MetaLabel } from "@/components/raster/MetaLabel";
import { Stat } from "@/components/raster/Stat";
import { SpecTable } from "@/components/raster/SpecTable";
import { RECENT_RESULT } from "@/lib/data/store";

export const metadata = { title: "Results — Edge Swiss" };

export default function ResultsPage() {
  return (
    <div className="min-h-screen">
      <Masthead current="/results" />
      <main className="px-5 py-12 md:px-12">
        <div className="flex items-baseline justify-between border-b-2 border-ink pb-2">
          <MetaLabel className="text-ink">{"{01} Latest result"}</MetaLabel>
          <MetaLabel>{RECENT_RESULT.published}</MetaLabel>
        </div>

        <h1 className="mt-8 max-w-[24ch] font-display text-[56px] font-medium leading-[0.92] tracking-[-0.045em] md:text-[112px]">
          {RECENT_RESULT.winner}
          <span className="block text-ink-faint">{RECENT_RESULT.distancePx} px from the ball</span>
        </h1>

        <p className="mt-8 max-w-[62ch] text-[20px] leading-7 text-ink-muted">
          {RECENT_RESULT.competition}, published {RECENT_RESULT.published}. The panel marked the
          ball, the attorney signed the consensus, and every ticket was ranked by straight-line
          distance.
        </p>

        <div className="mt-12 grid gap-6 sm:grid-cols-3">
          <Stat label="Winning distance" value={`${RECENT_RESULT.distancePx}px`} tone="signal" size="md" />
          <Stat label="Tickets judged" value={RECENT_RESULT.ticketsJudged.toLocaleString("en-ZA")} size="md" />
          <Stat label="Players" value={String(RECENT_RESULT.players)} size="md" />
        </div>

        <div className="mt-12 max-w-[620px]">
          <SpecTable
            rows={[
              { label: "Competition", value: RECENT_RESULT.competition },
              { label: "Tie-break stage", value: RECENT_RESULT.tieBreak },
              { label: "Judges", value: String(RECENT_RESULT.judges) },
              { label: "Ledger head hash", value: RECENT_RESULT.ledgerHeadHash.slice(0, 24) + "…" },
            ]}
          />
        </div>

        <p className="mt-12 max-w-[62ch] text-[13px] leading-[18px] text-ink-muted">
          The full ranking (ticket numbers and distances, no names) is published with each result.
          The validation letter and judging evidence are attached to the individual result page.
        </p>
      </main>
    </div>
  );
}
