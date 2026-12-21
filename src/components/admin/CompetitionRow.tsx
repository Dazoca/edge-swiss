"use client";

import { useState } from "react";
import type { Competition, Prize } from "@/lib/data/types";

const STATUS_COLORS: Record<string, string> = {
  live:      "bg-lime text-[#0a0a0a]",
  scheduled: "bg-ink/10 text-ink",
  draft:     "border border-dashed border-rule text-ink-muted",
  closed:    "bg-rule text-ink-muted",
  judging:   "bg-ink text-paper",
  published: "bg-ink text-paper",
};

export function CompetitionRow({ competition: initial, prize }: { competition: Competition; prize: Prize }) {
  const [comp, setComp] = useState(initial);
  const [editing, setEditing] = useState(false);
  const [opensAt, setOpensAt] = useState(toLocalDT(initial.opensAt));
  const [closesAt, setClosesAt] = useState(toLocalDT(initial.closesAt));
  const [status, setStatus] = useState<Competition["status"]>(initial.status);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save() {
    setSaving(true);
    setError(null);
    const res = await fetch("/api/admin/competitions/update", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        slug: comp.slug,
        opensAt: new Date(opensAt).toISOString(),
        closesAt: new Date(closesAt).toISOString(),
        status,
      }),
    });
    setSaving(false);
    if (res.ok) {
      setComp((c) => ({ ...c, opensAt: new Date(opensAt).toISOString(), closesAt: new Date(closesAt).toISOString(), status: status as Competition["status"] }));
      setSaved(true);
      setEditing(false);
      setTimeout(() => setSaved(false), 3000);
    } else {
      const err = await res.json().catch(() => ({ error: "Save failed" }));
      setError(err.error ?? "Save failed");
    }
  }

  const statusClass = STATUS_COLORS[comp.status] ?? "border border-rule text-ink-muted";

  return (
    <div className="py-4">
      <div className="lg:grid lg:grid-cols-[2fr_1fr_1fr_1fr_120px] lg:gap-4 lg:items-center flex flex-wrap gap-x-4 gap-y-1">
        <div>
          <div className="font-medium leading-none">{prize?.brand} {prize?.model}</div>
          <div className="font-mono text-[10px] uppercase tracking-[0.06em] text-ink-muted mt-0.5">{comp.number}</div>
        </div>
        <div className="font-mono text-[12px] text-ink-muted">{fmtDate(comp.opensAt)}</div>
        <div className="font-mono text-[12px] text-ink-muted">{fmtDate(comp.closesAt)}</div>
        <div>
          <span className={`inline-block font-mono text-[10px] uppercase tracking-[0.06em] px-2 py-0.5 ${statusClass}`}>{comp.status}</span>
          {saved && <span className="ml-2 font-mono text-[10px] text-ink-muted">✓ saved</span>}
        </div>
        <button
          onClick={() => { setEditing((e) => !e); setSaved(false); }}
          className="font-mono text-[10px] uppercase tracking-[0.06em] border border-rule px-3 py-1.5 text-ink-muted hover:border-ink hover:text-ink transition-colors w-fit"
        >
          {editing ? "Cancel" : "Edit period →"}
        </button>
      </div>

      {editing && (
        <div className="mt-4 border border-rule p-4 flex flex-wrap gap-4 items-end">
          <label className="flex flex-col gap-1">
            <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-ink-muted">Opens at (SAST)</span>
            <input
              type="datetime-local"
              value={opensAt}
              onChange={(e) => setOpensAt(e.target.value)}
              className="border border-rule px-3 py-1.5 font-mono text-[13px] bg-paper text-ink focus:outline-none focus:border-ink"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-ink-muted">Closes at (SAST)</span>
            <input
              type="datetime-local"
              value={closesAt}
              onChange={(e) => setClosesAt(e.target.value)}
              className="border border-rule px-3 py-1.5 font-mono text-[13px] bg-paper text-ink focus:outline-none focus:border-ink"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-ink-muted">Status</span>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as Competition["status"])}
              className="border border-rule px-3 py-1.5 font-mono text-[13px] bg-paper text-ink focus:outline-none focus:border-ink"
            >
              {["draft","scheduled","live","closed","judging","verifying","published","cancelled"].map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </label>
          <div className="flex flex-col gap-1">
            <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-ink-muted opacity-0 select-none">·</span>
            <button
              onClick={save}
              disabled={saving}
              className="border-2 border-ink px-5 py-1.5 font-mono text-[11px] uppercase tracking-[0.08em] hover:bg-ink hover:text-paper transition-colors disabled:opacity-50"
            >
              {saving ? "Saving…" : "Save"}
            </button>
          </div>
          {error && <p className="w-full font-mono text-[11px] text-signal">{error}</p>}
        </div>
      )}
    </div>
  );
}

function fmtDate(iso: string): string {
  if (!iso) return "—";
  return new Intl.DateTimeFormat("en-ZA", {
    day: "2-digit", month: "short", year: "numeric",
    hour: "2-digit", minute: "2-digit", hour12: false,
    timeZone: "Africa/Johannesburg",
  }).format(new Date(iso));
}

function toLocalDT(iso: string): string {
  if (!iso) return "";
  const d = new Date(iso);
  const local = new Date(d.getTime() + 2 * 60 * 60 * 1000); // UTC+2 SAST
  return local.toISOString().slice(0, 16);
}
