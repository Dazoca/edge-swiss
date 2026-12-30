"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { basket, ticketCount, useBasket, useHydrated } from "@/lib/basket";
import { activeTiers, pct, priceOrder, type DiscountTier } from "@/lib/discount";
import { shortName } from "@/lib/home-prizes";
import { money } from "@/lib/utils";
import { openBasketDrawer, type DrawerRow } from "./BasketDrawer";

const ADDED = "edge:added";
let last = "";
/** Tell the page that a ticket for this prize was just added. */
export function added(slug: string) { last = slug; window.dispatchEvent(new Event(ADDED)); }
/** The prize added last, if it is still in the basket; otherwise the newest one there. */
export const lastAdded = (items: Record<string, number>) => (items[last] ? last : Object.keys(items).filter((k) => items[k] > 0).pop() ?? "");

/** The bulk discounts as buttons. The discount counts every ticket in the basket; a button tops up one prize to reach it. */
export function Deals({ rows, tiers, slug }: { rows: DrawerRow[]; tiers: DiscountTier[]; slug: string }) {
  const { items } = useBasket(), row = rows.find((r) => r.slug === slug), list = activeTiers(tiers);
  if (!row || !list.length) return null;
  const lines = rows.filter((r) => items[r.slug] > 0), tickets = lines.reduce((a, r) => a + items[r.slug], 0), sub = lines.reduce((a, r) => a + items[r.slug] * r.priceCents, 0);
  const now = priceOrder(tiers, tickets, sub), many = lines.length > 1;
  return (
    <div className="dl">
      <div className="dl-opts" role="group" aria-label="Bulk discounts" style={{ gridTemplateColumns: `repeat(${Math.min(4, list.length)}, minmax(0, 1fr))` }}>
        {list.map((t) => {
          const need = t.minQty - tickets, got = need <= 0, total = priceOrder(tiers, t.minQty, sub + need * row.priceCents).totalCents, on = now.tier?.minQty === t.minQty;
          return (
            <button key={t.minQty} type="button" data-on={on ? "" : undefined} aria-disabled={got || undefined} onClick={() => { if (got) return; last = slug; basket.add(slug, need); }}
              aria-label={got ? `${t.minQty} tickets, ${pct(t.percent)} off, reached` : `Make it ${t.minQty} tickets for ${money(total)}, ${pct(t.percent)} off`}>
              <b>{pct(t.percent)} off</b><span>{t.minQty} tickets</span><span className="tabular">{on ? "Applied" : got ? "Reached" : money(total)}</span>
            </button>
          );
        })}
      </div>
      <p>{many ? `Tickets for all your prizes count. These add more for ${shortName(row)}.` : "Mix any prizes. Every ticket counts."}</p>
    </div>
  );
}

/** Slides up when a ticket is added from a prize card: what is in the basket, and what more tickets would save. */
export function DealBar({ rows, tiers }: { rows: DrawerRow[]; tiers: DiscountTier[] }) {
  const [slug, setSlug] = useState(""), [held, setHeld] = useState(false), [beat, setBeat] = useState(0);
  const b = useBasket(), ready = useHydrated(), path = usePathname();
  const tickets = ready ? ticketCount(b) : 0, open = !!slug && tickets > 0 && activeTiers(tiers).length > 0;

  useEffect(() => {
    const on = () => { setSlug(last); setBeat((n) => n + 1); }, off = () => setSlug("");
    window.addEventListener(ADDED, on);
    window.addEventListener("edge:basket-open", off);
    return () => { window.removeEventListener(ADDED, on); window.removeEventListener("edge:basket-open", off); };
  }, []);
  useEffect(() => setSlug(""), [path]);
  /* it leaves by itself, but never while someone is using it */
  useEffect(() => {
    if (!open || held) return;
    const id = setTimeout(() => setSlug(""), 9000);
    return () => clearTimeout(id);
  }, [open, held, beat, tickets]);

  if (!open) return null;
  const lines = rows.filter((r) => b.items[r.slug] > 0), priced = priceOrder(tiers, tickets, lines.reduce((a, r) => a + b.items[r.slug] * r.priceCents, 0));
  return (
    <div className="dl-bar" role="region" aria-label="Bulk discounts" onPointerEnter={(e) => e.pointerType === "mouse" && setHeld(true)} onPointerLeave={() => setHeld(false)}
      onFocus={(e) => { if (e.target.matches(":focus-visible")) setHeld(true); }} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setHeld(false); }} onKeyDown={(e) => e.key === "Escape" && setSlug("")}>
      <div className="dl-top">
        <p role="status"><b>{`${tickets} ${tickets === 1 ? "ticket" : "tickets"}, ${money(priced.totalCents)}`}</b>{priced.next ? `${priced.next.need} more for ${pct(priced.next.tier.percent)} off` : "That is the biggest discount"}</p>
        <button type="button" className="dl-go" onClick={openBasketDrawer}>Basket</button>
        <button type="button" className="dl-x" aria-label="Close" onClick={() => setSlug("")}><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13" /></svg></button>
      </div>
      <Deals rows={rows} tiers={tiers} slug={slug} />
    </div>
  );
}
