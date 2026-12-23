"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { basket } from "@/lib/basket";
import { Button } from "./Button";
import { rand } from "@/lib/utils";
import { pct, priceOrder, type DiscountTier } from "@/lib/discount";
import { TierLadder } from "@/components/basket/Discount";

const BUNDLES = [
  { qty: 1, note: "One pick" },
  { qty: 3, note: "Three picks" },
  { qty: 5, note: "Five picks" },
  { qty: 10, note: "Ten picks" },
];

export function BundlePicker({ priceCents, slug, number, tiers = [] }: { priceCents: number; slug?: string; number?: string; tiers?: DiscountTier[] }) {
  const [qty, setQty] = useState(5);
  const router = useRouter();

  const subtotal = qty * priceCents;
  const priced = priceOrder(tiers, qty, subtotal);

  return (
    <div className="edge-stub p-6">
      <div className="flex items-baseline justify-between">
        <p className="meta text-ink">Choose your tickets</p>
        <p className="meta text-ink-muted">One ticket, one pick</p>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {BUNDLES.map((b) => {
          const active = qty === b.qty;
          return (
            <button
              key={b.qty}
              type="button"
              onClick={() => setQty(b.qty)}
              aria-pressed={active}
              className={`edge-press border px-3 py-3 text-left transition-colors ${
                active
                  ? "border-ink bg-ink text-paper"
                  : "border-rule bg-paper-raised hover:border-ink"
              }`}
            >
              <span className="tabular block font-display text-[28px] font-medium leading-none tracking-[-0.02em]">
                {b.qty}
              </span>
              <span className={`meta mt-2 block ${active ? "text-paper/70" : "text-ink-muted"}`}>
                {b.note}
              </span>
            </button>
          );
        })}
      </div>

      <TierLadder tiers={tiers} qty={qty} className="mt-4" />

      <div className="edge-ticket mt-5">
        <div className="edge-ticket__main">
          <p className="meta text-ink-muted">
            {number ? `${number} · ` : ""}Admit {qty} {qty === 1 ? "pick" : "picks"}
          </p>
          <p key={qty} className="edge-tick tabular mt-2 font-display text-[44px] font-semibold leading-none tracking-[-0.04em]">
            {rand(priced.totalCents)}
          </p>
          {priced.tier ? (
            <p className="meta mt-2 text-ink-muted">
              <s className="tabular">{rand(subtotal)}</s> · {pct(priced.tier.percent)} bulk discount
            </p>
          ) : null}
        </div>
        <div className="edge-ticket__side">
          <p className="meta text-right text-ink-muted">
            Per ticket
            <span className="tabular mt-1 block text-[15px] normal-case tracking-normal text-ink">{rand(priceCents)}</span>
          </p>
          <span className="edge-ticket__code" aria-hidden="true" />
        </div>
      </div>

      <div className="mt-5">
        <Button
          variant="signal"
          block
          disabled={!slug}
          onClick={() => {
            if (!slug) return;
            basket.add(slug, qty);
            router.push("/cart");
          }}
        >
          {slug ? `Add ${qty} ${qty === 1 ? "ticket" : "tickets"} to basket →` : "Opens soon"}
        </Button>
      </div>

      <p className="mt-3 text-[13px] leading-[18px] text-ink-muted">
        Each ticket is one pick. You place your picks in the game and pay there. Picks lock when payment confirms.
      </p>
    </div>
  );
}
