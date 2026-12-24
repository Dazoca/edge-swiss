"use client";

import Link from "next/link";
import { useBasket, ticketCount } from "@/lib/basket";
import { rand } from "@/lib/utils";
import { priceOrder, type DiscountTier } from "@/lib/discount";

/** Header basket button: ticket count and running total. Lime once it holds a ticket. */
export function BasketLink({ prices = {}, tiers = [], className = "" }: { prices?: Record<string, number>; tiers?: DiscountTier[]; className?: string }) {
  const b = useBasket();
  const n = ticketCount(b);
  const subtotal = Object.entries(b.items).reduce((a, [slug, q]) => a + q * (prices[slug] ?? 0), 0);
  const total = priceOrder(tiers, n, subtotal).totalCents;
  return (
    <Link
      href="/cart"
      data-basket-target
      aria-label={`Basket, ${n} ${n === 1 ? "ticket" : "tickets"}`}
      className={`edge-press min-h-[44px] tabular inline-flex items-center gap-2 whitespace-nowrap border px-3 py-[9px] text-[12px] sm:gap-3 sm:py-[13px] sm:text-[13px] font-medium uppercase leading-4 tracking-[0.06em] transition-colors hover:border-[#171614] hover:bg-[#171614] hover:text-white sm:px-6 ${
        n > 0 ? "border-signal bg-signal text-on-signal" : "border-ink text-ink"
      } ${className}`}
    >
      <span><span className="hidden sm:inline">Basket · </span><span className="edge-roll"><span key={n} className={n > 0 ? "eg-tick" : undefined}>{String(n).padStart(2, "0")}</span></span></span>
      <span className="sm:hidden" aria-hidden>·</span><span className="edge-roll inline-block"><span key={total}>{rand(total)}</span></span>
      <span className="hidden sm:inline">→</span>
    </Link>
  );
}
