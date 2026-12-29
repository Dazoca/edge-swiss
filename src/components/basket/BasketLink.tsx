"use client";

import Link from "next/link";
import { useBasket, ticketCount } from "@/lib/basket";
import { rand } from "@/lib/utils";
import { priceOrder, type DiscountTier } from "@/lib/discount";
import { openBasketDrawer } from "./BasketDrawer";

/**
 * Header basket pill: ticket count and running total. Lime once it holds a ticket.
 * Opens the basket drawer so you stay on the page; the /cart page stays as the deep
 * link (and the "View full basket" route out of the drawer).
 */
export function BasketLink({ prices = {}, tiers = [], className = "" }: { prices?: Record<string, number>; tiers?: DiscountTier[]; className?: string }) {
  const b = useBasket();
  const n = ticketCount(b);
  const subtotal = Object.entries(b.items).reduce((a, [slug, q]) => a + q * (prices[slug] ?? 0), 0);
  const total = priceOrder(tiers, n, subtotal).totalCents;
  const cls = `edge-basket-pill tabular inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-full border px-4 text-[14px] font-medium leading-none tracking-[-0.01em] transition-colors ${n > 0 ? "border-[var(--green)] bg-[var(--green)] text-[var(--on-cobalt)]" : "border-[var(--green)] bg-[var(--green)] text-[var(--on-cobalt)] hover:opacity-90"} ${className}`;
  const inner = (
    <>
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M5.5 8.5h13l-1 11.75h-11z" /><path d="M9 8.5V7a3 3 0 0 1 6 0v1.5" /></svg>
      <span>Basket</span>
      <span className="edge-roll"><span key={n} className={n > 0 ? "eg-tick" : undefined}>{n}</span></span>
    </>
  );
  return (
    <button
      type="button"
      data-basket-target
      onClick={openBasketDrawer}
      aria-label={`Basket, ${n} ${n === 1 ? "ticket" : "tickets"}${total ? `, ${rand(total)}` : ""}`}
      className={cls}
    >
      {inner}
    </button>
  );
}
