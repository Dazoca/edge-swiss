"use client";

import { useState } from "react";
import { DEFAULT_TIERS, type DiscountTier } from "@/lib/discount";

export type TierPeriod = { id: string; number: string; title: string; status: string; tiers: DiscountTier[] };

const input = "border border-rule bg-paper px-2 py-1 font-mono text-[12px] w-20";

/** Bulk discount tiers per competition period. Applied server-side on the total tickets in each order. */
export function DiscountTiersPanel({ periods }: { periods: TierPeriod[] }) {
  return (
    <section className="mt-14 border-t-2 border-ink pt-6" data-admin-discounts>
      <h2 className="font-mono text-[11px] uppercase tracking-[0.08em]">Bulk ticket discounts</h2>
      <p className="mt-2 max-w-2xl text-[13px] text-ink-muted">
        Counted on the total tickets in one order (all prizes). The highest enabled tier applies to the whole subtotal; the discount is rounded up to whole cents.
      </p>
      <div className="mt-6 grid gap-6 md:grid-cols-2">
        {periods.map((p) => <PeriodTiers key={p.id} period={p} />)}
      </div>
    </section>
  );
}

function PeriodTiers({ period }: { period: TierPeriod }) {
  const [tiers, setTiers] = useState<DiscountTier[]>(period.tiers);
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const set = (i: number, patch: Partial<DiscountTier>) => setTiers((t) => t.map((x, j) => (j === i ? { ...x, ...patch } : x)));

  async function save() {
    setBusy(true);
    setMsg(null);
    const res = await fetch("/api/admin/competitions/discounts", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: period.id, tiers }),
    });
    const j = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) return setMsg(j.error ?? "Save failed");
    setTiers(j.tiers);
    setMsg("Saved");
  }

  return (
    <div className="border border-rule p-4">
      <p className="font-mono text-[12px] uppercase tracking-[0.06em]">
        {period.number} · {period.title || "Untitled"} <span className="text-ink-muted">({period.status})</span>
      </p>
      <table className="mt-3 w-full font-mono text-[12px]">
        <thead><tr className="text-left text-ink-muted"><th className="py-1 font-normal">Min tickets</th><th className="font-normal">% off</th><th className="font-normal">On</th><th /></tr></thead>
        <tbody>
          {tiers.map((t, i) => (
            <tr key={i}>
              <td className="py-1"><input aria-label="Min tickets" type="number" min={2} className={input} value={t.minQty} onChange={(e) => set(i, { minQty: Number(e.target.value) })} /></td>
              <td><input aria-label="Percent off" type="number" min={0.5} max={50} step={0.5} className={input} value={t.percent} onChange={(e) => set(i, { percent: Number(e.target.value) })} /></td>
              <td><input aria-label="Enabled" type="checkbox" checked={t.enabled} onChange={(e) => set(i, { enabled: e.target.checked })} /></td>
              <td className="text-right"><button type="button" className="text-ink-muted hover:text-signal" onClick={() => setTiers((x) => x.filter((_, j) => j !== i))}>Remove</button></td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="mt-3 flex flex-wrap items-center gap-3 font-mono text-[11px] uppercase tracking-[0.06em]">
        <button type="button" className="border border-rule px-2 py-1 hover:border-ink" onClick={() => setTiers((x) => [...x, { minQty: (x.at(-1)?.minQty ?? 1) + 5, percent: 5, enabled: true }])}>+ Tier</button>
        <button type="button" className="border border-rule px-2 py-1 hover:border-ink" onClick={() => setTiers(DEFAULT_TIERS)}>Defaults</button>
        <button type="button" disabled={busy} className="border border-ink bg-ink px-3 py-1 text-paper disabled:opacity-50" onClick={save}>{busy ? "Saving…" : "Save tiers"}</button>
        {msg ? <span className={msg === "Saved" ? "text-ok" : "text-signal"}>{msg}</span> : null}
      </div>
    </div>
  );
}
