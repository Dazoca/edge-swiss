"use client";

import { pct, priceOrder } from "@/lib/discount";
import { nameLines, type World } from "@/lib/worlds";
import { PrizeArt } from "./PrizeArt";
import { Dots } from "@/components/graphics/Dots";
import { money } from "@/lib/utils";
import { InBasket, TicketButton, TicketStep, useOrder } from "./PrizeOrder";

/** The first screen of a prize: its colour, its name, the prize and the tickets, all in one view. */
export function PrizeWorld({ brand, model, photo, photos, about, world, valueCents, closes, live }: {
  brand: string; model: string; photo?: string; photos: number; about: boolean; world: World; valueCents: number; closes: string; live: boolean;
}) {
  const { qty, set, priceCents, tiers } = useOrder();
  const priced = priceOrder(tiers, qty, qty * priceCents);
  const lines = nameLines(model), chars = Math.max(...lines.map((l) => l.length), 4);
  const see = photos > 1 ? `See ${photos} photos` : photos === 1 ? "See the photo" : "";
  return (
    <section id="play" className="wd" data-world={world} data-dots="" data-lines={lines.length}>
      <Dots y={0.5} />
      <h1 className="wd-name" aria-label={`${brand} ${model}`} style={{ ["--c" as string]: chars }}>
        <small aria-hidden="true">{brand}</small>
        {lines.map((l) => <span key={l} aria-hidden="true">{l}</span>)}
      </h1>
      {photo ? <div className="wd-art"><PrizeArt photo={photo} alt={`${brand} ${model}`} sizes="(min-width: 900px) 66vw, 92vw" eager /></div> : null}
      <div className="wd-fact">
        {valueCents > 0 ? <><span>Worth</span><b className="tabular">{money(valueCents)}</b></> : null}
        <span>{live ? `Closes ${closes}` : "Opens soon"}</span>
        {see || about ? <a className="wd-read" href="#about">{[see, about ? (see ? "and read more" : "Read more") : ""].filter(Boolean).join(" ")} <span aria-hidden="true">↓</span></a> : null}
      </div>
      {live ? (
        <div className="wd-buy">
          <p className="wd-deal" role="status">
            {priced.tier ? `${pct(priced.tier.percent)} off with ${qty} tickets` : `${money(priceCents)} a ticket`}
            {priced.next ? <button type="button" onClick={() => set(qty + priced.next!.need)}>{`${qty + priced.next.need} tickets: ${pct(priced.next.tier.percent)} off`}</button> : null}
          </p>
          <div className="wd-row"><TicketStep /><TicketButton /></div>
          <InBasket />
        </div>
      ) : null}
    </section>
  );
}
