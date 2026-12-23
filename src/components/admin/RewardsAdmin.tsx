"use client";

import { useEffect, useState } from "react";
import { REASON_LABEL, validateSettings, type LedgerReason, type RewardsSettings } from "@/lib/rewards";

const lab = "font-mono text-[10px] uppercase tracking-[0.08em] text-ink-muted";
const inp = "w-full border border-rule bg-paper px-3 py-2 text-[14px] tabular focus:border-ink focus:outline-none";
const btn = "border-2 border-ink bg-ink px-4 py-2 font-mono text-[11px] uppercase tracking-[0.08em] text-paper hover:opacity-90 disabled:opacity-40";
const ghost = "border border-rule px-3 py-2 font-mono text-[11px] uppercase tracking-[0.08em] hover:border-ink";

function Num({ label, value, onChange, hint, step = 1 }: { label: string; value: number; onChange: (n: number) => void; hint?: string; step?: number }) {
  return (
    <label className="flex flex-col gap-1">
      <span className={lab}>{label}</span>
      <input type="number" className={inp} value={Number.isFinite(value) ? value : ""} step={step} onChange={(e) => onChange(e.target.value === "" ? NaN : Number(e.target.value))} />
      {hint ? <span className="text-[12px] text-ink-muted">{hint}</span> : null}
    </label>
  );
}

function Toggle({ label, on, onChange, hint }: { label: string; on: boolean; onChange: (v: boolean) => void; hint?: string }) {
  return (
    <label className="flex cursor-pointer items-start gap-3 border border-rule p-4">
      <input type="checkbox" checked={on} onChange={(e) => onChange(e.target.checked)} className="mt-0.5 h-5 w-5 accent-ink" />
      <span><span className="block font-medium">{label}</span>{hint ? <span className="text-[12px] text-ink-muted">{hint}</span> : null}</span>
    </label>
  );
}

type Row = { id: string; delta: number; reason: LedgerReason; note: string | null; created_at: string; expires_at: string | null; order_id: string | null; ticket_id: string | null; is_mock: boolean };

export function RewardsAdmin({ initial, initialEmail }: { initial: RewardsSettings; initialEmail: string }) {
  const [s, setS] = useState<RewardsSettings>(initial);
  const [msg, setMsg] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const set = <K extends keyof RewardsSettings>(k: K, v: RewardsSettings[K]) => setS((x) => ({ ...x, [k]: v }));
  const err = validateSettings(s);

  const save = async () => {
    setSaving(true); setMsg(null);
    const res = await fetch("/api/admin/rewards/settings", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ settings: s }) });
    const j = await res.json();
    setSaving(false);
    if (!res.ok) setMsg(j.error ?? "Couldn't save."); else { setS(j.settings); setMsg("Saved."); }
  };

  // Ledger
  const [email, setEmail] = useState(initialEmail);
  const [led, setLed] = useState<{ user: { id: string; email: string; first_name: string | null; last_name: string | null; referral_code: string | null }; balance: number; rows: Row[] } | null>(null);
  const [lerr, setLerr] = useState<string | null>(null);
  const [delta, setDelta] = useState("");
  const [note, setNote] = useState("");
  const lookup = async (e?: string) => {
    setLerr(null);
    const res = await fetch(`/api/admin/rewards/ledger?email=${encodeURIComponent(e ?? email)}`);
    const j = await res.json();
    if (!res.ok) { setLed(null); setLerr(j.error); } else setLed(j);
  };
  useEffect(() => { if (initialEmail) lookup(initialEmail); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, []);
  const adjust = async () => {
    if (!led) return;
    const res = await fetch("/api/admin/rewards/ledger", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ userId: led.user.id, delta: Number(delta), note }) });
    const j = await res.json();
    if (!res.ok) setLerr(j.error); else { setDelta(""); setNote(""); lookup(led.user.email); }
  };

  return (
    <div className="space-y-12" data-rewards-admin>
      <section>
        <h2 className="font-display text-[28px] font-medium leading-none tracking-[-0.02em] mb-4">Settings</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Toggle label="Rewards enabled" on={s.enabled} onChange={(v) => set("enabled", v)} hint="Master switch. Off = no new awards and no redemption. Balances are kept." />
          <Toggle label='Show "Top X% this round" on /account' on={s.showRank} onChange={(v) => set("showRank", v)} hint="Rank by best pick in the member's latest judged round." />
        </div>

        <h3 className="mt-8 mb-3 font-mono text-[12px] uppercase tracking-[0.06em]">Free play · levels &amp; daily</h3>
        <div className="grid gap-4 sm:grid-cols-3">
          <Toggle label="Daily challenge points" on={s.dailyPointsEnabled} onChange={(v) => set("dailyPointsEnabled", v)} hint="Ledger source 'daily', once per day per account." />
          <Num label="Daily points" value={s.dailyPoints} onChange={(n) => set("dailyPoints", n)} hint="0–100. Default 5." />
          <Num label="Practice XP picks / day" value={s.practiceXpDailyCap} onChange={(n) => set("practiceXpDailyCap", n)} hint="XP only, never points." />
          {s.levelTiers.slice(1).map((t, i) => (
            <Num key={t.name} label={`${t.name} from (XP)`} value={t.minXp} onChange={(n) => set("levelTiers", s.levelTiers.map((x, k) => (k === i + 1 ? { ...x, minXp: n } : x)))} hint="Levels are cosmetic. Skill + taking part only." />
          ))}
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <Num label="Point value (cents)" value={s.pointValueCents} onChange={(n) => set("pointValueCents", n)} hint={`1 pt = R${(s.pointValueCents / 100).toFixed(2)} · ${Math.round(100 / s.pointValueCents)} pts = R1`} />
          <Num label="Play: cents spent per point" value={s.playCentsPerPoint} onChange={(n) => set("playCentsPerPoint", n)} hint={`1 pt per R${(s.playCentsPerPoint / 100).toFixed(2)} paid ≈ ${((s.pointValueCents / s.playCentsPerPoint) * 100).toFixed(1)}% back`} />
          <Num label="Redeem cap (% of basket)" value={s.redeemMaxPercent} onChange={(n) => set("redeemMaxPercent", n)} hint="After the bulk discount." />
          <Num label="Referrer points" value={s.referralReferrerPoints} onChange={(n) => set("referralReferrerPoints", n)} hint="When the friend's first paid order completes." />
          <Num label="Referred friend points" value={s.referralReferredPoints} onChange={(n) => set("referralReferredPoints", n)} />
          <Num label="Expiry (months)" value={s.expiryMonths} onChange={(n) => set("expiryMonths", n)} hint="Per award, oldest used first." />
          <Num label="Accuracy reference (px)" value={s.accuracyReferencePx} onChange={(n) => set("accuracyReferencePx", n)} hint="Accuracy % = 1 − distance ÷ this. Master px (3200×2133)." />
        </div>

        <div className="mt-8 grid gap-8 sm:grid-cols-2">
          <div>
            <div className="flex items-baseline justify-between"><span className={lab}>Accuracy tiers (per pick, on publish)</span>
              <button type="button" className={ghost} onClick={() => set("accuracyTiers", [...s.accuracyTiers, { maxPx: 200, points: 1 }])}>+ Tier</button></div>
            <table className="mt-2 w-full text-[14px]"><thead><tr className={lab}><th className="py-1 text-left font-normal">Within px</th><th className="text-left font-normal">Points</th><th /></tr></thead>
              <tbody>{s.accuracyTiers.map((t, i) => (
                <tr key={i}><td className="py-1 pr-2"><input type="number" className={inp} value={t.maxPx} onChange={(e) => set("accuracyTiers", s.accuracyTiers.map((x, j) => j === i ? { ...x, maxPx: Number(e.target.value) } : x))} /></td>
                  <td className="py-1 pr-2"><input type="number" className={inp} value={t.points} onChange={(e) => set("accuracyTiers", s.accuracyTiers.map((x, j) => j === i ? { ...x, points: Number(e.target.value) } : x))} /></td>
                  <td><button type="button" className="text-ink-muted hover:text-signal" onClick={() => set("accuracyTiers", s.accuracyTiers.filter((_, j) => j !== i))}>✕</button></td></tr>
              ))}</tbody></table>
          </div>
          <div>
            <div className="flex items-baseline justify-between"><span className={lab}>Streak bonus (per paid round)</span>
              <button type="button" className={ghost} onClick={() => set("streakTiers", [...s.streakTiers, { minStreak: 10, points: 150 }])}>+ Tier</button></div>
            <table className="mt-2 w-full text-[14px]"><thead><tr className={lab}><th className="py-1 text-left font-normal">Streak ≥</th><th className="text-left font-normal">Points</th><th /></tr></thead>
              <tbody>{s.streakTiers.map((t, i) => (
                <tr key={i}><td className="py-1 pr-2"><input type="number" className={inp} value={t.minStreak} onChange={(e) => set("streakTiers", s.streakTiers.map((x, j) => j === i ? { ...x, minStreak: Number(e.target.value) } : x))} /></td>
                  <td className="py-1 pr-2"><input type="number" className={inp} value={t.points} onChange={(e) => set("streakTiers", s.streakTiers.map((x, j) => j === i ? { ...x, points: Number(e.target.value) } : x))} /></td>
                  <td><button type="button" className="text-ink-muted hover:text-signal" onClick={() => set("streakTiers", s.streakTiers.filter((_, j) => j !== i))}>✕</button></td></tr>
              ))}</tbody></table>
          </div>
        </div>

        <div className="mt-6 flex items-center gap-4">
          <button type="button" className={btn} disabled={!!err || saving} onClick={save}>{saving ? "Saving…" : "Save settings"}</button>
          {err ? <span className="text-[13px] text-signal">{err}</span> : msg ? <span className="text-[13px] text-ink-muted">{msg}</span> : null}
        </div>
      </section>

      <section>
        <h2 className="font-display text-[28px] font-medium leading-none tracking-[-0.02em] mb-4">Member ledger</h2>
        <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); lookup(); }}>
          <input className={inp} placeholder="member@email.com" value={email} onChange={(e) => setEmail(e.target.value)} />
          <button className={btn} type="submit">Look up</button>
        </form>
        {lerr ? <p className="mt-3 text-[13px] text-signal">{lerr}</p> : null}
        {led ? (
          <div className="mt-6">
            <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-rule pb-3">
              <div><div className="font-medium">{[led.user.first_name, led.user.last_name].filter(Boolean).join(" ") || led.user.email}</div><div className="font-mono text-[11px] text-ink-muted">{led.user.email} · code {led.user.referral_code ?? "—"}</div></div>
              <div className="font-display text-[32px] font-semibold tabular">{led.balance.toLocaleString("en-ZA")} pts</div>
            </div>
            <div className="mt-4 grid gap-2 sm:grid-cols-[140px_1fr_auto]">
              <input className={inp} type="number" placeholder="± points" value={delta} onChange={(e) => setDelta(e.target.value)} />
              <input className={inp} placeholder="Note (required, shown to the member)" value={note} onChange={(e) => setNote(e.target.value)} />
              <button type="button" className={btn} onClick={adjust} disabled={!delta || note.trim().length < 3}>Adjust</button>
            </div>
            <table className="mt-6 w-full text-[13px]">
              <thead><tr className={lab}><th className="py-2 text-left font-normal">When</th><th className="text-left font-normal">Reason</th><th className="text-left font-normal">Note / ref</th><th className="text-left font-normal">Expires</th><th className="text-right font-normal">Points</th></tr></thead>
              <tbody>{led.rows.map((r) => (
                <tr key={r.id} className="border-t border-rule">
                  <td className="py-2 font-mono text-[11px]">{new Date(r.created_at).toLocaleString("en-ZA")}</td>
                  <td>{REASON_LABEL[r.reason] ?? r.reason}{r.is_mock ? <span className="ml-1 text-[10px] text-signal">MOCK</span> : null}</td>
                  <td className="text-ink-muted">{r.note ?? (r.order_id ? `order ${r.order_id.slice(0, 8)}` : r.ticket_id ? `ticket ${r.ticket_id.slice(0, 8)}` : "")}</td>
                  <td className="font-mono text-[11px] text-ink-muted">{r.expires_at ? new Date(r.expires_at).toLocaleDateString("en-ZA") : ""}</td>
                  <td className={`text-right font-mono tabular ${r.delta < 0 ? "text-ink-muted" : ""}`}>{r.delta > 0 ? "+" : ""}{r.delta}</td>
                </tr>
              ))}</tbody>
            </table>
            {led.rows.length === 0 ? <p className="mt-3 text-[13px] text-ink-muted">No ledger entries.</p> : null}
          </div>
        ) : null}
      </section>
    </div>
  );
}
