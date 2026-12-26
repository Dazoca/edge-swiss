"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { ImageUploader, post } from "@/components/admin/ImageUploader";
import { FULFILMENT, PRIZE_CHOICE, VERIFICATION, publishBlockers, type WinnerForm, type WinnerView } from "@/lib/admin/winners-types";

const label = "font-mono text-[10px] uppercase tracking-[0.06em] text-ink-muted";
const input = "border border-rule bg-paper px-3 py-2 text-[14px] focus:border-ink outline-none";
const btn = "border border-ink px-4 py-2 font-mono text-[11px] uppercase tracking-[0.08em] hover:bg-ink hover:text-paper disabled:opacity-40 disabled:pointer-events-none";
const btnSolid = "bg-ink text-paper px-4 py-2 font-mono text-[11px] uppercase tracking-[0.08em] disabled:opacity-40 disabled:pointer-events-none";

const FULFIL_LABEL: Record<string, string> = { pending: "Pending", in_progress: "In progress", delivered: "Prize delivered", cash_paid: "Cash alternative paid" };

// TODO(auth): admin auth deferred by owner. Publish/unpublish must be owner-only once auth exists.
export function WinnerPanel({ view }: { view: WinnerView }) {
  const router = useRouter();
  const [f, setF] = useState<WinnerForm>(view.form);
  const [saved, setSaved] = useState(JSON.stringify(view.form));
  const [uploading, setUploading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const savedPhotos = useMemo(() => new Set(view.form.photos), [view.form.photos]);
  const dirty = JSON.stringify(f) !== saved || !view.saved;
  const published = view.competitionStatus === "published";
  const blockers = publishBlockers(f);
  const set = <K extends keyof WinnerForm>(k: K, val: WinnerForm[K]) => setF((p) => ({ ...p, [k]: val }));

  async function act(fn: () => Promise<unknown>, ok: string) {
    setBusy(true); setMsg(null);
    try { await fn(); setMsg({ ok: true, text: ok }); router.refresh(); }
    catch (e) { setMsg({ ok: false, text: e instanceof Error ? e.message : String(e) }); }
    finally { setBusy(false); }
  }
  const save = () => act(async () => { await post("/api/admin/winners/save", { competitionId: view.competitionId, ...f }); setSaved(JSON.stringify(f)); }, "Winner saved");

  const t = view.ticket;
  return (
    <section className="mt-12 border-t-2 border-ink pt-8" id="winner">
      <div className="flex flex-wrap items-baseline justify-between gap-3 mb-6">
        <h2 className="font-display text-[32px] font-medium tracking-[-0.03em]">Winner</h2>
        <span className={`font-mono text-[11px] uppercase tracking-[0.08em] ${published ? "text-ink" : "text-signal"}`}>
          {published ? `Published ${view.publishedAt ? new Date(view.publishedAt).toLocaleString("en-GB") : ""}` : "Not published"}
        </span>
      </div>

      <dl className="grid grid-cols-2 md:grid-cols-3 gap-x-6 gap-y-4 border border-rule p-5 mb-8">
        <div><dt className={label}>Prize won</dt><dd className="text-[15px] font-semibold">{view.prize?.name ?? "—"}</dd></div>
        <div><dt className={label}>Ticket</dt><dd className="font-mono text-[15px]">{t ? `N°${t.number}` : "—"}</dd></div>
        <div><dt className={label}>Player</dt><dd className="text-[15px]">{view.player?.name ?? "—"}</dd></div>
        <div><dt className={label}>Contact</dt><dd className="text-[13px] break-all">{[view.player?.email, view.player?.phone].filter(Boolean).join(" · ") || "—"}</dd></div>
        <div><dt className={label}>Pick X / Y</dt><dd className="font-mono text-[15px]">{t ? `${t.pickX.toFixed(2)} / ${t.pickY.toFixed(2)}` : "—"}</dd></div>
        <div><dt className={label}>Judged point</dt><dd className="font-mono text-[15px]">{view.judged.x.toFixed(2)} / {view.judged.y.toFixed(2)}</dd></div>
        <div><dt className={label}>Distance</dt><dd className="font-mono text-[15px]">{view.distance === null ? "—" : `${view.distance.toFixed(2)} px`}</dd></div>
        <div><dt className={label}>Account publicity consent</dt><dd className="text-[13px]">{view.player?.publicityConsent ? "Yes (signup)" : "No / not recorded"}</dd></div>
        <div><dt className={label}>Pick locked</dt><dd className="text-[13px]">{t?.lockedAt ? new Date(t.lockedAt).toLocaleString("en-GB") : "—"}</dd></div>
      </dl>

      <div className="grid md:grid-cols-2 gap-8 mb-8">
        <div className="flex flex-col gap-4">
          <h3 className={label}>Verification & handover</h3>
          <label className="flex flex-col gap-1"><span className={label}>Verification (ID, age, eligibility)</span>
            <select className={input} value={f.verificationStatus} onChange={(e) => set("verificationStatus", e.target.value as WinnerForm["verificationStatus"])}>
              {VERIFICATION.map((v) => <option key={v} value={v}>{v}</option>)}
            </select></label>
          <label className="flex flex-col gap-1"><span className={label}>Prize or cash alternative</span>
            <select className={input} value={f.prizeChoice ?? ""} onChange={(e) => set("prizeChoice", (e.target.value || null) as WinnerForm["prizeChoice"])}>
              <option value="">Not chosen yet</option>
              {PRIZE_CHOICE.map((v) => <option key={v} value={v}>{v === "cash" ? "Cash alternative" : "Prize"}</option>)}
            </select></label>
          <label className="flex flex-col gap-1"><span className={label}>Fulfilment</span>
            <select className={input} value={f.fulfilmentStatus} onChange={(e) => set("fulfilmentStatus", e.target.value as WinnerForm["fulfilmentStatus"])}>
              {FULFILMENT.map((v) => <option key={v} value={v}>{FULFIL_LABEL[v]}</option>)}
            </select></label>
          <label className="flex flex-col gap-1"><span className={label}>Internal notes (never public)</span>
            <textarea className={input} rows={3} value={f.notes} onChange={(e) => set("notes", e.target.value)} /></label>
        </div>
        <div className="flex flex-col gap-4">
          <h3 className={label}>Public copy</h3>
          <label className="flex flex-col gap-1"><span className={label}>Display name (e.g. first name + initial)</span>
            <input className={input} value={f.displayName} maxLength={60} onChange={(e) => set("displayName", e.target.value)} /></label>
          <label className="flex flex-col gap-1"><span className={label}>Town / location</span>
            <input className={input} value={f.town} maxLength={80} onChange={(e) => set("town", e.target.value)} /></label>
          <label className="flex flex-col gap-1"><span className={label}>Headline</span>
            <input className={input} value={f.headline} maxLength={160} onChange={(e) => set("headline", e.target.value)} /></label>
          <label className="flex flex-col gap-1"><span className={label}>Quote / story</span>
            <textarea className={input} rows={5} value={f.story} maxLength={3000} onChange={(e) => set("story", e.target.value)} /></label>
          <label className="flex items-start gap-2 text-[14px]">
            <input type="checkbox" className="mt-1" checked={f.consent} onChange={(e) => set("consent", e.target.checked)} />
            <span>Winner has given written consent to publish their name, town, photos and quote.</span></label>
        </div>
      </div>

      <h3 className={`${label} mb-3`}>Winner photos (first is the cover)</h3>
      <ImageUploader
        images={f.photos}
        setImages={(fn) => setF((p) => ({ ...p, photos: fn(p.photos) }))}
        saved={savedPhotos}
        endpoints={{ uploadUrl: "/api/admin/winners/upload-url", verify: "/api/admin/winners/upload-image", remove: "/api/admin/winners/delete-image" }}
        uploadBody={{ competitionId: view.competitionId }}
        onBusy={setUploading}
      />

      <h3 className={`${label} mb-3 mt-8`}>Handover video (optional)</h3>
      <div className="grid gap-3 md:grid-cols-2">
        <label className="flex flex-col gap-1 text-[13px]">
          <span className="text-ink-muted">Video URL (MP4 in winner-images)</span>
          <input
            type="url"
            className="border border-rule bg-paper px-3 py-2 text-[14px]"
            value={f.videoUrl ?? ""}
            onChange={(e) => set("videoUrl", e.target.value)}
            placeholder="https://…/winner-images/…mp4"
          />
        </label>
        <label className="flex flex-col gap-1 text-[13px]">
          <span className="text-ink-muted">Poster image URL (optional)</span>
          <input
            type="url"
            className="border border-rule bg-paper px-3 py-2 text-[14px]"
            value={f.videoPoster ?? ""}
            onChange={(e) => set("videoPoster", e.target.value)}
          />
        </label>
        <label className="flex flex-col gap-1 text-[13px] md:col-span-2">
          <span className="text-ink-muted">Video caption (optional)</span>
          <input
            type="text"
            className="border border-rule bg-paper px-3 py-2 text-[14px]"
            value={f.videoCaption ?? ""}
            onChange={(e) => set("videoCaption", e.target.value)}
            placeholder="Handing over the Polo GTI at the dealership"
          />
        </label>
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-4 border-t border-rule pt-6">
        <button type="button" className={btnSolid} disabled={busy || uploading || !dirty} onClick={save}>{uploading ? "Uploading…" : "Save winner"}</button>
        {published ? (
          <button type="button" className={btn} disabled={busy} onClick={() => confirm("Unpublish? The result leaves the public site.") && act(() => post("/api/admin/winners/unpublish", { competitionId: view.competitionId }), "Unpublished")}>Unpublish</button>
        ) : (
          <button type="button" className={btn} disabled={busy || uploading || dirty || blockers.length > 0}
            title={dirty ? "Save first" : blockers.join(", ")}
            onClick={() => confirm("Publish this result to the public site?") && act(() => post("/api/admin/winners/publish", { competitionId: view.competitionId }), "Published")}>Publish result</button>
        )}
        {!published && (dirty || blockers.length) ? (
          <span className="font-mono text-[11px] text-ink-muted">{dirty ? "Save changes before publishing." : `Needs: ${blockers.join(", ")}`}</span>
        ) : null}
        {msg ? <span className={`font-mono text-[11px] ${msg.ok ? "text-ink" : "text-signal"}`}>{msg.text}</span> : null}
        {published ? <a className="font-mono text-[11px] underline" href={`/winners/${view.slug}`} target="_blank">View public page ↗</a> : null}
      </div>
    </section>
  );
}
