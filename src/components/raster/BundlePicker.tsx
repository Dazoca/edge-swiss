"use client";

import { useState } from "react";
import { Button } from "./Button";
import { rand } from "@/lib/utils";

const BUNDLES = [
  { qty: 1, note: "One pick" },
  { qty: 5, note: "Save 5%" },
  { qty: 10, note: "Save 10%" },
  { qty: 25, note: "Save 15%" },
];

export function BundlePicker({ priceCents, href }: { priceCents: number; href?: string }) {
  const [qty, setQty] = useState(5);

  const subtotal = qty * priceCents;

  return (
    <div className="edge-stub p-6">
      <div className="flex items-baseline justify-between">
        <p className="meta text-ink">Choose your tickets</p>
        <p className="meta text-ink-muted">The more you pick, the better your odds</p>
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

      <div className="mt-5 flex items-baseline justify-between border-t border-rule pt-4">
        <div>
          <p className="meta text-ink-muted">Total</p>
          <p key={qty} className="edge-tick tabular mt-1 font-display text-[44px] font-semibold leading-none tracking-[-0.04em]">
            {rand(subtotal)}
          </p>
        </div>
        <div className="text-right">
          <p className="meta text-ink-muted">Per ticket</p>
          <p className="tabular mt-1 text-[15px]">{rand(priceCents)}</p>
        </div>
      </div>

      <div className="mt-5">
        <Button variant="signal" block href={href}>
          Play and place {qty} {qty === 1 ? "pick" : "picks"} →
        </Button>
      </div>

      <p className="mt-3 text-[13px] leading-[18px] text-ink-muted">
        You can move or remove any pick until payment confirms. After that, picks lock.
      </p>
    </div>
  );
}
