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
      <section className="page relative overflow-hidden border-b border-rule">
        <Pitch className="pointer-events-none absolute -right-[30%] top-[54%] w-[150%] -translate-y-1/2 text-[color:var(--rule)] md:-right-[4%] md:w-[60%]" />
        <div className="grid-12 relative pt-6 pb-16">
          <div className="col-span-4 flex items-baseline justify-between border-b border-rule pb-2 md:col-span-6 lg:col-span-12">
            <MetaLabel className="text-ink">{"How it works"}</MetaLabel>
            <MetaLabel>Six steps</MetaLabel>
          </div>

          <Lines
            as="h1"
            className="h-xl col-span-4 mt-8 md:col-span-6 lg:col-span-8"
            lines={[
              { text: HOW_IT_WORKS.title },
              { text: HOW_IT_WORKS.turn, faint: true },
            ]}
          />

          <div className="col-span-4 mt-8 md:col-span-6 lg:col-span-4 lg:flex lg:items-end">
            <p className="max-w-[42ch] text-[17px] leading-[26px] text-ink-muted">
              {HOW_IT_WORKS.lead}
            </p>
          </div>
        </div>
      </section>

      <Ticker
        items={[
          "Choose prizes",
          "Add to basket",
          "Place picks",
          "Pay once",
          "Judges mark the ball",
          "Closest pick wins",
        ]}
      />

      {/* ── Steps ── */}
      <section className="page field-lilac field-tint">
        <div className="grid-12 edge-sec">
          <div className="col-span-4 flex items-baseline justify-between border-b border-rule pb-2 md:col-span-6 lg:col-span-12">
            <MetaLabel className="text-ink">{"The steps"}</MetaLabel>
            <MetaLabel>{STEPS.length} steps</MetaLabel>
          </div>

          <ol className="col-span-4 mt-10 grid gap-0 md:col-span-6 lg:col-span-12 lg:grid-cols-3">
            {STEPS.map((s, i) => (
              <li
                key={s.n}
                className="border-b border-rule py-8 lg:border-b-0 lg:border-r lg:px-8 lg:first:pl-0 lg:last:border-r-0 lg:last:pr-0"
              >
                {/* Step number + tag */}
                <div className="flex items-baseline justify-between">
                  <span className="font-mono text-[48px] font-medium leading-none tracking-[-0.04em] text-ink-faint">
                    {s.n}
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-ink-faint border border-rule px-2 py-1">
                    {s.tag}
                  </span>
                </div>

                {/* Divider */}
                <div className="mt-6 h-px bg-rule" />

                <StepIcon
                  name={(["browse", "ticket", "pick", "lock", "judge", "win"] as StepIconName[])[i]}
                  className="mt-6"
                />

                {/* Title + body */}
                <h2 className="mt-5 font-display text-[24px] font-normal leading-[1.06] tracking-[-0.01em]">
                  {s.title}
                </h2>
                <p className="mt-3 text-[15px] leading-6 text-ink-muted">{s.body}</p>

                {/* Visual connector — arrow on all but last */}
                {i < STEPS.length - 1 && (
                  <p className="mt-6 font-mono text-[11px] text-ink-faint">↓</p>
                )}
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ── Rules table ── */}
      <section className="page border-b border-rule">
        <div className="grid-12 edge-sec">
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
                <Button href="/judging" variant="ghost">
                  How judging works →
                </Button>
                <Button href="/prizes" variant="signal">
                  See the prizes →
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <FreePlayStrip />

      <Footer />
    </div>
  );
}
