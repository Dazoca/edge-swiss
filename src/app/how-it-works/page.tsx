import { Masthead } from "@/components/raster/Masthead";
import { MetaLabel } from "@/components/raster/MetaLabel";
import { SpecTable } from "@/components/raster/SpecTable";
import { Button } from "@/components/raster/Button";
import { HOW_IT_WORKS } from "@/lib/copy";

export const metadata = { title: "How it works — Edge Swiss" };

const STEPS = [
  {
    n: "01",
    title: "Browse the prize catalogue",
    body: "Cars, gold, tech, travel, watches, art, cash. Each prize is live for a fixed window. When the window closes, judging begins.",
  },
  {
    n: "02",
    title: "Add tickets to your basket",
    body: "Pick any live prize and add tickets to your basket. Each ticket buys one pick on that prize's game image. Mix prizes in one checkout.",
  },
  {
    n: "03",
    title: "Place your picks",
    body: "The ball is removed from a real match photograph. Zoom in, pan around and mark the exact pixel where you believe its centre sat. You can move any pick until you pay.",
  },
  {
    n: "04",
    title: "Pay once, lock everything",
    body: "One payment locks all your picks across every prize in your basket. After payment confirms, picks are written to the entry ledger and cannot be changed.",
  },
  {
    n: "05",
    title: "Judges mark the ball",
    body: "A panel of five football experts marks the ball position independently. An independent attorney reviews the marks and signs off on the consensus.",
  },
  {
    n: "06",
    title: "Closest pick wins",
    body: "Every pick is measured against the consensus in a straight line, in image pixels. The shortest distance wins. The result is published with full judging evidence.",
  },
];

export default function HowItWorksPage() {
  return (
    <div className="min-h-screen">
      <Masthead current="/how-it-works" />
      <main className="px-5 py-12 md:px-12">
        <div className="flex items-baseline justify-between border-b-2 border-ink pb-2">
          <MetaLabel className="text-ink">{"{01} How it works"}</MetaLabel>
          <MetaLabel>Six steps</MetaLabel>
        </div>

        <h1 className="mt-8 max-w-[26ch] font-display text-[56px] font-medium leading-[0.92] tracking-[-0.045em] md:text-[112px]">
          {HOW_IT_WORKS.title}
          <span className="block text-ink-faint">{HOW_IT_WORKS.turn}</span>
        </h1>

        <p className="mt-8 max-w-[62ch] text-[20px] leading-7 text-ink-muted">
          {HOW_IT_WORKS.lead}
        </p>

        <ol className="mt-16 grid gap-10 md:grid-cols-2">
          {STEPS.map((s) => (
            <li key={s.n} className="border-t border-rule pt-4">
              <MetaLabel className="text-ink">{s.n}</MetaLabel>
              <h2 className="mt-3 font-display text-[28px] font-medium leading-[1.1] tracking-[-0.02em]">
                {s.title}
              </h2>
              <p className="mt-2 max-w-[56ch] text-[15px] leading-6 text-ink-muted">{s.body}</p>
            </li>
          ))}
        </ol>

        <section className="mt-16 border-t-2 border-ink pt-8">
          <h2 className="font-display text-[44px] font-medium leading-none tracking-[-0.03em]">
            {HOW_IT_WORKS.tableTitle}
          </h2>
          <div className="mt-6 max-w-[560px]">
            <SpecTable
              rows={[
                { label: "Eligibility", value: "18+ · South African resident" },
                { label: "Prizes", value: "Cars, gold, tech, travel, watches, art, cash" },
                { label: "Basket", value: "Mix any live prizes in one checkout" },
                { label: "Pick changes", value: "Allowed until payment confirms" },
                { label: "Close time", value: "Absolute, in SAST" },
                { label: "Winner", value: "Shortest straight-line distance" },
                { label: "Tie-break", value: "Next-best pick → panel vote → sudden death" },
                { label: "Oversight", value: "Independent attorney sign-off" },
                { label: "Records", value: "Append-only hash-chained ledger" },
              ]}
            />
          </div>
        </section>

        <div className="mt-12">
          <Button href="/prizes" variant="signal">
            See the prizes →
          </Button>
        </div>
      </main>
    </div>
  );
}
