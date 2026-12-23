"use client";

import { useState } from "react";

export function AdminPushTest() {
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const send = async () => {
    setBusy(true); setMsg(null);
    try {
      const r = await fetch("/api/admin/push/test", { method: "POST" });
      const j = await r.json();
      setMsg(r.ok ? "Sent to " + j.sent + " device(s). Status: " + (j.statuses ?? []).join(", ") : j.error ?? "Failed");
    } catch (e) { setMsg(e instanceof Error ? e.message : "Failed"); }
    finally { setBusy(false); }
  };
  return (
    <div className="mt-8 flex flex-wrap items-center gap-3 border border-ink p-4">
      <button type="button" onClick={send} disabled={busy} className="inline-flex min-h-[40px] items-center border border-ink px-4 font-mono text-[12px] font-semibold uppercase tracking-[0.06em] hover:bg-ink hover:text-paper disabled:opacity-50">{busy ? "Sending…" : "Send test push to me"}</button>
      <p className="text-[13px] text-ink-muted">{msg ?? "Turn on notifications in /account on this device first."}</p>
    </div>
  );
}
