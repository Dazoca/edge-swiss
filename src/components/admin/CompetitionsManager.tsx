"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export type AdminPrize = { id: string; slug: string; brand: string; model: string };
export type AdminCompetition = {
  id: string; number: string; slug: string; title: string; status: string;
  opensAt: string; closesAt: string; archivedAt: string | null;
  ticketPriceCents: number; maxPaidTicketsPerPerson: number; maxFreeTicketsPerPerson: number;
  prizeIds: string[]; tickets: number;
};

const STATUSES = ["draft", "scheduled", "live", "closed", "judging", "verifying", "published", "cancelled"];
const STATUS_COLORS: Record<string, string> = {
  live: "bg-lime text-[#0a0a0a]",
  scheduled: "bg-ink/10 text-ink",
  draft: "border border-dashed border-rule text-ink-muted",
  closed: "bg-rule text-ink-muted",
  judging: "bg-ink text-paper",
  published: "bg-ink text-paper",
  archived: "border border-rule text-ink-muted line-through",
};
const label = "font-mono text-[10px] uppercase tracking-[0.06em] text-ink-muted";
const input = "border border-rule px-3 py-1.5 font-mono text-[13px] bg-paper text-ink focus:outline-none focus:border-ink";
const btn = "font-mono text-[10px] uppercase tracking-[0.06em] border border-rule px-3 py-1.5 text-ink-muted hover:border-ink hover:text-ink transition-colors";

/** ISO -> "YYYY-MM-DDTHH:mm" wall clock in Africa/Johannesburg (SAST, UTC+2, no DST). */
function toSast(iso: string): string {
  if (!iso) return "";
  return new Date(new Date(iso).getTime() + 2 * 3600_000).toISOString().slice(0, 16);
}
/** SAST wall clock -> ISO UTC. */
function fromSast(local: string): string {
  if (!local) return "";
  return new Date(local + ":00+02:00").toISOString();
}
function fmt(iso: string): string {
  if (!iso) return "—";
  return new Intl.DateTimeFormat("en-ZA", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Africa/Johannesburg" }).format(new Date(iso));
}

type Form = {
  id?: string; number: string; title: string; slug: string; opensAt: string; closesAt: string; status: string;
  price: string; maxPaid: string; maxFree: string; prizeIds: string[];
};
const blank = (): Form => ({ number: "", title: "", slug: "", opensAt: "", closesAt: "", status: "draft", price: "", maxPaid: "100", maxFree: "0", prizeIds: [] });
const toForm = (c: AdminCompetition): Form => ({
  id: c.id, number: c.number, title: c.title, slug: c.slug, opensAt: toSast(c.opensAt), closesAt: toSast(c.closesAt),
  status: c.status === "archived" ? "closed" : c.status, price: (c.ticketPriceCents / 100).toFixed(2),
  maxPaid: String(c.maxPaidTicketsPerPerson), maxFree: String(c.maxFreeTicketsPerPerson), prizeIds: c.prizeIds,
});

export function CompetitionsManager({ initial, prizes }: { initial: AdminCompetition[]; prizes: AdminPrize[] }) {
  const router = useRouter();
  const [form, setForm] = useState<Form | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [showArchived, setShowArchived] = useState(false);
  const prizeName = (id: string) => { const p = prizes.find((x) => x.id === id); return p ? `${p.brand} ${p.model}` : "—"; };
  const rows = initial.filter((c) => showArchived || c.status !== "archived");

  async function save() {
    if (!form) return;
    setError(null);
    if (form.opensAt && form.closesAt && form.closesAt <= form.opensAt) return setError("End must be after start");
    setBusy(true);
    const res = await fetch(form.id ? "/api/admin/competitions/update" : "/api/admin/competitions/create", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: form.id, number: form.number || undefined, title: form.title, slug: form.slug,
        opensAt: fromSast(form.opensAt), closesAt: fromSast(form.closesAt), status: form.status,
        ticketPriceCents: Math.round(parseFloat(form.price || "0") * 100),
        maxPaidTicketsPerPerson: Number(form.maxPaid), maxFreeTicketsPerPerson: Number(form.maxFree),
        prizeIds: form.prizeIds,
      }),
    });
    setBusy(false);
    const body = await res.json().catch(() => ({}));
    if (!res.ok) return setError(body.error ?? "Save failed");
    setNotice(form.id ? "Saved" : "Competition created");
    setForm(null);
    router.refresh();
  }

  async function remove(c: AdminCompetition) {
    const msg = c.tickets > 0
      ? `${c.number} has ${c.tickets} ticket(s). It will be ARCHIVED (hidden from players, tickets kept). Continue?`
      : `Permanently delete ${c.number} ${c.title || c.slug}? This cannot be undone.`;
    if (!window.confirm(msg)) return;
    setBusy(true);
    const res = await fetch("/api/admin/competitions/delete", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: c.id }) });
    setBusy(false);
    const body = await res.json().catch(() => ({}));
    if (!res.ok) return setNotice(body.error ?? "Remove failed");
    setNotice(body.mode === "archived" ? `${c.number} archived` : `${c.number} deleted`);
    if (form?.id === c.id) setForm(null);
    router.refresh();
  }

  const set = (k: keyof Form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setForm((f) => f && { ...f, [k]: e.target.value });

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-[40px] font-medium leading-none tracking-[-0.03em]">Competitions</h1>
          <p className="mt-2 text-[13px] text-ink-muted">Draft and archived competitions are hidden from players. Times are SAST.</p>
        </div>
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.06em] text-ink-muted">
            <input type="checkbox" checked={showArchived} onChange={(e) => setShowArchived(e.target.checked)} /> Show archived
          </label>
          <button onClick={() => { setForm(blank()); setError(null); setNotice(null); }}
            className="border-2 border-ink px-5 py-2 font-mono text-[11px] uppercase tracking-[0.08em] hover:bg-ink hover:text-paper transition-colors">
            + New competition
          </button>
        </div>
      </div>

      {notice && <p className="mb-4 font-mono text-[11px] text-ink-muted">✓ {notice}</p>}

      {form && (
        <div className="mb-10 border border-ink p-5">
          <div className="mb-4 font-mono text-[11px] uppercase tracking-[0.08em]">{form.id ? `Edit ${form.number}` : "New competition"}</div>
          <div className="grid gap-4 md:grid-cols-3">
            <label className="flex flex-col gap-1 md:col-span-2"><span className={label}>Title</span>
              <input className={input} value={form.title} onChange={set("title")} placeholder="Polo GTI — December" /></label>
            <label className="flex flex-col gap-1"><span className={label}>Number {form.id ? "" : "(blank = next)"}</span>
              <input className={input} value={form.number} onChange={set("number")} placeholder="N°057" /></label>
            <label className="flex flex-col gap-1 md:col-span-3"><span className={label}>Slug (blank = from title)</span>
              <input className={input} value={form.slug} onChange={set("slug")} placeholder="polo-gti-n057" /></label>
            <label className="flex flex-col gap-1"><span className={label}>Opens (SAST)</span>
              <input type="datetime-local" className={input} value={form.opensAt} onChange={set("opensAt")} /></label>
            <label className="flex flex-col gap-1"><span className={label}>Closes (SAST)</span>
              <input type="datetime-local" className={input} value={form.closesAt} onChange={set("closesAt")} /></label>
            <label className="flex flex-col gap-1"><span className={label}>Status</span>
              <select className={input} value={form.status} onChange={set("status")}>{STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}</select></label>
            <label className="flex flex-col gap-1"><span className={label}>Ticket price (R)</span>
              <input type="number" min="0" step="0.01" className={input} value={form.price} onChange={set("price")} /></label>
            <label className="flex flex-col gap-1"><span className={label}>Max paid tickets / person</span>
              <input type="number" min="1" className={input} value={form.maxPaid} onChange={set("maxPaid")} /></label>
            <label className="flex flex-col gap-1"><span className={label}>Max free tickets / person</span>
              <input type="number" min="0" className={input} value={form.maxFree} onChange={set("maxFree")} /></label>
            <div className="md:col-span-3 flex flex-col gap-1">
              <span className={label}>Prize(s)</span>
              <div className="flex flex-wrap gap-2 border border-rule p-3">
                {prizes.map((p) => {
                  const on = form.prizeIds.includes(p.id);
                  return (
                    <button key={p.id} type="button"
                      onClick={() => setForm((f) => f && { ...f, prizeIds: on ? f.prizeIds.filter((x) => x !== p.id) : [...f.prizeIds, p.id] })}
                      className={`font-mono text-[11px] px-2 py-1 border transition-colors ${on ? "border-ink bg-ink text-paper" : "border-rule text-ink-muted hover:border-ink"}`}>
                      {p.brand} {p.model}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
          {error && <p className="mt-4 font-mono text-[11px] text-signal">{error}</p>}
          <div className="mt-5 flex gap-3">
            <button onClick={save} disabled={busy}
              className="border-2 border-ink px-5 py-1.5 font-mono text-[11px] uppercase tracking-[0.08em] hover:bg-ink hover:text-paper transition-colors disabled:opacity-50">
              {busy ? "Saving…" : form.id ? "Save changes" : "Create"}
            </button>
            <button onClick={() => setForm(null)} className={btn}>Cancel</button>
          </div>
        </div>
      )}

      <div className="hidden lg:grid grid-cols-[70px_2fr_1fr_1fr_90px_70px_150px] gap-4 border-b-2 border-ink pb-2 mb-1">
        {["N°", "Competition", "Opens", "Closes", "Status", "Tickets", ""].map((h) => <div key={h} className={label}>{h}</div>)}
      </div>
      <div className="divide-y divide-rule">
        {rows.length === 0 && <p className="py-6 font-mono text-[12px] text-ink-muted">No competitions yet.</p>}
        {rows.map((c) => (
          <div key={c.id} className="py-4 lg:grid lg:grid-cols-[70px_2fr_1fr_1fr_90px_70px_150px] lg:gap-4 lg:items-center flex flex-wrap gap-x-4 gap-y-1">
            <div className="font-mono text-[12px]">{c.number}</div>
            <div>
              <div className="font-medium leading-none">{c.title || c.prizeIds.map(prizeName).join(", ") || c.slug}</div>
              <div className="font-mono text-[10px] uppercase tracking-[0.06em] text-ink-muted mt-0.5">{c.slug} · {c.prizeIds.map(prizeName).join(", ") || "no prize"} · R{(c.ticketPriceCents / 100).toFixed(2)}</div>
            </div>
            <div className="font-mono text-[12px] text-ink-muted">{fmt(c.opensAt)}</div>
            <div className="font-mono text-[12px] text-ink-muted">{fmt(c.closesAt)}</div>
            <div><span className={`inline-block font-mono text-[10px] uppercase tracking-[0.06em] px-2 py-0.5 ${STATUS_COLORS[c.status] ?? "border border-rule text-ink-muted"}`}>{c.status}</span></div>
            <div className="font-mono text-[12px]"><a href={`/admin/competitions/${c.id}/picks`} className="underline decoration-rule hover:decoration-ink" title="Player coordinates">{c.tickets}</a></div>
            <div className="flex gap-2">
              <a className={btn} href={`/admin/competitions/${c.id}/picks`}>Picks</a>
              <button className={btn} onClick={() => { setForm(toForm(c)); setError(null); setNotice(null); window.scrollTo({ top: 0, behavior: "smooth" }); }}>Edit</button>
              {c.status !== "archived" && <button className={btn} disabled={busy} onClick={() => remove(c)}>{c.tickets > 0 ? "Archive" : "Delete"}</button>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
