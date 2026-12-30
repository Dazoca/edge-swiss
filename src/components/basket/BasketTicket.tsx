"use client";

import Link from "next/link";
import { PrizeArt } from "@/components/prizes/PrizeArt";
import { basket, useBasket } from "@/lib/basket";
import { activeTiers, pct, type DiscountTier, type Priced } from "@/lib/discount";
import { money } from "@/lib/utils";
import { longestWord, type World } from "@/lib/worlds";

/** One prize in the basket: a ticket in its colour, with a ball for every pick and a tear-off end for the price. */
export function BasketTicket({ slug, prizeSlug, name, photo, word, priceCents, world, small, onLeave }: { slug: string; prizeSlug: string; name: string; photo?: string; word?: string; priceCents: number; world: World; small?: boolean; onLeave?: () => void }) {
  const b = useBasket(), qty = b.items[slug] ?? 0, done = Math.min(b.picks[slug]?.length ?? 0, qty);
  if (!qty) return null;
  return (
    <li className={`tk${small ? " tk--s" : ""}`} data-world={world}>
      <Link href={`/prizes/${prizeSlug}`} className="tk-art" aria-hidden="true" tabIndex={-1} onClick={onLeave}><PrizeArt photo={photo} alt="" word={word ?? ""} sizes="220px" /></Link>
      <div className="tk-main">
        <Link href={`/prizes/${prizeSlug}`} className="tk-name" style={{ ["--l" as string]: longestWord(name) }} onClick={onLeave}>{name}</Link>
        {qty <= 10 ? <div className="tk-dots" role="img" aria-label={`${done} of ${qty} picks placed`}>{Array.from({ length: qty }, (_, i) => <i key={i} data-on={i < done ? "" : undefined} />)}</div> : <p className="tabular">{`${done} of ${qty} picks placed`}</p>}
        <button type="button" className="tk-remove" onClick={() => basket.remove(slug)} aria-label={`Remove ${name}`}>Remove</button>
      </div>
      <div className="tk-stub">
        <b className="tabular">{money(qty * priceCents)}</b>
        <div className="tk-qty">
          <button type="button" aria-label={`One ${name} ticket fewer`} onClick={() => basket.setQty(slug, qty - 1)}>−</button>
          <span className="tabular" aria-live="polite">{qty}</span>
          <button type="button" aria-label={`One ${name} ticket more`} onClick={() => basket.add(slug, 1)}>+</button>
        </div>
      </div>
    </li>
  );
}

/** A row of balls that fills as you add tickets, with the discounts marked on it. */
export function DiscountBalls({ tiers, priced }: { tiers: DiscountTier[]; priced: Priced }) {
  const list = activeTiers(tiers), top = list[list.length - 1], { qty, tier, next } = priced;
  if (!top) return null;
  return (
    <div className="db" data-discount-nudge>
      <p>{tier ? <em>{pct(tier.percent)} off. </em> : null}{next ? `${next.need} more ${next.need === 1 ? "ticket" : "tickets"} for ${pct(next.tier.percent)} off` : "That is the biggest discount"}</p>
      {top.minQty <= 12 ? <div aria-hidden="true">{Array.from({ length: top.minQty }, (_, i) => { const t = list.find((x) => x.minQty === i + 1); return <i key={i} data-on={i < qty ? "" : undefined} data-hit={t ? "" : undefined}>{t ? pct(t.percent) : ""}</i>; })}</div> : null}
    </div>
  );
}

/** Tickets, and the discount when there is one. */
export function SumRows({ priced }: { priced: Priced }) {
  return (
    <dl className="sr tabular" data-discount>
      <div><dt>{`${priced.qty} ${priced.qty === 1 ? "ticket" : "tickets"}`}</dt><dd>{money(priced.subtotalCents)}</dd></div>
      {priced.tier ? <div data-off><dt>{`${pct(priced.tier.percent)} off`}</dt><dd>−{money(priced.discountCents)}</dd></div> : null}
    </dl>
  );
}
