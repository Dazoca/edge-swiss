"use client";

import Link from "next/link";
import { useBasket, ticketCount } from "@/lib/basket";

export function BasketLink({ className = "" }: { className?: string }) {
  const n = ticketCount(useBasket());
  return (
    <Link
      href="/cart"
      aria-label={`Basket, ${n} ${n === 1 ? "ticket" : "tickets"}`}
      className={`edge-press inline-flex h-8 items-center gap-2 whitespace-nowrap border px-3 label text-[11px] transition-colors ${
        n > 0 ? "border-signal bg-signal text-on-signal" : "border-ink text-ink"
      } ${className}`}
    >
      Basket
      <span key={n} className="edge-tick tabular">{n}</span>
    </Link>
  );
}
