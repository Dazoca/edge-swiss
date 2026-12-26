import { FreePlayStrip } from "@/components/game/FreePlayStrip";
import { Masthead } from "@/components/raster/Masthead";
import { MetaLabel } from "@/components/raster/MetaLabel";
import { SpecTable } from "@/components/raster/SpecTable";
import { Button } from "@/components/raster/Button";
import { Lines } from "@/components/motion/Lines";
import { Ticker } from "@/components/raster/Ticker";
import { Footer } from "@/components/raster/Footer";
import { HOW_IT_WORKS } from "@/lib/copy";
import { Pitch } from "@/components/graphics/Pitch";
import { StepIcon, type StepIconName } from "@/components/graphics/StepIcon";

export const metadata = {
  title: "How it works",
  description:
    "Six steps from prize to result: pick a prize, spot the ball, place your pick and let the panel decide. Skill competitions for South Africa.",
  alternates: { canonical: "/how-it-works" },
  openGraph: { images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "Edge Swiss · Spot the Ball prize competitions in South Africa" }],  title: "How it works · Edge Swiss", description: "Pick a prize, spot the ball, place your pick and let the panel decide. Skill competitions for South Africa.", url: "/how-it-works", siteName: "Edge Swiss", locale: "en_ZA", type: "website" },
  twitter: { card: "summary_large_image" },
};

const JUDGE_STAGES = [
  { n: "01", title: "Ledger sealed.", body: "The moment the competition closes, the entry ledger is sealed and its head hash is published. No ticket can be added or changed from this point." },
  { n: "02", title: "Independent marks.", body: "Five football experts each mark where they believe the centre of the ball sat. They work privately, without seeing any other marks or any player data." },
  { n: "03", title: "Consensus agreed.", body: "The official position is the mean (average) of the five marks, and those coordinates are recorded." },
  { n: "04", title: "Attorney oversight.", body: "An independent attorney reviews the image hashes, marks, consensus position and ranking output, then signs and uploads a validation letter." },
  { n: "05", title: "Full ranking published.", body: "Every ticket is measured: distance = √((x − jx)² + (y − jy)²) in image pixels. One ranking spans every prize in the competition. The full ranking CSV is published with its hash. The closest pick wins the prize its ticket was bought for." },
];

const STEPS = [
  {
    n: "01",
    title: "Choose your prizes.",
    body: "One competition runs at a time, with many prizes in it: cars, gold, tech, travel, watches, art, cash and luxury. It is open for a fixed window. When the window closes, judging begins.",
    tag: "Browse",
  },
  {
    n: "02",
    title: "Add tickets to your basket.",
    body: "Each ticket is bought for one prize, at that prize's ticket price. Every ticket is a pick on the same match photo. Mix prizes in one basket, then proceed to play.",
    tag: "Basket",
  },
  {
    n: "03",
    title: "Place your picks.",
    body: "The ball is removed from a real match photograph. Zoom in and mark where you believe its centre sat. Drag or nudge any pick until you pay.",
    tag: "Play",
  },
  {
    n: "04",
    title: "Pay once. Lock everything.",
    body: "You pay inside the game, once every pick is placed. One payment locks every pick across every prize in your basket. After payment confirms, each pick is written to the append-only entry ledger. Nothing changes after that.",
    tag: "Lock",
  },
  {
    n: "05",
    title: "Five judges mark the ball.",
    body: "A panel of five independent football experts each place their own mark on the original image. They work privately, without seeing other marks or any player data. An attorney reviews and signs off.",
    tag: "Judge",
  },
  {
    n: "06",
    title: "Closest pick wins.",
    body: "Every pick in the competition, whichever prize it was bought for, is measured against the consensus position in a straight line, in image pixels. The single shortest distance wins the prize that ticket was bought for. The full ranking is published with the judging evidence.",
    tag: "Win",
  },
];

export default function HowItWorksPage() {
  return (
    <div className="min-h-screen">
      <Masthead current="/how-it-works" />

      {/* ── Hero ── */}
      <section className="page">
        <div className="grid-12 pb-12 pt-8">
          <p className="label col-span-4 md:col-span-6 lg:col-span-12">How it works</p>

          <h1 className="display-l col-span-4 mt-4 md:col-span-6 lg:col-span-8">
            {HOW_IT_WORKS.title.replace("\.", "")}
            <br />
            <span className="accent">{HOW_IT_WORKS.turn.replace("\.", "")}</span>
          </h1>

          <div className="col-span-4 mt-5 md:col-span-6 lg:col-span-4 lg:flex lg:items-end">
            <p className="max-w-[42ch] text-[16px] leading-[1.55] text-taupe">
              {HOW_IT_WORKS.lead}
            </p>
          </div>
        </div>
      </section>

      {/* ── Steps: one per row, deep green field behind the numerals ── */}
      <section className="page edge-howsteps">
        <div className="grid-12 pb-20">
          <ol className="col-span-4 md:col-span-6 lg:col-span-12">
            {STEPS.map((s, i) => (
              <li
                key={s.n}
                className="edge-step-item grid grid-cols-[76px_1fr] items-start gap-x-5 gap-y-2 border-t border-rule py-10 md:grid-cols-[140px_1fr] md:gap-x-10 md:py-14 lg:grid-cols-[220px_minmax(0,1fr)_minmax(0,32ch)] lg:gap-x-12"
                data-sr
              >
                <span className="edge-step-num tabular font-display text-[64px] font-normal leading-[0.8] tracking-[-0.05em] md:text-[96px] lg:text-[128px]">
                  {s.n}
                </span>

                <div className="min-w-0">
                  <h2 className="text-[19px] font-medium leading-tight text-ink md:text-[22px]">
                    {s.title}
                  </h2>
                  <p className="mt-3 max-w-[46ch] text-[15px] leading-[1.6] text-taupe md:text-[16px]">{s.body}</p>
                </div>

                {s.tag ? (
                  <span className="edge-step-tag col-span-2 mt-1 justify-self-start md:col-span-1 md:mt-2 lg:justify-self-start">{s.tag}</span>
                ) : null}
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ── Rules table ── */}
      <section className="page border-b border-rule">
        <div className="grid-12 py-16">
          <div className="col-span-4 flex items-baseline justify-between border-b border-rule pb-2 md:col-span-6 lg:col-span-12">
            <MetaLabel className="text-ink">{"The rules in one table"}</MetaLabel>
          </div>

          <div className="col-span-4 mt-8 md:col-span-6 lg:col-span-6">
            <SpecTable
              rows={[
                { label: "Eligibility",   value: "18+ · South African resident" },
                { label: "Prizes",        value: "Cars, gold, tech, travel, watches, art, cash, luxury" },
                { label: "Basket",        value: "Mix any live prizes. Pay once, inside the game" },
                { label: "Pick changes",  value: "Allowed until payment confirms" },
                { label: "Close time",    value: "Fixed, shown in SAST" },
                { label: "Winner",        value: "Shortest straight-line distance to ball" },
                { label: "Tie-break",     value: "Next-best pick → panel vote → sudden death" },
                { label: "Oversight",     value: "Independent attorney sign-off" },
                { label: "Records",       value: "Append-only hash-chained ledger" },
                { label: "Payout",        value: "Prize or 80% cash alternative" },
              ]}
            />
          </div>

          <div className="col-span-4 mt-8 md:col-span-6 lg:col-span-5 lg:col-start-8 lg:mt-8">
            <div className="border-t-2 border-ink pt-6">
              <p className="text-[15px] leading-6 text-ink-muted">
                Every competition is independently overseen. The entry ledger is sealed the moment a
                prize window closes. The judging panel never sees player data. The attorney's
                validation letter is published with every result.
              </p>
              <div className="mt-8 flex flex-wrap gap-4">
                <Button href="#judging" variant="ghost">
                  How judging works →
                </Button>
                <Button href="/#prizes" variant="signal">
                  See the prizes →
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Judging (merged from /judging): deep green panel ── */}
      <section id="judging" style={{ background: "var(--green)" }} className="edge-judging scroll-mt-24">
        <div className="page">
          <div className="grid-12 py-16 md:py-24">
            <p className="label col-span-4 md:col-span-6 lg:col-span-12" style={{ color: "var(--sage)" }}>The panel decides</p>

            <h2 className="display-l col-span-4 mt-4 md:col-span-6 lg:col-span-8" style={{ color: "var(--bone)" }}>
              Five experts.
              <br />
              <span className="accent" style={{ color: "var(--sage)" }}>One mark.</span>
            </h2>

            <div className="col-span-4 mt-5 md:col-span-6 lg:col-span-4 lg:flex lg:items-end">
              <p className="max-w-[42ch] text-[16px] leading-[1.55]" style={{ color: "rgba(243,240,232,.78)" }}>
                When the window closes, five independent football experts each mark the ball&rsquo;s
                centre on the original photograph. They never see each other&rsquo;s marks or any
                player data. An attorney signs off the result.
              </p>
            </div>

            <ol className="col-span-4 mt-12 flex flex-col md:col-span-6 lg:col-span-12">
              {JUDGE_STAGES.map((s2) => (
                <li key={s2.n} className="grid grid-cols-[64px_1fr] gap-4 border-t py-6 md:grid-cols-[96px_1fr] lg:grid-cols-[140px_1fr]" style={{ borderColor: "rgba(243,240,232,.18)" }}>
                  <span className="tabular font-display text-[36px] font-normal leading-none md:text-[48px]" style={{ color: "var(--sage)" }}>{s2.n}</span>
                  <div>
                    <h3 className="font-display text-[22px] font-medium leading-tight md:text-[26px]" style={{ color: "var(--bone)" }}>{s2.title}</h3>
                    <p className="mt-2 max-w-[62ch] text-[15px] leading-[1.55]" style={{ color: "rgba(243,240,232,.7)" }}>{s2.body}</p>
                  </div>
                </li>
              ))}
            </ol>

            <div className="col-span-4 mt-10 grid grid-cols-3 gap-6 md:col-span-6 lg:col-span-12">
              {[["Judges per panel", "5"], ["Target turnaround", "48h"], ["Oversight", "Attorney"]].map(([label, value]) => (
                <div key={label}>
                  <p className="tabular font-display text-[34px] font-medium leading-none md:text-[44px]" style={{ color: "var(--bone)" }}>{value}</p>
                  <p className="label mt-2" style={{ color: "rgba(243,240,232,.6)" }}>{label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <FreePlayStrip />

      <Footer />
    </div>
  );
}
