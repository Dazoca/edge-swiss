import { Masthead } from "@/components/raster/Masthead";
import { MetaLabel } from "@/components/raster/MetaLabel";
import { Measure } from "@/components/graphics/Measure";
import { SpecTable } from "@/components/raster/SpecTable";
import { Stat } from "@/components/raster/Stat";
import { Button } from "@/components/raster/Button";
import { Lines } from "@/components/motion/Lines";
import { Ticker } from "@/components/raster/Ticker";
import { Footer } from "@/components/raster/Footer";
import { JUDGING } from "@/lib/copy";

export const metadata = {
  title: "Judging",
  description:
    "Five independent football experts mark where the ball was. The closest pick wins the prize. See how Edge Swiss judging works, with an attorney signing off.",
  alternates: { canonical: "/judging" },
  openGraph: { images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "Edge Swiss · Spot the Ball prize competitions in South Africa" }],  title: "Judging · Edge Swiss", description: "Five independent football experts mark where the ball was. The closest pick wins the prize.", url: "/judging", siteName: "Edge Swiss", locale: "en_ZA", type: "website" },
  twitter: { card: "summary_large_image" },
};

const STAGES = [
  {
    n: "01",
    title: "Ledger sealed.",
    body: "The moment the competition closes, the entry ledger is sealed and its head hash is published. No ticket can be added or changed from this point.",
  },
  {
    n: "02",
    title: "Independent marks.",
    body: "Five football experts each mark where they believe the centre of the ball sat. They work privately, without seeing any other marks or any player data.",
  },
  {
    n: "03",
    title: "Consensus agreed.",
    body: "Each of the five judges marks the ball independently. The official position is the mean (average) of the five marks, and those coordinates are recorded.",
  },
  {
    n: "04",
    title: "Attorney oversight.",
    body: "An independent attorney reviews the image hashes, marks, consensus position and ranking output, then signs and uploads a validation letter.",
  },
  {
    n: "05",
    title: "Full ranking published.",
    body: "Every ticket is measured: distance = √((x − jx)² + (y − jy)²) in image pixels. One ranking spans every prize in the competition. The full ranking CSV is published with its hash. The closest pick wins the prize its ticket was bought for.",
  },
];

export default function JudgingPage() {
  return (
    <div className="min-h-screen">
      <Masthead current="/judging" />

      {/* ── Hero ── */}
      <section className="page border-b border-rule">
        <div className="grid-12 pt-6 pb-16">
          <div className="col-span-4 flex items-baseline justify-between border-b border-rule pb-2 md:col-span-6 lg:col-span-12">
            <MetaLabel className="text-ink">{"Judging"}</MetaLabel>
            <MetaLabel>{JUDGING.label}</MetaLabel>
          </div>

          <Lines
            as="h1"
            className="h-xl col-span-4 mt-8 md:col-span-6 lg:col-span-8"
            lines={[
              { text: JUDGING.title },
              { text: JUDGING.turn, faint: true },
            ]}
          />

          <div className="col-span-4 mt-8 md:col-span-6 lg:col-span-4 lg:flex lg:items-end">
            <p className="max-w-[42ch] text-[17px] leading-[26px] text-ink-muted">
              {JUDGING.lead}
            </p>
          </div>
        </div>
      </section>

      {/* ── Stats row ── */}
      <section className="page border-b border-rule">
        <div className="grid-12 edge-sec">
          <div className="col-span-4 md:col-span-2 lg:col-span-3">
            <Stat label="Judges per panel" value="5" size="md" />
          </div>
          <div className="col-span-4 md:col-span-2 lg:col-span-3">
            <Stat label="Target turnaround" value="48h" size="md" />
          </div>
          <div className="col-span-4 md:col-span-2 lg:col-span-3">
            <Stat label="Oversight" value="Attorney" size="md" />
          </div>
          <div className="col-span-4 lg:col-span-3 lg:flex lg:items-end">
            <p className="text-[13px] leading-[18px] text-ink-muted">
              Judges work independently. No judge sees another's mark or any player data until after
              the consensus is agreed.
            </p>
          </div>
        </div>
      </section>

      <Ticker
        items={[
          "Ledger sealed at close",
          "Five independent experts",
          "Consensus marked",
          "Attorney signs off",
          "Full ranking published",
        ]}
      />

      {/* ── Process stages ── */}
      <section className="page field-lilac field-tint">
        <div className="grid-12 edge-sec">
          <div className="col-span-4 flex items-baseline justify-between border-b border-rule pb-2 md:col-span-6 lg:col-span-12">
            <MetaLabel className="text-ink">{"The process"}</MetaLabel>
            <MetaLabel>Five stages</MetaLabel>
          </div>

          <ol className="col-span-4 mt-10 md:col-span-6 lg:col-span-12">
            {STAGES.map((s, i) => (
              <li
                key={s.n}
                className="grid-12 border-b border-rule py-8 last:border-b-0"
              >
                {/* Number */}
                <div className="col-span-1">
                  <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-faint">
                    {s.n}
                  </span>
                </div>

                {/* Title */}
                <div className="col-span-3 md:col-span-2 lg:col-span-4">
                  <h2 className="font-display text-[24px] font-normal leading-[1.06] tracking-[-0.01em]">
                    {s.title}
                  </h2>
                </div>

                {/* Body */}
                <div className="col-span-4 mt-3 md:col-span-3 md:mt-0 lg:col-span-5">
                  <p className="text-[15px] leading-6 text-ink-muted">{s.body}</p>
                </div>

                {/* Connector */}
                {i < STAGES.length - 1 && (
                  <div className="col-span-1 hidden lg:flex lg:items-center lg:justify-end">
                    <span className="font-mono text-[11px] text-ink-faint">↓</span>
                  </div>
                )}
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ── Transparency table ── */}
      <section className="page border-b border-rule">
        <div className="grid-12 edge-sec">
          <div className="col-span-4 flex items-baseline justify-between border-b border-rule pb-2 md:col-span-6 lg:col-span-12">
            <MetaLabel className="text-ink">{"Transparency record"}</MetaLabel>
          </div>

          <div className="col-span-4 mt-8 md:col-span-6 lg:col-span-5">
            <SpecTable
              rows={[
                { label: "Game image",        value: "Ball removed · public" },
                { label: "Answer image",      value: "Private until result published" },
                { label: "Image hashes",      value: "Recorded before window opens" },
                { label: "Ledger",            value: "Hash-chained, append-only" },
                { label: "Judge marks",       value: "Published after consensus" },
                { label: "Consensus coords",  value: "Published with result" },
                { label: "Full ranking",      value: "CSV with hash, public" },
                { label: "Validation letter", value: "Signed PDF on result page" },
              ]}
            />
          </div>

          <div className="col-span-4 mt-8 md:col-span-6 lg:col-span-5 lg:col-start-8">
            {/* Distance formula card */}
            <div className="border-t-2 border-ink pt-6">
              <MetaLabel className="text-ink">The distance formula</MetaLabel>
              <Measure distance="d" className="mt-4" />
              <p className="mt-4 font-mono text-[18px] leading-relaxed tracking-[-0.01em]">
                d = √((x − j<sub>x</sub>)² + (y − j<sub>y</sub>)²)
              </p>
              <p className="mt-4 text-[13px] leading-[18px] text-ink-muted">
                Where <span className="font-mono">(x, y)</span> is the player's pick and{" "}
                <span className="font-mono">(j<sub>x</sub>, j<sub>y</sub>)</span> is the consensus
                ball position. Measured in image pixels. The pick with the smallest{" "}
                <span className="font-mono">d</span> wins.
              </p>
              <div className="mt-8">
                <Button href="/winners" variant="ghost">
                  View latest result →
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
