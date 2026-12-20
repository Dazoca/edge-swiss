import { Masthead } from "@/components/raster/Masthead";
import { MetaLabel } from "@/components/raster/MetaLabel";
import { SpecTable } from "@/components/raster/SpecTable";
import { Button } from "@/components/raster/Button";

export const metadata = { title: "How it works — Edge Swiss" };

const STEPS = [
  {
    n: "01",
    title: "Choose a prize",
    body: "Every competition is a car, with a cash alternative at 80% of the prize value, rounded to the nearest R1,000.",
  },
  {
    n: "02",
    title: "Buy tickets",
    body: "A ticket costs R10 to R20 depending on the car. You may hold up to 100 tickets per competition. Each ticket buys one pick.",
  },
  {
    n: "03",
    title: "Place your pick",
    body: "The ball is removed from a real match photograph. Zoom in, pan around and mark the exact pixel where you believe the centre of the ball sat. You can move a pick until you pay.",
  },
  {
    n: "04",
    title: "The judges mark the ball",
    body: "A panel of five football experts places their own marks independently. An independent attorney reviews the marks and signs off on the consensus position.",
  },
  {
    n: "05",
    title: "Closest pick wins",
    body: "Every pick is measured against the consensus position in a straight line, in image pixels. The shortest distance wins. Ties follow three fixed stages, published in the rules.",
  },
  {
    n: "06",
    title: "Verification and payout",
    body: "The winner verifies their identity, chooses the car or the cash, and the result is published with the judging evidence and the full ranking.",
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
          Skill, not luck.
          <span className="block text-ink-faint">A straight line.</span>
        </h1>

        <p className="mt-8 max-w-[62ch] text-[20px] leading-7 text-ink-muted">
          Edge Swiss is a skill competition. There is no draw, no random number and no odds. The
          winner is the person whose pick lands closest to where the judges say the ball was.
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
            The rules in one table
          </h2>
          <div className="mt-6 max-w-[560px]">
            <SpecTable
              rows={[
                { label: "Eligibility", value: "18+ · South African resident" },
                { label: "Ticket limit", value: "100 per person per competition" },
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
