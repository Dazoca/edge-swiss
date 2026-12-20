import { Masthead } from "@/components/raster/Masthead";
import { MetaLabel } from "@/components/raster/MetaLabel";
import { Button, TextLink } from "@/components/raster/Button";
import { Countdown } from "@/components/raster/Countdown";
import { Footer } from "@/components/raster/Footer";
import { Lines } from "@/components/motion/Lines";
import { Ticket } from "@/components/graphics/Ticket";
import { liveCompetition, getPrize } from "@/lib/data";
import { rand, randShort } from "@/lib/utils";
import { CART } from "@/lib/copy";

export const metadata = { title: "Cart — Edge Swiss" };

export default function CartPage() {
  const c = liveCompetition();
  const prize = getPrize(c.prizeSlug);

  return (
    <div className="min-h-screen">
      <Masthead />

      <section className="page border-b border-rule">
        <div className="grid-12 pt-6 pb-16">
          <div className="col-span-4 flex items-baseline justify-between border-b border-rule pb-2 md:col-span-6 lg:col-span-12">
            <MetaLabel className="text-ink">{"{01} Your cart"}</MetaLabel>
            <MetaLabel>0 tickets</MetaLabel>
          </div>

          <div className="col-span-4 mt-8 md:col-span-6 lg:col-span-7">
            <Lines as="h1" className="h-xl" lines={[{ text: "Nothing here" }, { text: "yet.", className: "text-signal" }]} />
            <p className="mt-8 max-w-[44ch] text-[17px] leading-[26px] text-ink-muted" data-sr>
              {CART.emptyLead}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-6" data-sr>
              <Button href="/prizes" variant="signal">
                See the prizes →
              </Button>
              <TextLink href="/account/entries">View your entries →</TextLink>
            </div>
          </div>

          <div className="col-span-4 mt-12 md:col-span-6 lg:col-span-4 lg:col-start-9 lg:mt-8" data-sr>
            <MetaLabel className="text-ink">Your ticket</MetaLabel>
            <Ticket
              className="mt-3"
              meta={`${c.number} · Admit 0 picks`}
              value={rand(0)}
              sideLabel="Per ticket"
              sideValue={rand(c.ticketPriceCents)}
            />
            <p className="mt-3 text-[13px] leading-[18px] text-ink-muted">
              Your ticket fills in as you place picks. Nothing is charged until checkout.
            </p>
          </div>
        </div>
      </section>

      {prize ? (
        <section className="page field-cobalt">
          <div className="grid-12 py-16">
            <div className="col-span-4 flex items-baseline justify-between border-b border-rule pb-2 md:col-span-6 lg:col-span-12">
              <MetaLabel className="text-ink">{"{02} Live now"}</MetaLabel>
              <MetaLabel>{c.number}</MetaLabel>
            </div>
            <div className="col-span-4 mt-8 md:col-span-6 lg:col-span-7">
              <Lines
                className="h-l"
                lines={[{ text: `${prize.brand} ${prize.model}` }, { text: `${randShort(prize.rrpCents)} · ${rand(c.ticketPriceCents)} a ticket`, faint: true }]}
              />
            </div>
            <div className="col-span-4 mt-8 md:col-span-6 lg:col-span-4 lg:col-start-9" data-sr>
              <MetaLabel>Closes in</MetaLabel>
              <div className="mt-3">
                <Countdown to={c.closesAt} />
              </div>
              <div className="mt-8">
                <Button href={`/play/${c.slug}`} variant="ghost">
                  Play Spot the Ball →
                </Button>
              </div>
            </div>
          </div>
        </section>
      ) : null}

      <Footer />
    </div>
  );
}
