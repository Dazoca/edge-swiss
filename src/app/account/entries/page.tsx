import { Masthead } from "@/components/raster/Masthead";
import { MetaLabel } from "@/components/raster/MetaLabel";
import { Stepper } from "@/components/raster/Stepper";
import { Button } from "@/components/raster/Button";
import { Countdown } from "@/components/raster/Countdown";
import { Footer } from "@/components/raster/Footer";
import { Lines } from "@/components/motion/Lines";
import { Ticket } from "@/components/graphics/Ticket";
import { liveCompetition, getPrize } from "@/lib/data";
import { num } from "@/lib/utils";
import { ENTRIES } from "@/lib/copy";

export const metadata = { title: "My entries — Edge Swiss" };

// Sample tickets — replace with the member's ledger rows when live
const TICKETS = [
  { number: "N°000418", x: 2296, y: 1063 },
  { number: "N°000419", x: 1840, y: 1201 },
];

export default async function EntriesPage() {
  const c = await liveCompetition();
  const prize = await getPrize(c.prizeSlug);
  const prizeName = prize ? `${prize.brand} ${prize.model}` : "";

  return (
    <div className="min-h-screen">
      <Masthead />

      <section className="page border-b border-rule">
        <div className="grid-12 pt-6 pb-16">
          <div className="col-span-4 flex items-baseline justify-between border-b border-rule pb-2 md:col-span-6 lg:col-span-12">
            <MetaLabel className="text-ink">{"{01} My entries"}</MetaLabel>
            <MetaLabel>{c.number} · {prizeName}</MetaLabel>
          </div>

          <Lines
            as="h1"
            className="h-xl col-span-4 mt-8 md:col-span-6 lg:col-span-9"
            lines={[{ text: "Where your" }, { text: "tickets stand.", className: "text-signal" }]}
          />
        </div>
      </section>

      <section className="page field-ink">
        <div className="grid-12 py-12">
          <div className="col-span-4 md:col-span-6 lg:col-span-5">
            <MetaLabel>{c.number} · closes in</MetaLabel>
            <div className="mt-3">
              <Countdown to={c.closesAt} tone="lime" size="lg" />
            </div>
          </div>
          <div className="col-span-4 mt-10 md:col-span-6 lg:col-span-6 lg:col-start-7 lg:mt-0 lg:self-end" data-sr>
            <Stepper steps={["Entered", "Open", "Judging", "Result"]} current={1} />
            <p className="mt-4 text-[13px] leading-[18px] text-ink-muted">
              Judging starts when the window closes. You will see your distance here once the result is published.
            </p>
          </div>
        </div>
      </section>

      <section className="page border-b border-rule">
        <div className="grid-12 py-16">
          <div className="col-span-4 flex items-baseline justify-between border-b border-rule pb-2 md:col-span-6 lg:col-span-12">
            <MetaLabel className="text-ink">{"{02} Locked tickets"}</MetaLabel>
            <MetaLabel>{TICKETS.length} tickets</MetaLabel>
          </div>

          {TICKETS.map((t) => (
            <div key={t.number} className="col-span-4 mt-8 md:col-span-3 lg:col-span-6" data-sr>
              <Ticket
                meta={`Ticket ${t.number} · ${prizeName}`}
                value={`X ${num(t.x)} / Y ${num(t.y)}`}
                sideLabel="Locked"
                sideValue="Paid"
              />
            </div>
          ))}

          <div className="col-span-4 mt-10 md:col-span-6 lg:col-span-6">
            <Button href="/prizes" variant="signal">
              Add more tickets →
            </Button>
          </div>
          <p className="col-span-4 mt-10 max-w-[62ch] text-[13px] leading-[18px] text-ink-muted md:col-span-6 lg:col-span-5 lg:col-start-8">
            {ENTRIES.note}
          </p>
        </div>
      </section>

      <Footer />
    </div>
  );
}
