"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

type Profile = { first_name: string; last_name: string; email: string; phone: string };
const lab = "font-mono text-[10px] uppercase tracking-[0.08em] text-ink-muted";
const inp = "w-full border border-rule bg-paper px-2 py-2 text-[14px]";
const btn = "border-2 border-ink px-4 py-2 font-mono text-[11px] uppercase tracking-[0.08em] hover:bg-ink hover:text-paper disabled:opacity-40";

// TODO(auth): admin auth deferred by owner.
export function UserActions({ id, suspended, anonymised, profile }: { id: string; suspended: boolean; anonymised: boolean; profile: Profile }) {
  const router = useRouter();
  const [busy, setBusy] = useState("");
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  const [reason, setReason] = useState("");
  const [form, setForm] = useState(profile);
  const [confirm, setConfirm] = useState("");

  async function run(action: string, body: object = {}, done = "Done") {
    setBusy(action); setNote(null);
    const res = await fetch(`/api/admin/users/${id}/${action}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
    const j = await res.json().catch(() => ({}));
    setBusy("");
    if (!res.ok) return setNote({ ok: false, text: j.error ?? `Failed (${res.status})` });
    setNote({ ok: true, text: done });
    setReason(""); setConfirm("");
    router.refresh();
  }

  if (anonymised) return <p className="text-[14px] text-ink-muted">This member was anonymised under POPIA. No further actions. Tickets and orders stay for the audit trail.</p>;

  const save = (e: FormEvent) => { e.preventDefault(); run("update", form, "Profile saved"); };
  return (
    <div className="space-y-10" data-user-actions>
      {note ? <p role="status" data-user-note className={`text-[13px] font-medium ${note.ok ? "text-ink" : "text-signal"}`}>{note.text}</p> : null}

      <form onSubmit={save} className="space-y-3 border-t border-ink pt-4">
        <div className={lab}>Edit profile</div>
        <div className="grid grid-cols-2 gap-3">
          {(["first_name", "last_name", "email", "phone"] as const).map((k) => (
            <label key={k} className="flex flex-col gap-1"><span className={lab}>{k.replace("_", " ")}</span>
              <input name={k} className={inp} value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} type={k === "email" ? "email" : "text"} />
            </label>
          ))}
        </div>
        <button className={btn} disabled={!!busy}>{busy === "update" ? "Saving" : "Save profile"}</button>
      </form>

      <div className="space-y-3 border-t border-ink pt-4">
        <div className={lab}>Sign-in link</div>
        <button className={btn} disabled={!!busy || suspended} onClick={() => run("resend-link", {}, "Sign-in link sent")}>{busy === "resend-link" ? "Sending" : "Resend sign-in link"}</button>
      </div>

      <div className="space-y-3 border-t border-ink pt-4">
        <div className={lab}>{suspended ? "Suspended" : "Suspend"}</div>
        {suspended ? (
          <button className={btn} disabled={!!busy} onClick={() => run("reinstate", {}, "Reinstated")} data-user-reinstate>{busy === "reinstate" ? "Working" : "Reinstate"}</button>
        ) : (
          <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); run("suspend", { reason }, "Suspended"); }}>
            <textarea name="reason" required minLength={3} className={inp} rows={2} placeholder="Reason (required, kept in the audit log)" value={reason} onChange={(e) => setReason(e.target.value)} />
            <button className={`${btn} border-signal text-signal`} disabled={!!busy || reason.trim().length < 3} data-user-suspend>{busy === "suspend" ? "Working" : "Suspend member"}</button>
            <p className="text-[12px] text-ink-muted">Blocks sign-in and all play, basket and entry actions. Reversible.</p>
          </form>
        )}
      </div>

      <div className="space-y-3 border-t border-signal pt-4">
        <div className={lab}>Anonymise (POPIA erasure)</div>
        <p className="text-[12px] text-ink-muted">Scrubs name, email, phone, ID material and consents, and blocks sign-in for good. Tickets, orders and the ledger stay for the audit trail. Cannot be undone. Type ANONYMISE to confirm.</p>
        <input className={inp} value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="ANONYMISE" name="confirm" />
        <button className={`${btn} border-signal text-signal`} disabled={!!busy || confirm !== "ANONYMISE"} onClick={() => run("anonymise", { confirm }, "Anonymised")}>{busy === "anonymise" ? "Working" : "Anonymise"}</button>
      </div>
    </div>
  );
}
