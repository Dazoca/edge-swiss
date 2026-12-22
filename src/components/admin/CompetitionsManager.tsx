"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export type AdminPrize = { id: string; slug: string; brand: string; model: string };
/** A prize in a period, with its own ticket price and ticket count. */
export type AdminPeriodPrize = { prizeId: string; ticketPriceCents: number; maxPaidTicketsPerPerson: number | null; tickets: number };
/** A competition PERIOD (one image, one judging, one winner) and the prizes on offer in it. */
export type AdminCompetition = {
  id: string; number: string; slug: string; title: string; status: string;
  opensAt: string; closesAt: string; archivedAt: string | null;
  maxPaidTicketsPerPerson: number; maxFreeTicketsPerPerson: number;
  prizes: AdminPeriodPrize[]; tickets: number;
};

/** "live" is set only through "Set active" (one live period at a time). */
const STATUSES = ["draft", "scheduled", "closed", "judging", "verifying", "published", "cancelled"];
const STATUS_COLORS: Record<string, string> = {
  live: "bg-lime text-[#0b0f1f]",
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

type FormPrize = { prizeId: string; price: string; cap: string; tickets: number };
type Form = {
  id?: string; number: string; title: string; slug: string; opensAt: string; closesAt: string; status: string;
  maxPaid: string; maxFree: string; prizes: FormPrize[];
};
const blank = (): Form => ({ number: "", title: "", slug: "", opensAt: "", closesAt: "", status: "draft", maxPaid: "100", maxFree: "0", prizes: [] });
const toForm = (c: AdminCompetition): Form => ({
  id: c.id, number: c.number, title: c.title, slug: c.slug, opensAt: toSast(c.opensAt), closesAt: toSast(c.closesAt),
  status: c.status === "archived" ? "closed" : c.status,
  maxPaid: String(c.maxPaidTicketsPerPerson), maxFree: String(c.maxFreeTicketsPerPerson),
  prizes: c.prizes.map((p) => ({ prizeId: p.prizeId, price: (p.ticketPriceCents / 100).toFixed(2), cap: p.maxPaidTicketsPerPerson == null ? "" : String(p.maxPaidTicketsPerPerson), tickets: p.tickets })),
});
const rand = (cents: number) => `R${(cents / 100).toFixed(2)}`;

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
    if (form.prizes.length === 0) return setError("Add at least one prize to the period");
    if (form.prizes.some((p) => p.price === "" || !(parseFloat(p.price) >= 0))) return setError("Every prize needs a ticket price");
    setBusy(true);
    const res = await fetch(form.id ? "/api/admin/competitions/update" : "/api/admin/competitions/create", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: form.id, number: form.number || undefined, title: form.title, slug: form.slug,
        opensAt: fromSast(form.opensAt), closesAt: fromSast(form.closesAt), status: form.status,
        maxPaidTicketsPerPerson: Number(form.maxPaid), maxFreeTicketsPerPerson: Number(form.maxFree),
        prizes: form.prizes.map((p) => ({ prizeId: p.prizeId, ticketPriceCents: Math.round(parseFloat(p.price) * 100), maxPaidTicketsPerPerson: p.cap === "" ? null : Number(p.cap) })),
      }),
    });
    setBusy(false);
    const body = await res.json().catch(() => ({}));
    if (!res.ok) return setError(body.error ?? "Save failed");
    setNotice(form.id ? "Saved" : "Competition period created");
    setForm(null);
    router.refresh();
  }

  async function activate(c: AdminCompetition) {
    const current = initial.find((x) => x.status === "live" && x.id !== c.id);
    const msg = current
      ? `Make ${c.number} ${c.title} the live competition?\n\n${current.number} ${current.title} is live now and will be CLOSED. The public site switches to ${c.number}'s prizes immediately.`
      : `Make ${c.number} ${c.title} the live competition? The public site will show its prizes immediately.`;
    if (!window.confirm(msg)) return;
    setBusy(true);
    const res = await fetch("/api/admin/competitions/set-active", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: c.id, others: "closed" }) });
    setBusy(false);
    const body = await res.json().catch(() => ({}));
    if (!res.ok) return setNotice(body.error ?? "Set active failed");
    setNotice(`${c.number} is now live${current ? ` · ${current.number} closed` : ""}`);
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
          <h1 className="font-display text-[40px] font-medium leading-none tracking-[-0.03em]">Competition periods</h1>
          <p className="mt-2 max-w-[70ch] text-[13px] text-ink-muted">One period is live at a time. It has one game image and one judging; every prize on offer lives under it with its own ticket price. The closest ticket across all prizes wins the prize it was bought for. Only the live period is shown to players. Times are SAST.</p>
        </div>
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.06em] text-ink-muted">
            <input type="checkbox" checked={showArchived} onChange={(e) => setShowArchived(e.target.checked)} /> Show archived
          </label>
          <button onClick={() => { setForm(blank()); setError(null); setNotice(null); }}
            className="border-2 border-ink px-5 py-2 font-mono text-[11px] uppercase tracking-[0.08em] hover:bg-ink hover:text-paper transition-colors">
            + New period
          </button>
        </div>
      </div>

      {notice && <p className="mb-4 font-mono text-[11px] text-ink-muted">✓ {notice}</p>}

      {form && (
        <div className="mb-10 border border-ink p-5">
          <div className="mb-4 font-mono text-[11px] uppercase tracking-[0.08em]">{form.id ? `Edit period ${form.number}` : "New competition period"}</div>
          <div className="grid gap-4 md:grid-cols-3">
            <label className="flex flex-col gap-1 md:col-span-2"><span className={label}>Title</span>
              <input className={input} value={form.title} onChange={set("title")} placeholder="Summer competition" /></label>
            <label className="flex flex-col gap-1"><span className={label}>Number {form.id ? "" : "(blank = next)"}</span>
              <input className={input} value={form.number} onChange={set("number")} placeholder="N°057" /></label>
            <label className="flex flex-col gap-1 md:col-span-3"><span className={label}>Slug (blank = from title)</span>
              <input className={input} value={form.slug} onChange={set("slug")} placeholder="n057" /></label>
            <label className="flex flex-col gap-1"><span className={label}>Opens (SAST)</span>
              <input type="datetime-local" className={input} value={form.opensAt} onChange={set("opensAt")} /></label>
            <label className="flex flex-col gap-1"><span className={label}>Closes (SAST)</span>
              <input type="datetime-local" className={input} value={form.closesAt} onChange={set("closesAt")} /></label>
            <label className="flex flex-col gap-1"><span className={label}>Status</span>
              {form.status === "live"
                ? <span className={`${input} text-ink-muted`}>live (use Set active on another period to replace it)</span>
                : <select className={input} value={form.status} onChange={set("status")}>{STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}</select>}</label>
            <label className="flex flex-col gap-1"><span className={label}>Max paid tickets / person (whole period)</span>
              <input type="number" min="1" className={input} value={form.maxPaid} onChange={set("maxPaid")} /></label>
            <label className="flex flex-col gap-1"><span className={label}>Max free tickets / person</span>
              <input type="number" min="0" className={input} value={form.maxFree} onChange={set("maxFree")} /></label>
            <div className="md:col-span-3 flex flex-col gap-2">
              <span className={label}>Prizes in this period · each with its own ticket price</span>
              <div className="border border-rule">
                {form.prizes.length === 0 && <p className="p-3 font-mono text-[11px] text-ink-muted">No prizes yet. Add them below.</p>}
                {form.prizes.map((fp, i) => (
                  <div key={fp.prizeId} className="flex flex-wrap items-center gap-3 border-b border-rule p-2 last:border-0">
                    <span className="min-w-[220px] flex-1 text-[14px]">{prizeName(fp.prizeId)}</span>
                    <label className="flex items-center gap-2"><span className={label}>Ticket R</span>
                      <input type="number" min="0" step="0.01" className={`${input} w-24`} value={fp.price}
                        onChange={(e) => setForm((f) => f && { ...f, prizes: f.prizes.map((x, j) => j === i ? { ...x, price: e.target.value } : x) })} /></label>
                    <label className="flex items-center gap-2"><span className={label}>Cap / person</span>
                      <input type="number" min="1" className={`${input} w-20`} value={fp.cap} placeholder="—"
                        onChange={(e) => setForm((f) => f && { ...f, prizes: f.prizes.map((x, j) => j === i ? { ...x, cap: e.target.value } : x) })} /></label>
                    <span className="font-mono text-[11px] text-ink-muted w-20">{fp.tickets} tickets</span>
                    <button type="button" className={btn} disabled={fp.tickets > 0} title={fp.tickets > 0 ? "Has tickets; cannot be removed" : "Remove from period"}
                      onClick={() => setForm((f) => f && { ...f, prizes: f.prizes.filter((_, j) => j !== i) })}>Remove</button>
                  </div>
                ))}
              </div>
              <div className="flex flex-wrap gap-2">
                {prizes.filter((p) => !form.prizes.some((x) => x.prizeId === p.id)).map((p) => (
                  <button key={p.id} type="button"
                    onClick={() => setForm((f) => f && { ...f, prizes: [...f.prizes, { prizeId: p.id, price: "", cap: "", tickets: 0 }] })}
                    className="font-mono text-[11px] px-2 py-1 border border-rule text-ink-muted hover:border-ink">
                    + {p.brand} {p.model}
                  </button>
                ))}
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

      <div className="hidden lg:grid grid-cols-[70px_2.4fr_1fr_1fr_90px_70px_230px] gap-4 border-b-2 border-ink pb-2 mb-1">
        {["N°", "Period · prizes", "Opens", "Closes", "Status", "Tickets", ""].map((h) => <div key={h} className={label}>{h}</div>)}
      </div>
      <div className="divide-y divide-rule">
        {rows.length === 0 && <p className="py-6 font-mono text-[12px] text-ink-muted">No competition periods yet.</p>}
        {rows.map((c) => (
          <div key={c.id} className="py-4 lg:grid lg:grid-cols-[70px_2.4fr_1fr_1fr_90px_70px_230px] lg:gap-4 lg:items-center flex flex-wrap gap-x-4 gap-y-1">
            <div className="font-mono text-[12px]">{c.number}</div>
            <div>
              <div className="font-medium leading-none">{c.title || c.slug}</div>
              <ul className="mt-1.5 space-y-0.5">
                {c.prizes.length === 0 && <li className="font-mono text-[10px] text-signal">no prizes</li>}
                {c.prizes.map((p) => (
                  <li key={p.prizeId} className="font-mono text-[11px] text-ink-muted">{prizeName(p.prizeId)} · {rand(p.ticketPriceCents)} · {p.tickets} tickets</li>
                ))}
              </ul>
            </div>
            <div className="font-mono text-[12px] text-ink-muted">{fmt(c.opensAt)}</div>
            <div className="font-mono text-[12px] text-ink-muted">{fmt(c.closesAt)}</div>
            <div><span className={`inline-block font-mono text-[10px] uppercase tracking-[0.06em] px-2 py-0.5 ${STATUS_COLORS[c.status] ?? "border border-rule text-ink-muted"}`}>{c.status}</span></div>
            <div className="font-mono text-[12px]"><a href={`/admin/competitions/${c.id}/picks`} className="underline decoration-rule hover:decoration-ink" title="Player coordinates">{c.tickets}</a></div>
            <div className="flex gap-2">
              {c.status !== "live" && !c.archivedAt && <button className={`${btn} border-ink text-ink`} disabled={busy} onClick={() => activate(c)}>Set active</button>}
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
