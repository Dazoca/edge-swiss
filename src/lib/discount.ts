/**
 * Bulk ticket discounts. Mirrors the database (discount_tier_for + checkout_create_order), which is authoritative:
 * the TOTAL tickets in the order pick the highest enabled tier, that percent comes off the whole subtotal,
 * rounded to whole cents in the customer's favour (the discount is rounded up).
 */
export type DiscountTier = { minQty: number; percent: number; enabled: boolean };

export const DEFAULT_TIERS: DiscountTier[] = [
  { minQty: 3, percent: 5, enabled: true },
  { minQty: 5, percent: 10, enabled: true },
  { minQty: 10, percent: 15, enabled: true },
];

/** Parse the competitions.discount_tiers jsonb ({min_qty, percent, enabled}[]). */
export function parseTiers(raw: unknown): DiscountTier[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((t) => ({ minQty: Number(t?.min_qty), percent: Number(t?.percent), enabled: t?.enabled !== false }))
    .filter((t) => Number.isInteger(t.minQty) && t.minQty > 0 && t.percent > 0)
    .sort((a, b) => a.minQty - b.minQty);
}

export function toDbTiers(tiers: DiscountTier[]) {
  return tiers.map((t) => ({ min_qty: t.minQty, percent: t.percent, enabled: t.enabled }));
}

export function activeTiers(tiers: DiscountTier[]): DiscountTier[] {
  return tiers.filter((t) => t.enabled).sort((a, b) => a.minQty - b.minQty);
}

export function tierFor(tiers: DiscountTier[], qty: number): DiscountTier | null {
  let best: DiscountTier | null = null;
  for (const t of activeTiers(tiers)) if (t.minQty <= qty && (!best || t.minQty > best.minQty || (t.minQty === best.minQty && t.percent > best.percent))) best = t;
  return best;
}

export function discountCents(subtotalCents: number, percent: number): number {
  if (percent <= 0) return 0;
  // ceil(subtotal * pct / 100) with a guard against float noise (e.g. 5% of 1000 = 50.000000001)
  return Math.min(subtotalCents, Math.ceil(Math.round(subtotalCents * percent * 1e6) / 1e8));
}

export type Priced = { qty: number; subtotalCents: number; discountCents: number; totalCents: number; tier: DiscountTier | null; next: { need: number; tier: DiscountTier } | null };

export function priceOrder(tiers: DiscountTier[], qty: number, subtotalCents: number): Priced {
  const tier = tierFor(tiers, qty);
  const d = tier ? discountCents(subtotalCents, tier.percent) : 0;
  const nt = activeTiers(tiers).find((t) => t.minQty > qty && t.percent > (tier?.percent ?? 0));
  return { qty, subtotalCents, discountCents: d, totalCents: subtotalCents - d, tier, next: nt ? { need: nt.minQty - qty, tier: nt } : null };
}

export function pct(p: number): string {
  return `${Number.isInteger(p) ? p : p.toFixed(1)}%`;
}
