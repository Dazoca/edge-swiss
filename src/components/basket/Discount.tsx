"use client";

import { MetaLabel } from "@/components/raster/MetaLabel";
import { activeTiers, pct, type DiscountTier, type Priced } from "@/lib/discount";
import { rand } from "@/lib/utils";

/** Subtotal, bulk discount line and the "add N more" nudge. The server recomputes all of this at checkout. */
export function DiscountRows({ priced, className = "" }: { priced: Priced; className?: string }) {
  const { tier, next } = priced;
  return (
    <div className={className} data-discount>
      {tier ? (
        <>
          <div className="flex items-baseline justify-between py-1 text-[15px]">
            <span>Subtotal</span>
            <span className="tabular">{rand(priced.subtotalCents)}</span>
          </div>
          <div className="flex items-baseline justify-between py-1 text-[15px]" data-discount-line>
            <span>Bulk discount {pct(tier.percent)} <span className="meta text-ink-muted">({priced.qty} tickets)</span></span>
            <span className="tabular text-ok">−{rand(priced.discountCents)}</span>
          </div>
        </>
      ) : null}
      {next ? (
        <p className="mt-2 border border-dashed border-rule px-3 py-2 text-[13px] leading-[18px]" data-discount-nudge>
          Add {next.need} more {next.need === 1 ? "ticket" : "tickets"} to save {pct(next.tier.percent)}.
        </p>
      ) : null}
    </div>
  );
}

/** Compact ladder: 3 → 5% · 5 → 10% · 10 → 15%, highlighting the tier reached by qty. */
export function TierLadder({ tiers, qty = 0, className = "" }: { tiers: DiscountTier[]; qty?: number; className?: string }) {
  const list = activeTiers(tiers);
  if (list.length === 0) return null;
  const reached = [...list].reverse().find((t) => t.minQty <= qty);
  return (
    <div className={className} data-tier-ladder>
      <MetaLabel>Bulk discount · whole basket</MetaLabel>
      <div className="mt-2 flex flex-wrap gap-2">
        {list.map((t) => (
          <span key={t.minQty} className={`tabular border px-2 py-1 font-mono text-[11px] uppercase tracking-[0.04em] ${reached === t ? "border-ink bg-amber text-[#1a1207]" : "border-rule text-ink-muted"}`}>
            {t.minQty}+ → {pct(t.percent)} off
          </span>
        ))}
      </div>
    </div>
  );
}
