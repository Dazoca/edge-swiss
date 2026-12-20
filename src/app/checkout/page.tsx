import { Masthead } from "@/components/raster/Masthead";
import { MetaLabel } from "@/components/raster/MetaLabel";
import { SpecTable } from "@/components/raster/SpecTable";
import { Button } from "@/components/raster/Button";
import { Checkbox } from "@/components/raster/Field";
import { Stepper } from "@/components/raster/Stepper";
import { Footer } from "@/components/raster/Footer";
import { Lines } from "@/components/motion/Lines";
import { Ticket } from "@/components/graphics/Ticket";
import { liveCompetition } from "@/lib/data";
import { rand } from "@/lib/utils";
import { CHECKOUT, CTA } from "@/lib/copy";

export const metadata = { title: "Checkout — Edge Swiss" };

const METHODS = ["Card", "Instant EFT", "Capitec Pay"];

export default function CheckoutPage() {
  const c = liveCompetition();

  return (
    <div className="min-h-screen">
      <Masthead />

      <section className="page border-b border-rule">
        <div className="grid-12 pt-6 pb-12">
          <div className="col-span-4 flex items-baseline justify-between border-b border-rule pb-2 md:col-span-6 lg:col-span-12">
            <MetaLabel className="text-ink">{"{01} Checkout"}</MetaLabel>
            <MetaLabel>{c.number} · Spot the Ball</MetaLabel>
          </div>

          <Lines
            as="h1"
            className="h-xl col-span-4 mt-8 md:col-span-6 lg:col-span-8"
            lines={[{ text: CHECKOUT.title }, { text: CHECKOUT.turn, className: "text-signal" }]}
          />

          <div className="col-span-4 mt-10 md:col-span-6 lg:col-span-6" data-sr>
            <Stepper steps={["Picks", "Review", "Pay", "Locked"]} current={1} />
          </div>
        </div>
      </section>

      <section className="page border-b border-rule">
        <div className="grid-12 py-12">
          <div className="col-span-4 md:col-span-6 lg:col-span-6" data-sr>
            <MetaLabel className="text-ink">{"{02} Order"}</MetaLabel>
            <div className="mt-4">
              <SpecTable
                rows={[
                  { label: "Tickets", value: "0" },
                  { label: "Subtotal", value: rand(0) },
                  { label: "Credit applied", value: rand(0) },
                  { label: "Total", value: rand(0) },
                ]}
              />
            </div>

            <div className="mt-10">
              <MetaLabel className="text-ink">{"{03} Pay with"}</MetaLabel>
              <ul className="mt-4 grid grid-cols-3 gap-2">
                {METHODS.map((m) => (
                  <li key={m} className="border border-rule bg-paper-raised px-3 py-4 text-center font-mono text-[11px] uppercase tracking-[0.04em]">
                    {m}
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-10 space-y-4">
              <Checkbox id="checkout-confirm" label={CHECKOUT.confirm} />
              <Checkbox id="checkout-credit" label="Use my credit balance towards this order." />
            </div>
            <div className="mt-8">
              <Button variant="signal">{CTA.checkout}</Button>
            </div>
            <p className="mt-6 max-w-[62ch] text-[13px] leading-[18px] text-ink-muted">{CHECKOUT.note}</p>
          </div>

          <aside className="field-ink col-span-4 mt-12 p-6 md:col-span-6 md:p-8 lg:col-span-5 lg:col-start-8 lg:mt-0 lg:self-start" data-sr>
            <div className="flex items-baseline justify-between border-b border-rule pb-2">
              <MetaLabel className="text-ink">Your picks</MetaLabel>
              <MetaLabel>0 placed</MetaLabel>
            </div>
            <Ticket
              className="mt-6"
              meta={`${c.number} · Admit 0 picks`}
              value={rand(0)}
              sideLabel="Per ticket"
              sideValue={rand(c.ticketPriceCents)}
            />
            <p className="mt-6 text-[15px] leading-6 text-ink-muted">
              No picks in the cart yet. Open the game to place them.
            </p>
            <div className="mt-6">
              <Button href={`/play/${c.slug}`} variant="lime">
                Open the game →
              </Button>
            </div>
          </aside>
        </div>
      </section>

      <Footer />
    </div>
  );
}
