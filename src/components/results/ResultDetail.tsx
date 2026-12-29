import { MetaLabel } from "@/components/raster/MetaLabel";
import { CountUp } from "@/components/motion/CountUp";
import { Crop } from "@/components/graphics/Crop";
import { ResultPhoto } from "@/components/results/ResultPhoto";
import { Button } from "@/components/raster/Button";
import { Lines } from "@/components/motion/Lines";
import type { PublicResult } from "@/lib/data/results";

/** Full result: headline, photo band with judged point + winning pick, winner story, judging details, panel, ranking. */
export function ResultDetail({ r }: { r: PublicResult }) {
  return (
    <>
        {/* Latest result */}
        <section className="page flex flex-wrap items-end gap-x-6 gap-y-8 py-12">
          <div className="flex min-w-0 flex-[8_1_520px] flex-col gap-6">
            <div className="meta flex flex-wrap gap-x-6 gap-y-2 text-ink-muted">
              <span>{r.number}</span>
              <span className="text-ink">● Result</span>
              <span>Published {r.published}</span>
            </div>
            <Lines
              as="h1"
              className="h-xl"
              lines={[{ text: `${r.winner} won.` }, { text: "Closest to the ball.", className: "text-ink-faint" }]}
            />
          </div>
          <div className="flex min-w-0 flex-[4_1_280px] flex-col gap-2 border-t-2 border-ink pt-3">
            <MetaLabel>— Winning distance</MetaLabel>
            <span className="tabular edge-windist font-display text-[clamp(72px,8vw,120px)] font-semibold leading-[0.85] tracking-[-0.06em] text-ink">
              <CountUp value={r.distancePx} decimals={1} delay={500} duration={1600} downFrom={Math.max(r.distancePx * 12, 120)} /> <span className="text-[44px] tracking-[-0.03em]">px</span>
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
          ticket={r.ticket}
          distance={r.distancePx}
          mineDistance={r.samplePickDistancePx === undefined ? undefined : `${r.samplePickDistancePx} px`}
          caption={`${r.prizeName}`}
          hash={r.imageHash}
          imageSrc={r.imageSrc}
          width={r.width}
          height={r.height}
        />
  
        {r.story ? (
          <section className="page flex flex-wrap gap-x-6 gap-y-8 pt-16">
            <div className="flex min-w-0 flex-[1_1_360px] flex-col gap-4">
              <MetaLabel>{"{01b} The winner"}</MetaLabel>
              <h2 className="font-display text-[44px] font-medium leading-none tracking-[-0.03em]">{r.story.headline}</h2>
              <p className="meta text-ink-muted">{[r.story.displayName, r.story.town].filter(Boolean).join(" · ")}</p>
              <blockquote className="max-w-[60ch] whitespace-pre-line border-l-2 border-ink pl-4 text-[17px] leading-[26px]">{r.story.text}</blockquote>
            </div>
            <div className="grid min-w-0 flex-[1_1_480px] grid-cols-2 gap-3">
              {r.story.photos.map((src, i) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={src} src={src} alt={`${r.story!.displayName}, winner of ${r.prizeName}`} className={`w-full object-cover ${i === 0 ? "col-span-2 aspect-[3/2]" : "aspect-square"}`} />
              ))}
            </div>
          </section>
        ) : null}
  
        {/* Judging details + evidence */}
        <section className="page flex flex-wrap gap-x-6 gap-y-12 pb-16 pt-24">
          <div className="flex min-w-0 flex-[1_1_440px] flex-col gap-4">
            <MetaLabel>{"Judging details"}</MetaLabel>
            <table className="w-full border-separate border-spacing-0 border-t-2 border-ink">
              <tbody>
                {[
                  ["Judges' position", `X ${r.judgesPosition.x} / Y ${r.judgesPosition.y}`],
                  ["Winning pick", `X ${r.winningPick.x} / Y ${r.winningPick.y}`],
                  ["Distance", `${r.distancePx} px`],
                  ["Winner", r.story ? [r.story.displayName, r.story.town].filter(Boolean).join(", ") : r.winner],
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
            <MetaLabel>{"Evidence"}</MetaLabel>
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
                <span className="meta break-all text-ink-muted">SHA-256 {r.ledgerHeadHash ?? "pending"}</span>
                <span className="text-[13px] leading-[18px] text-ink-muted">Published at close. Check any receipt against it.</span>
              </div>
            </div>
            <div className="edge-ph edge-reg edge-reg--top meta flex aspect-video w-full items-end p-4 text-ink-muted" data-reg="16:9">Handover video<Crop /></div>
          </div>
        </section>
  
        {/* The panel */}
        <section className="page pb-16">
          <div className="flex flex-wrap gap-x-6 gap-y-4 border-t-2 border-ink pb-8 pt-4">
            <MetaLabel className="flex-[1_1_160px]">{"The panel"}</MetaLabel>
            <h2 className="flex-[3_1_480px] font-display text-[44px] font-medium leading-none tracking-[-0.03em]" data-sr>
              Five judges. <span className="text-ink-faint">One position.</span>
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
            <MetaLabel>{"Ranking"}</MetaLabel>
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
                  const win = i === 0 ? "bg-paper-raised text-ink font-semibold" : "";
                  return (
                    <tr key={row.ticket}>
                      <th scope="row" className={`meta border-b border-rule py-[14px] pl-3 text-left ${win}`}>{String(i + 1).padStart(2, "0")}</th>
                      <td className={`meta border-b border-rule py-[14px] ${win}`}>{row.ticket}{i === 0 ? " · Winner" : ""}</td>
                      <td className={`meta border-b border-rule py-[14px] pr-3 text-right ${win}`}>{row.distancePx.toFixed(2)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
  
  
    </>
  );
}
