"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { AdminPrizeForm } from "@/lib/admin/prize-row";

export type PrizeListItem = AdminPrizeForm & { competitions: number[] };

export function PrizesList({ prizes }: { prizes: PrizeListItem[] }) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  async function remove(p: PrizeListItem) {
    const name = `${p.brand} ${p.model}`;
    const linked = p.competitions.length ? `\n\nLinked to competition ${p.competitions.map((n) => "#" + n).join(", ")}. ` : "\n\n";
    if (!window.confirm(`Remove "${name}"?${linked}If any linked competition has tickets or results the prize is archived (hidden from the site, history kept). Otherwise it is deleted for good, with its photos.`)) return;
    setBusy(p.id!); setMsg(null);
    const res = await fetch("/api/admin/prizes/delete", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: p.id }) });
    const json = await res.json().catch(() => ({}));
    setBusy(null);
    if (!res.ok) { setMsg(json.error ?? "Remove failed"); return; }
    setMsg(json.mode === "archived" ? `"${name}" has tickets or results, so it was archived and hidden from the site.` : `"${name}" deleted.`);
    router.refresh();
  }

  if (!prizes.length) return <p className="py-6 font-mono text-[12px] text-ink-muted">No prizes yet.</p>;
  return (
    <>
      {msg ? <p className="mb-4 font-mono text-[11px] text-ink">{msg}</p> : null}
      <div className="divide-y divide-rule border-t-2 border-ink">
        {prizes.map((p) => {
          const cover = p.images[0];
          return (
            <div key={p.id} className={`flex items-center gap-5 py-4 ${p.archivedAt ? "opacity-50" : ""}`}>
              <div className="w-20 h-14 shrink-0 overflow-hidden border border-rule bg-rule/20">
                {cover ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={cover} alt="" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center"><span className="font-mono text-[9px] text-ink-faint">No image</span></div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-medium leading-none truncate">{p.brand} {p.model}</div>
                <div className="mt-1 font-mono text-[10px] uppercase tracking-[0.06em] text-ink-muted">
                  {p.category}{p.bodyType ? ` · ${p.bodyType}` : ""} · R{(p.rrpCents / 100).toLocaleString("en-ZA")}
                  {p.competitions.length ? ` · Comp ${p.competitions.map((n) => "#" + n).join(", ")}` : ""}
                  {p.archivedAt ? " · Archived" : ""}
                </div>
              </div>
              <div className="shrink-0 font-mono text-[10px] text-ink-muted">
                {p.images.length === 0 ? <span className="text-signal">No photos</span> : `${p.images.length} photo${p.images.length !== 1 ? "s" : ""}`}
              </div>
              <div className="flex gap-2 shrink-0">
                <Link href={`/admin/prizes/${p.slug}`} className="border border-ink px-3 py-1 font-mono text-[10px] uppercase tracking-[0.08em] hover:bg-ink hover:text-paper transition-colors">Edit</Link>
                {p.archivedAt ? null : (
                  <button type="button" disabled={busy === p.id} onClick={() => remove(p)} className="border border-signal px-3 py-1 font-mono text-[10px] uppercase tracking-[0.08em] text-signal hover:bg-signal hover:text-paper transition-colors disabled:opacity-50">
                    {busy === p.id ? "…" : "Remove"}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
