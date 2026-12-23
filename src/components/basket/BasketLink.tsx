"use client";

import Link from "next/link";
import { useBasket, ticketCount } from "@/lib/basket";
import { rand } from "@/lib/utils";
import { priceOrder, type DiscountTier } from "@/lib/discount";

/** Header basket pill: the running total only. Ink once it holds a ticket. */
export function BasketLink({ prices = {}, tiers = [], className = "", compact }: { prices?: Record<string, number>; tiers?: DiscountTier[]; className?: string; compact?: boolean }) {
  const b = useBasket();
  const n = ticketCount(b);
  const subtotal = Object.entries(b.items).reduce((a, [slug, q]) => a + q * (prices[slug] ?? 0), 0);
  const total = priceOrder(tiers, n, subtotal).totalCents;
  return (
    <Link
      href="/cart"
      data-basket-target
      aria-label={`Basket ${rand(total)}, ${n} ${n === 1 ? "ticket" : "tickets"}`}
      className={`edge-press tabular inline-flex items-center whitespace-nowrap rounded-full ${n > 0 ? "border-ink bg-ink text-paper" : "border-ink text-ink"} ${className}`}
    >
      <span className="edge-roll inline-block"><span key={total}>{rand(total)}</span></span>
    </Link>
  );
}
