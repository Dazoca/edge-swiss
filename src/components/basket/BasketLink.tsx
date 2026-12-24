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
      className={`tabular inline-flex h-[44px] items-center gap-2 whitespace-nowrap px-2 text-[13px] font-medium leading-none tracking-[-0.01em] transition-colors hover:text-ink ${
        n > 0 ? "text-ink" : "text-taupe"
      } ${className}`}
    >
      <span><span className="hidden sm:inline">Basket · </span><span className="edge-roll"><span key={n} className={n > 0 ? "eg-tick" : undefined}>{String(n).padStart(2, "0")}</span></span></span>
      <span className="sm:hidden" aria-hidden>·</span><span className="edge-roll inline-block"><span key={total}>{rand(total)}</span></span>
      <span className="hidden sm:inline">→</span>
    </Link>
  );
}
