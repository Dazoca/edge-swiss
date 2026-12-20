import { Masthead } from "@/components/raster/Masthead";
import { MetaLabel } from "@/components/raster/MetaLabel";
import { CountUp } from "@/components/motion/CountUp";
import { Crop } from "@/components/graphics/Crop";
import { ResultPhoto } from "@/components/results/ResultPhoto";
import { Button } from "@/components/raster/Button";
import { Lines } from "@/components/motion/Lines";
import { Footer } from "@/components/raster/Footer";
import { RECENT_RESULT } from "@/lib/data/store";

export const metadata = {
  title: "Results — Edge Swiss",
  description: "The latest result and every past result. Winning distance, judging evidence and the full ranking for each prize.",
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
  const [number, prizeName] = r.competition.split(" · ");

  return (
    <div className="min-h-screen">
      <Masthead current="/results" />

      {/* Latest result */}
      <section className="page flex flex-wrap items-end gap-x-6 gap-y-8 py-12">
        <div className="flex min-w-0 flex-[8_1_520px] flex-col gap-6">
          <div className="meta flex flex-wrap gap-x-6 gap-y-2 text-ink-muted">
            <span>{number}</span>
            <span className="text-ink">● Result</span>
            <span>Published {r.published}</span>
          </div>
          <Lines
            as="h1"
            className="h-xl"
            lines={[{ text: `${r.winner} won.` }, { text: "Closest to the ball.", className: "text-cobalt" }]}
          />
        </div>
        <div className="flex min-w-0 flex-[4_1_280px] flex-col gap-2 border-t-2 border-ink pt-3">
          <MetaLabel>— Winning distance</MetaLabel>
          <span className="tabular font-display text-[clamp(72px,8vw,120px)] font-semibold leading-[0.85] tracking-[-0.06em] text-signal">
            <CountUp value={r.distancePx} decimals={1} delay={500} duration={1600} /> <span className="text-[44px] tracking-[-0.03em]">px</span>
          </span>
          <span className="text-[13px] leading-[18px] text-ink-muted">
            Straight-line distance from the winning pick to the judges&rsquo; position.
          </span>
        </div>
      </section>

      <ResultPhoto
        judges={r.judgesPosition}
        winner={r.winningPick}
        mine={r.samplePick}
        ticket={r.winner.replace("Ticket ", "")}
        distance={r.distancePx}
        mineDistance={`${r.samplePickDistancePx} px`}
        caption={`{01} ${prizeName}`}
        hash={r.imageHash}
      />

      {/* Judging details + evidence */}
      <section className="page flex flex-wrap gap-x-6 gap-y-12 pb-16 pt-24">
        <div className="flex min-w-0 flex-[1_1_440px] flex-col gap-4">
          <MetaLabel>{"{02} Judging details"}</MetaLabel>
          <table className="w-full border-separate border-spacing-0 border-t-2 border-ink">
            <tbody>
              {[
                ["Judges' position", `X ${r.judgesPosition.x} / Y ${r.judgesPosition.y}`],
                ["Winning pick", `X ${r.winningPick.x} / Y ${r.winningPick.y}`],
                ["Distance", `${r.distancePx} px`],
                ["Consensus method", r.consensus],
                ["Tickets judged", r.ticketsJudged.toLocaleString("en-US")],
                ["Players", String(r.players)],
                ["Tie-break stage", r.tieBreak],
                ["Prize taken", r.prizeTaken],
              ].map(([k, v]) => (
                <tr key={k}>
                  <th scope="row" className="meta w-[44%] border-b border-rule py-[14px] pr-4 text-left text-ink-muted">{k}</th>
                  <td className="meta border-b border-rule py-[14px]">{v}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex min-w-0 flex-[1_1_440px] flex-col gap-4">
          <MetaLabel>{"{03} Evidence"}</MetaLabel>
          <div className="flex flex-col border-t-2 border-ink">
            {[
              ["Validation letter", "Independent attorney · PDF"],
              ["Full ranking", "CSV · every ticket and its distance · no names"],
            ].map(([t, d]) => (
              <div key={t} className="flex min-h-[64px] items-center justify-between gap-4 border-b border-rule">
                <span className="flex flex-col">
                  <span className="font-medium">{t}</span>
                  <span className="meta text-ink-muted">{d}</span>
                </span>
                <span className="meta border border-dashed border-rule px-2 py-0.5 text-ink-faint">Coming</span>
              </div>
            ))}
            <div className="flex flex-col gap-1 border-b border-rule py-3">
              <span className="font-medium">Ledger head hash</span>
              <span className="meta break-all text-ink-muted">SHA-256 {r.ledgerHeadHash}</span>
              <span className="text-[13px] leading-[18px] text-ink-muted">Published at close. Check any receipt against it.</span>
            </div>
          </div>
          <div className="edge-ph edge-reg edge-reg--top meta flex aspect-video w-full items-end p-4 text-ink-muted" data-reg="16:9">Handover video<Crop /></div>
        </div>
      </section>

      {/* The panel */}
      <section className="page pb-16">
        <div className="flex flex-wrap gap-x-6 gap-y-4 border-t-2 border-ink pb-8 pt-4">
          <MetaLabel className="flex-[1_1_160px]">{"{04} The panel"}</MetaLabel>
          <h2 className="flex-[3_1_480px] font-display text-[44px] font-medium leading-none tracking-[-0.03em]" data-sr>
            Five judges. <span className="text-cobalt">One position.</span>
          </h2>
        </div>
        <div className="flex flex-wrap gap-6">
          {[1, 2, 3, 4, 5].map((n) => (
            <div key={n} className="flex flex-[1_1_140px] flex-col gap-2">
              <div className="edge-ph edge-reg aspect-[4/5] w-full" data-reg="4:5"><Crop /></div>
              <span className="font-medium">Judge {String(n).padStart(2, "0")}</span>
              <span className="meta text-ink-muted">Football expert</span>
            </div>
          ))}
        </div>
      </section>

      {/* Ranking */}
      <section id="ranking" className="page flex flex-wrap gap-6 pb-24">
        <div className="flex min-w-0 flex-[1_1_320px] flex-col gap-4">
          <MetaLabel>{"{05} Ranking"}</MetaLabel>
          <h2 className="font-display text-[44px] font-medium leading-none tracking-[-0.03em]" data-sr>
            Every ticket. <span className="text-ink-faint">Ranked by distance.</span>
          </h2>
          <p className="max-w-[48ch] text-ink-muted">Ticket numbers and distances only. No names appear in the ranking.</p>
          <div>
            <Button href="/judging" variant="ghost">How judging works →</Button>
          </div>
        </div>
        <div className="min-w-0 flex-[2_1_480px] overflow-x-auto">
          <table className="w-full border-separate border-spacing-0 border-t-2 border-ink">
            <thead>
              <tr>
                <th scope="col" className="meta w-[20%] border-b border-ink py-3 pl-3 text-left text-ink-muted">Rank</th>
                <th scope="col" className="meta w-[50%] border-b border-ink py-3 text-left text-ink-muted">Ticket</th>
                <th scope="col" className="meta w-[30%] border-b border-ink py-3 pr-3 text-right text-ink-muted">Distance px</th>
              </tr>
            </thead>
            <tbody>
              {r.ranking.map((row, i) => {
                const win = i === 0 ? "bg-lime text-[#0a0a0a]" : "";
                return (
                  <tr key={row.ticket}>
                    <th scope="row" className={`meta border-b border-rule py-[14px] pl-3 text-left ${win}`}>{String(i + 1).padStart(2, "0")}</th>
                    <td className={`meta border-b border-rule py-[14px] ${win}`}>{row.ticket}{i === 0 ? " · Winner" : ""}</td>
                    <td className={`meta border-b border-rule py-[14px] pr-3 text-right ${win}`}>{row.distancePx.toFixed(1)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* ── Past results archive ── */}
      <section className="page border-b border-rule">
        <div className="grid-12 py-16">
          <div className="col-span-4 flex items-baseline justify-between border-b border-rule pb-2 md:col-span-6 lg:col-span-12">
            <MetaLabel className="text-ink">{"{06} All results"}</MetaLabel>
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
