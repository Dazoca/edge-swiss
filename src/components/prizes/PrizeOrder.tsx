"use client";

import { Roll } from "@/components/motion/Roll";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { basket, useBasket, useHydrated } from "@/lib/basket";
import { added } from "@/components/basket/Deals";
import { openBasketDrawer } from "@/components/basket/BasketDrawer";
import { activeTiers, pct, priceOrder, type DiscountTier } from "@/lib/discount";
import type { World } from "@/lib/worlds";
import { money } from "@/lib/utils";
import { PrizeArt } from "./PrizeArt";

const MAX = 100;
const tickets = (n: number) => `${n} ${n === 1 ? "ticket" : "tickets"}`;

type Order = { slug: string; priceCents: number; tiers: DiscountTier[]; qty: number; set: (n: number) => void };
const Ctx = createContext<Order | null>(null);
export const useOrder = () => { const o = useContext(Ctx); if (!o) throw new Error("PrizeOrder is missing"); return o; };

/** One ticket count for the whole prize page: the first screen, the bar and the ticket panel all share it. */
export function PrizeOrder({ slug, priceCents, tiers, children }: { slug: string; priceCents: number; tiers: DiscountTier[]; children: ReactNode }) {
  const [qty, setQty] = useState(1);
  return <Ctx.Provider value={{ slug, priceCents, tiers, qty, set: (n) => setQty(Math.max(1, Math.min(MAX, n))) }}>{children}</Ctx.Provider>;
}

export function TicketStep() {
  const { qty, set } = useOrder();
  return (
    <div className="wd-step">
      <button type="button" aria-label="One ticket fewer" onClick={() => set(qty - 1)} disabled={qty === 1}>−</button>
      <b className="tabular">{qty}</b>
      <button type="button" aria-label="One ticket more" onClick={() => set(qty + 1)} disabled={qty === MAX}>+</button>
    </div>
  );
}

export function TicketButton() {
  const { slug, priceCents, tiers, qty } = useOrder();
  return (
    <button type="button" className="wd-go" onClick={() => { basket.add(slug, qty); added(slug); openBasketDrawer(); }}>
      {`Add ${tickets(qty)}, `}<Roll value={money(priceOrder(tiers, qty, qty * priceCents).totalCents)} />
    </button>
  );
}

export function InBasket() {
  const n = useBasket().items[useOrder().slug] ?? 0, ready = useHydrated();
  return ready && n > 0 ? <Link className="wd-in" href="/cart">{`${n} in your basket →`}</Link> : null;
}

/** Follows you between the first screen and the ticket panel, which have buttons of their own. */
export function TicketBar({ photo, name }: { photo?: string; name: string }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    let raf = 0;
    const look = () => {
      raf = 0;
      const first = document.querySelector(".wd")?.getBoundingClientRect(), panel = document.querySelector(".pt")?.getBoundingClientRect(), h = window.innerHeight;
      setShow(!!first && first.bottom < h * 0.45 && (!panel || panel.top > h * 0.93));
    };
    const ask = () => { if (!raf) raf = requestAnimationFrame(look); };
    look();
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    return () => { window.removeEventListener("scroll", ask); window.removeEventListener("resize", ask); cancelAnimationFrame(raf); };
  }, []);
  return (
    <div className="pbar" data-off={show ? undefined : ""} role="group" aria-label={`Tickets for ${name}`}>
      {photo ? <span className="pbar-art" aria-hidden="true"><PrizeArt photo={photo} alt="" sizes="80px" /></span> : null}
      <TicketStep />
      <TicketButton />
    </div>
  );
}

/** The ticket panel near the end: one tap for 1 ticket or for each discount. */
export function TicketPanel({ world, children }: { world: World; children?: ReactNode }) {
  const { tiers, qty, set, priceCents } = useOrder();
  const deals = activeTiers(tiers).map((t) => t.minQty);
  const steps = [...new Set([1, ...(deals.length ? deals : [3, 5, 10])])].sort((a, b) => a - b).slice(0, 5);
  return (
    <section className="pt" data-world={world} aria-label="Tickets">
      <h2 className="ph"><span>How many</span> <span>picks?</span></h2>
      <div>
        <div className="pt-opts" role="group" aria-label="Number of tickets" style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}>
          {steps.map((n) => {
            const t = priceOrder(tiers, n, n * priceCents).tier;
            return <button key={n} type="button" aria-pressed={qty === n} onClick={() => set(n)}>{n <= 10 ? <i className="pt-dots" aria-hidden="true" style={{ ["--n" as string]: Math.min(5, n) }}>{Array.from({ length: n }, (_, i) => <u key={i} />)}</i> : null}<b className="tabular">{n}</b>{t ? `${pct(t.percent)} off` : money(n * priceCents)}</button>;
          })}
        </div>
        <TicketButton />
        <InBasket />
      </div>
      <div className="pt-small">{children}</div>
    </section>
  );
}
