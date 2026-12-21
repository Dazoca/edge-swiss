"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { ImageUploader, post } from "@/components/admin/ImageUploader";
import type { AdminPrizeForm } from "@/lib/admin/prize-row";

const CATEGORIES = ["car", "gold", "tech", "travel", "watch", "art", "cash", "luxury"];
const TONES = ["cobalt", "lilac", "ink", "lime", "signal"];
const EMPTY: AdminPrizeForm = {
  slug: "", brand: "", model: "", bodyType: "", category: "car", rrpCents: 0, cashAlternativeCents: 0,
  cashAlternativePct: 80, description: "", fieldWord: "", fieldTone: "", images: [], archivedAt: null,
};

const label = "font-mono text-[10px] uppercase tracking-[0.06em] text-ink-muted";
const input = "border border-rule bg-paper px-3 py-2 text-[14px] focus:border-ink outline-none";

export function PrizeEditForm({ prize }: { prize?: AdminPrizeForm }) {
  const router = useRouter();
  const start = prize ?? EMPTY;
  const [v, setV] = useState<AdminPrizeForm>(start);
  const [rrp, setRrp] = useState(start.rrpCents ? String(start.rrpCents / 100) : "");
  const [cash, setCash] = useState(start.cashAlternativeCents ? String(start.cashAlternativeCents / 100) : "");
  const [busy, setBusy] = useState(false);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const saved = useMemo(() => new Set(start.images), [start.images]);
  const folder = useMemo(() => start.id ?? `draft-${crypto.randomUUID()}`, [start.id]);
  const set = <K extends keyof AdminPrizeForm>(k: K, val: AdminPrizeForm[K]) => setV((p) => ({ ...p, [k]: val }));

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (busy) { setMsg({ ok: false, text: "Wait for uploads to finish" }); return; }
    setSaving(true); setMsg(null);
    try {
      const body = {
        id: v.id, slug: v.slug, brand: v.brand, model: v.model, bodyType: v.bodyType, category: v.category,
        rrpCents: Math.round(Number(rrp) * 100),
        cashAlternativeCents: cash.trim() === "" ? undefined : Math.round(Number(cash) * 100),
        cashAlternativePct: v.cashAlternativePct, description: v.description, fieldWord: v.fieldWord,
        fieldTone: v.fieldTone, images: v.images,
      };
      const json = await post(v.id ? "/api/admin/prizes/update" : "/api/admin/prizes/create", body);
      if (!v.id || json.slug !== start.slug) { router.push(`/admin/prizes/${json.slug}`); router.refresh(); return; }
      setMsg({ ok: true, text: "Saved" });
      router.refresh();
    } catch (err) {
      setMsg({ ok: false, text: err instanceof Error ? err.message : String(err) });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={save} className="flex flex-col gap-8">
      {v.archivedAt ? <p className="border border-signal p-3 font-mono text-[11px] text-signal">Archived — hidden from the site. Saving restores it.</p> : null}

      <section>
        <p className="mb-4 font-mono text-[11px] uppercase tracking-[0.08em]">Details</p>
        <div className="grid gap-4 md:grid-cols-2">
          <label className="flex flex-col gap-1"><span className={label}>Brand *</span><input className={input} value={v.brand} onChange={(e) => set("brand", e.target.value)} required /></label>
          <label className="flex flex-col gap-1"><span className={label}>Model *</span><input className={input} value={v.model} onChange={(e) => set("model", e.target.value)} required /></label>
          <label className="flex flex-col gap-1"><span className={label}>Slug (URL)</span><input className={input} value={v.slug} placeholder="auto from brand + model" onChange={(e) => set("slug", e.target.value)} /></label>
          <label className="flex flex-col gap-1"><span className={label}>Category</span>
            <select className={input} value={v.category} onChange={(e) => set("category", e.target.value)}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
          </label>
          <label className="flex flex-col gap-1"><span className={label}>Type / body (e.g. SUV, 100 g bar)</span><input className={input} value={v.bodyType} onChange={(e) => set("bodyType", e.target.value)} /></label>
          <label className="flex flex-col gap-1"><span className={label}>Value (RRP, rand) *</span><input className={input} type="number" min="1" step="0.01" value={rrp} onChange={(e) => setRrp(e.target.value)} required /></label>
          <label className="flex flex-col gap-1"><span className={label}>Cash alternative %</span><input className={input} type="number" min="0" max="100" value={v.cashAlternativePct} onChange={(e) => set("cashAlternativePct", Number(e.target.value))} /></label>
          <label className="flex flex-col gap-1"><span className={label}>Cash alternative (rand)</span><input className={input} type="number" min="0" step="0.01" value={cash} placeholder={rrp ? String(Math.round(Number(rrp) * v.cashAlternativePct) / 100) : "auto from %"} onChange={(e) => setCash(e.target.value)} /></label>
        </div>
      </section>

      <section>
        <p className="mb-4 font-mono text-[11px] uppercase tracking-[0.08em]">Copy</p>
        <div className="grid gap-4 md:grid-cols-2">
          <label className="flex flex-col gap-1 md:col-span-2"><span className={label}>Description (prize page lead paragraph)</span>
            <textarea className={`${input} min-h-[120px]`} value={v.description} onChange={(e) => set("description", e.target.value)} /></label>
          <label className="flex flex-col gap-1"><span className={label}>Poster word (big word on the colour field)</span><input className={input} value={v.fieldWord} placeholder="default from brand file" maxLength={14} onChange={(e) => set("fieldWord", e.target.value.toUpperCase())} /></label>
          <label className="flex flex-col gap-1"><span className={label}>Field colour</span>
            <select className={input} value={v.fieldTone} onChange={(e) => set("fieldTone", e.target.value)}><option value="">default</option>{TONES.map((t) => <option key={t}>{t}</option>)}</select>
          </label>
        </div>
      </section>

      <section>
        <p className="mb-1 font-mono text-[11px] uppercase tracking-[0.08em]">Photos</p>
        <p className="mb-4 font-mono text-[11px] text-ink-muted">PNG or JPEG, up to 10 MB each. The first photo is the cover — drag to reorder.</p>
        <ImageUploader
          images={v.images}
          setImages={(fn) => setV((p) => ({ ...p, images: fn(p.images) }))}
          saved={saved}
          endpoints={{ uploadUrl: "/api/admin/prizes/upload-url", verify: "/api/admin/prizes/upload-image", remove: "/api/admin/prizes/delete-image" }}
          uploadBody={{ folder }}
          onBusy={setBusy}
        />
      </section>

      <div className="flex items-center gap-4 border-t-2 border-ink pt-5">
        <button type="submit" disabled={saving} className="border-2 border-ink px-5 py-2 font-mono text-[11px] uppercase tracking-[0.08em] hover:bg-ink hover:text-paper transition-colors disabled:opacity-50">
          {saving ? "Saving…" : v.id ? "Save changes" : "Create prize"}
        </button>
        {msg ? <span className={`font-mono text-[11px] ${msg.ok ? "text-ink" : "text-signal"}`}>{msg.text}</span> : null}
      </div>
    </form>
  );
}
