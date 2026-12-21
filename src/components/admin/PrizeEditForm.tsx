"use client";

import { useRouter } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import type { AdminPrizeForm } from "@/lib/admin/prize-row";

const CATEGORIES = ["car", "gold", "tech", "travel", "watch", "art", "cash", "luxury"];
const TONES = ["cobalt", "lilac", "ink", "lime", "signal"];
const MAX = 10 * 1024 * 1024;
const EMPTY: AdminPrizeForm = {
  slug: "", brand: "", model: "", bodyType: "", category: "car", rrpCents: 0, cashAlternativeCents: 0,
  cashAlternativePct: 80, description: "", fieldWord: "", fieldTone: "", images: [], archivedAt: null,
};

type Pending = { key: string; name: string; progress: number; error?: string };

const label = "font-mono text-[10px] uppercase tracking-[0.06em] text-ink-muted";
const input = "border border-rule bg-paper px-3 py-2 text-[14px] focus:border-ink outline-none";

async function post(url: string, body: unknown) {
  const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error ?? `Request failed (${res.status})`);
  return json;
}

/** Upload straight to storage via a signed URL, with progress. */
function put(signedUrl: string, file: File, onProgress: (p: number) => void) {
  return new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", signedUrl);
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(Math.round((e.loaded / e.total) * 100));
    xhr.onload = () => (xhr.status < 300 ? resolve() : reject(new Error(`Upload failed (${xhr.status})`)));
    xhr.onerror = () => reject(new Error("Upload failed (network)"));
    const form = new FormData();
    form.append("cacheControl", "31536000");
    form.append("", file);
    xhr.send(form);
  });
}

export function PrizeEditForm({ prize }: { prize?: AdminPrizeForm }) {
  const router = useRouter();
  const start = prize ?? EMPTY;
  const [v, setV] = useState<AdminPrizeForm>(start);
  const [rrp, setRrp] = useState(start.rrpCents ? String(start.rrpCents / 100) : "");
  const [cash, setCash] = useState(start.cashAlternativeCents ? String(start.cashAlternativeCents / 100) : "");
  const [pending, setPending] = useState<Pending[]>([]);
  const [drag, setDrag] = useState(false);
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const saved = useMemo(() => new Set(start.images), [start.images]);
  const folder = useMemo(() => start.id ?? `draft-${crypto.randomUUID()}`, [start.id]);
  const set = <K extends keyof AdminPrizeForm>(k: K, val: AdminPrizeForm[K]) => setV((p) => ({ ...p, [k]: val }));

  async function addFiles(list: FileList | File[]) {
    for (const file of Array.from(list)) {
      const key = crypto.randomUUID();
      const bad = !["image/png", "image/jpeg"].includes(file.type) ? "Only PNG or JPEG" : file.size > MAX ? "Over 10 MB" : null;
      setPending((p) => [...p, { key, name: file.name, progress: 0, error: bad ?? undefined }]);
      if (bad) continue;
      const upd = (patch: Partial<Pending>) => setPending((p) => p.map((x) => (x.key === key ? { ...x, ...patch } : x)));
      (async () => {
        try {
          const { path, signedUrl } = await post("/api/admin/prizes/upload-url", { folder, type: file.type, size: file.size });
          await put(signedUrl, file, (progress) => upd({ progress }));
          const { url } = await post("/api/admin/prizes/upload-image", { path });
          setV((p) => ({ ...p, images: [...p.images, url] }));
          setPending((p) => p.filter((x) => x.key !== key));
        } catch (e) {
          upd({ error: e instanceof Error ? e.message : String(e) });
        }
      })();
    }
  }

  function removeImage(url: string) {
    setV((p) => ({ ...p, images: p.images.filter((u) => u !== url) }));
    // Unsaved uploads are deleted now; saved photos are deleted from storage when the prize is saved.
    if (!saved.has(url)) post("/api/admin/prizes/delete-image", { url }).catch(() => {});
  }

  function move(from: number, to: number) {
    setV((p) => {
      if (to < 0 || to >= p.images.length) return p;
      const images = [...p.images];
      const [x] = images.splice(from, 1);
      images.splice(to, 0, x);
      return { ...p, images };
    });
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (pending.some((p) => !p.error)) { setMsg({ ok: false, text: "Wait for uploads to finish" }); return; }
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
        <div
          onDragOver={(e) => { if (e.dataTransfer.types.includes("Files")) { e.preventDefault(); setDrag(true); } }}
          onDragLeave={() => setDrag(false)}
          onDrop={(e) => { if (e.dataTransfer.files.length) { e.preventDefault(); setDrag(false); addFiles(e.dataTransfer.files); } }}
          onClick={() => fileRef.current?.click()}
          className={`cursor-pointer border-2 border-dashed p-8 text-center font-mono text-[11px] uppercase tracking-[0.08em] transition-colors ${drag ? "border-ink bg-ink/5" : "border-rule text-ink-muted hover:border-ink"}`}
        >
          Drop photos here or click to choose
          <input ref={fileRef} type="file" accept="image/png,image/jpeg" multiple hidden onChange={(e) => { if (e.target.files) addFiles(e.target.files); e.target.value = ""; }} />
        </div>

        {pending.length ? (
          <ul className="mt-3 flex flex-col gap-2">
            {pending.map((p) => (
              <li key={p.key} className="font-mono text-[11px]">
                <div className="flex justify-between gap-3"><span className="truncate">{p.name}</span>
                  {p.error ? <button type="button" className="text-signal" onClick={() => setPending((x) => x.filter((y) => y.key !== p.key))}>{p.error} ✕</button> : <span>{p.progress}%</span>}
                </div>
                {p.error ? null : <div className="mt-1 h-1 bg-rule"><div className="h-1 bg-ink transition-all" style={{ width: `${p.progress}%` }} /></div>}
              </li>
            ))}
          </ul>
        ) : null}

        {v.images.length ? (
          <ul className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-3">
            {v.images.map((url, i) => (
              <li
                key={url}
                draggable
                onDragStart={() => setDragIdx(i)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => { e.preventDefault(); e.stopPropagation(); if (dragIdx !== null) move(dragIdx, i); setDragIdx(null); }}
                className={`border ${i === 0 ? "border-ink border-2" : "border-rule"} bg-paper`}
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-rule/20">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={url} alt="" className="h-full w-full object-cover" draggable={false} />
                  {i === 0 ? <span className="absolute left-2 top-2 bg-ink px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.08em] text-paper">Cover</span> : null}
                </div>
                <div className="flex items-center justify-between gap-1 p-2 font-mono text-[10px] uppercase">
                  <span className="flex gap-1">
                    <button type="button" aria-label="Move left" disabled={i === 0} onClick={() => move(i, i - 1)} className="border border-rule px-2 disabled:opacity-30">←</button>
                    <button type="button" aria-label="Move right" disabled={i === v.images.length - 1} onClick={() => move(i, i + 1)} className="border border-rule px-2 disabled:opacity-30">→</button>
                    {i > 0 ? <button type="button" onClick={() => move(i, 0)} className="border border-rule px-2">Cover</button> : null}
                  </span>
                  <button type="button" onClick={() => removeImage(url)} className="text-signal">Remove</button>
                </div>
              </li>
            ))}
          </ul>
        ) : null}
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
