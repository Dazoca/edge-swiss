import { Masthead } from "@/components/raster/Masthead";
import { MetaLabel } from "@/components/raster/MetaLabel";
import { SpecTable } from "@/components/raster/SpecTable";
import { Stat } from "@/components/raster/Stat";
import { JUDGING } from "@/lib/copy";

export const metadata = { title: "Judging — Edge Swiss" };

export default function JudgingPage() {
  return (
    <div className="min-h-screen">
      <Masthead current="/judging" />
      <main className="px-5 py-12 md:px-12">
        <div className="flex items-baseline justify-between border-b-2 border-ink pb-2">
          <MetaLabel className="text-ink">{"{01} Judging"}</MetaLabel>
          <MetaLabel>{JUDGING.label}</MetaLabel>
        </div>

        <h1 className="mt-8 max-w-[28ch] font-display text-[56px] font-medium leading-[0.92] tracking-[-0.045em] md:text-[112px]">
          {JUDGING.title}
          <span className="block text-ink-faint">{JUDGING.turn}</span>
        </h1>

        <div className="mt-12 grid gap-12 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <p className="max-w-[62ch] text-[20px] leading-7 text-ink-muted">
              When a competition closes, the entry ledger is sealed and its head hash is published.
              No ticket can be added or changed after that point.
            </p>

            <ol className="mt-10 space-y-8">
              {[
                ["01", "Independent marks", "Five football experts each mark where they believe the centre of the ball sat. Judges work alone and cannot see other marks or any player data."],
                ["02", "Consensus", "The panel agrees a consensus position. Where the rules call for it, the median of the five marks is used instead."],
                ["03", "Oversight", "An independent attorney reviews the image hashes, marks, consensus and ranking, then signs off and uploads a validation letter."],
                ["04", "Ranking", "Every ticket is measured against the consensus position: distance = √((x − jx)² + (y − jy)²) in image pixels. The full ranking is published as a CSV with its hash."],
                ["05", "Tie-break", "Stage 1 compares each tied player's next-best pick. Stage 2 is a panel vote. Stage 3 is sudden death on a fresh image, free of charge."],
              ].map(([n, title, body]) => (
                <li key={n} className="border-t border-rule pt-4">
                  <MetaLabel className="text-ink">{n}</MetaLabel>
                  <h2 className="mt-2 font-display text-[28px] font-medium leading-[1.1] tracking-[-0.02em]">
                    {title}
                  </h2>
                  <p className="mt-2 max-w-[56ch] text-[15px] leading-6 text-ink-muted">{body}</p>
                </li>
              ))}
            </ol>
          </div>

          <aside className="border-t-2 border-ink pt-6">
            <div className="grid grid-cols-2 gap-6">
              <Stat label="Judges per panel" value="5" size="md" />
              <Stat label="Target turnaround" value="48h" size="md" />
            </div>
            <div className="mt-8">
              <SpecTable
                rows={[
                  { label: "Answer image", value: "Private, never served" },
                  { label: "Image hashes", value: "Recorded before opening" },
                  { label: "Ledger", value: "Hash-chained, append-only" },
                  { label: "Ranking", value: "Published, full CSV" },
                  { label: "Validation letter", value: "Signed PDF on the result page" },
                ]}
              />
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
