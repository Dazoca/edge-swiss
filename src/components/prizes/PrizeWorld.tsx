"use client";

import { useState } from "react";
import Link from "next/link";
import { basket, useBasket, useHydrated } from "@/lib/basket";
import { openBasketDrawer } from "@/components/basket/BasketDrawer";
import { pct, priceOrder, type DiscountTier } from "@/lib/discount";
import { nameLines, type World } from "@/lib/worlds";
import { rand } from "@/lib/utils";
import { PrizeArt } from "./PrizeArt";

const MAX = 100;

/** The first screen of a prize: its colour, its name, the prize and the tickets, all in one view. */
export function PrizeWorld({ slug, brand, model, photo, world, valueCents, priceCents, closes, live, tiers }: {
  slug: string; brand: string; model: string; photo?: string; world: World; valueCents: number; priceCents: number; closes: string; live: boolean; tiers: DiscountTier[];
}) {
  const [qty, setQty] = useState(1);
  const inBasket = useBasket().items[slug] ?? 0, ready = useHydrated();
  const priced = priceOrder(tiers, qty, qty * priceCents);
  const lines = nameLines(model), chars = Math.max(...lines.map((l) => l.length), 4);
  const set = (n: number) => setQty(Math.max(1, Math.min(MAX, n)));
  const money = (c: number) => rand(c).replace(".00", "");
  return (
    <section id="play" className="wd" data-world={world} data-lines={lines.length}>
      <h1 className="wd-name" aria-label={`${brand} ${model}`} style={{ ["--c" as string]: chars }}>
        <small aria-hidden="true">{brand}</small>
        {lines.map((l) => <span key={l} aria-hidden="true">{l}</span>)}
      </h1>
      {photo ? <div className="wd-art"><PrizeArt photo={photo} alt={`${brand} ${model}`} sizes="(min-width: 900px) 66vw, 92vw" eager /></div> : null}
      <div className="wd-fact">
        {valueCents > 0 ? <><span>Worth</span><b className="tabular">{money(valueCents)}</b></> : null}
        <span>{live ? `Closes ${closes}` : "Opens soon"}</span>
      </div>
      {live ? (
        <div className="wd-buy">
          <p className="wd-deal" role="status">
            {priced.tier ? `${pct(priced.tier.percent)} off with ${qty} tickets` : `${money(priceCents)} a ticket`}
            {priced.next ? <button type="button" onClick={() => set(qty + priced.next!.need)}>{`${qty + priced.next.need} tickets: ${pct(priced.next.tier.percent)} off`}</button> : null}
          </p>
          <div className="wd-row">
            <div className="wd-step">
              <button type="button" aria-label="One ticket fewer" onClick={() => set(qty - 1)} disabled={qty === 1}>−</button>
              <b className="tabular" aria-live="polite">{qty}</b>
              <button type="button" aria-label="One ticket more" onClick={() => set(qty + 1)}>+</button>
            </div>
            <button type="button" className="wd-go" onClick={() => { basket.add(slug, qty); openBasketDrawer(); }}>
              {`Add ${qty} ${qty === 1 ? "ticket" : "tickets"}, `}<span className="tabular">{money(priced.totalCents)}</span>
            </button>
          </div>
          {ready && inBasket > 0 ? <Link className="wd-in" href="/cart">{`${inBasket} in your basket →`}</Link> : null}
        </div>
      ) : null}
    </section>
  );
}
