"use client";

import { useState, useRef } from "react";
import type { Prize } from "@/lib/data/types";

export function PrizeEditForm({ prize }: { prize: Prize }) {
  const [images, setImages] = useState<string[]>(
    prize.images?.length ? prize.images : prize.image && prize.image.length > 10 ? [prize.image] : []
  );
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    if (!files.length) return;
    setUploading(true);
    setUploadError(null);
    const uploaded: string[] = [];
    for (const file of files) {
      const form = new FormData();
      form.append("file", file);
      form.append("prizeSlug", prize.slug);
      const res = await fetch("/api/admin/prizes/upload-image", { method: "POST", body: form });
      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: "Upload failed" }));
        setUploadError(err.error ?? "Upload failed");
        setUploading(false);
        return;
      }
      const { url } = await res.json();
      uploaded.push(url);
    }
    setImages((prev) => [...prev, ...uploaded]);
    setUploading(false);
    if (fileRef.current) fileRef.current.value = "";
  }

  function removeImage(url: string) {
    setImages((prev) => prev.filter((u) => u !== url));
  }

  function moveUp(i: number) {
    if (i === 0) return;
    setImages((prev) => { const n = [...prev]; [n[i - 1], n[i]] = [n[i], n[i - 1]]; return n; });
  }

  async function handleSave() {
    setSaved(false);
    const res = await fetch("/api/admin/prizes/update", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug: prize.slug, images }),
    });
    if (res.ok) setSaved(true);
  }

  return (
    <div className="flex flex-col gap-10">
      <section>
        <h2 className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted mb-4 border-b border-rule pb-2">Prize details</h2>
        <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-[14px]">
          {[
            ["Category", prize.category],
            ["Type", prize.bodyType],
            ["RRP", `R${(prize.rrpCents / 100).toLocaleString("en-ZA")}`],
            ["Cash alt.", `R${(prize.cashAlternativeCents / 100).toLocaleString("en-ZA")} (${prize.cashAlternativePct}%)`],
          ].map(([k, v]) => (
            <div key={k} className="flex flex-col gap-0.5">
              <dt className="font-mono text-[10px] uppercase tracking-[0.06em] text-ink-muted">{k}</dt>
              <dd className="font-medium">{v}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 text-[14px] text-ink-muted leading-relaxed max-w-[52ch]">{prize.description}</p>
      </section>

      <section>
        <h2 className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted mb-4 border-b border-rule pb-2">
          Photos <span className="ml-2 text-ink-faint">— first photo is the hero image</span>
        </h2>

        {images.length === 0 ? (
          <div className="border border-dashed border-rule p-8 text-center text-ink-muted text-[13px]">No photos yet. Upload below.</div>
        ) : (
          <div className="grid grid-cols-3 gap-3 mb-4">
            {images.map((url, i) => (
              <div key={url} className="relative group">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={url} alt={`Prize photo ${i + 1}`} className="w-full aspect-[4/3] object-cover border border-rule" />
                {i === 0 && (
                  <div className="absolute top-1 left-1 bg-ink text-paper font-mono text-[9px] uppercase tracking-[0.06em] px-1.5 py-0.5">Hero</div>
                )}
                <div className="absolute top-1 right-1 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  {i > 0 && (
                    <button onClick={() => moveUp(i)} className="bg-ink text-paper font-mono text-[9px] px-1.5 py-0.5 hover:bg-signal" title="Set as hero">↑</button>
                  )}
                  <button onClick={() => removeImage(url)} className="bg-ink text-paper font-mono text-[9px] px-1.5 py-0.5 hover:bg-signal" title="Remove">✕</button>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="flex items-center gap-3 mt-2">
          <label className="cursor-pointer border-2 border-ink px-4 py-2 font-mono text-[11px] uppercase tracking-[0.08em] hover:bg-ink hover:text-paper transition-colors">
            {uploading ? "Uploading…" : "Upload photos"}
            <input ref={fileRef} type="file" accept="image/*" multiple className="sr-only" onChange={handleUpload} disabled={uploading} />
          </label>
          <span className="font-mono text-[10px] text-ink-muted">JPG / PNG · multiple OK</span>
        </div>
        {uploadError && <p className="mt-2 font-mono text-[11px] text-signal">{uploadError}</p>}
      </section>

      <div className="flex items-center gap-4 border-t border-rule pt-6">
        <button
          onClick={handleSave}
          className="border-2 border-ink px-6 py-2.5 font-mono text-[11px] uppercase tracking-[0.08em] hover:bg-ink hover:text-paper transition-colors"
        >
          Save changes
        </button>
        {saved && <span className="font-mono text-[11px] text-ink-muted">✓ Saved</span>}
      </div>
    </div>
  );
}
