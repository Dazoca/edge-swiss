"use client";

import Link from "next/link";
import { useBasket, ticketCount } from "@/lib/basket";
import { rand } from "@/lib/utils";

/** Header basket button: ticket count and running total. Lime once it holds a ticket. */
export function BasketLink({ prices = {}, className = "" }: { prices?: Record<string, number>; className?: string }) {
  const b = useBasket();
  const n = ticketCount(b);
  const total = Object.entries(b.items).reduce((a, [slug, q]) => a + q * (prices[slug] ?? 0), 0);
  return (
    <Link
      href="/cart"
      data-basket-target
      aria-label={`Basket, ${n} ${n === 1 ? "ticket" : "tickets"}`}
      className={`edge-press tabular inline-flex items-center gap-2 whitespace-nowrap border px-3 py-[9px] text-[12px] sm:gap-3 sm:py-[13px] sm:text-[13px] font-medium uppercase leading-4 tracking-[0.06em] transition-colors hover:border-[#0a0a0a] hover:bg-[#0a0a0a] hover:text-white sm:px-6 ${
        n > 0 ? "border-[#0a0a0a] bg-lime text-[#0a0a0a]" : "border-ink text-ink"
      } ${className}`}
    >
      <span><span className="hidden sm:inline">Basket · </span><span className="sm:hidden" aria-hidden>Bag </span><span className="edge-roll"><span key={n}>{String(n).padStart(2, "0")}</span></span></span>
      <span className="edge-roll inline-block"><span key={total}>{rand(total)}</span></span>
      <span className="hidden sm:inline">→</span>
    </Link>
  );
}
