"use client";

import { use, useState } from "react";
import { useSearchParams } from "next/navigation";
import { money } from "@/lib/utils";

/** TEST payment page — stands in for a real gateway. No money moves. */
export default function TestPayPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const sp = useSearchParams();
  const amount = Number(sp.get("amount"));
  const sig = sp.get("sig") ?? "";
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const send = async (outcome: "approve" | "decline" | "cancel") => {
    setBusy(true);
    setErr(null);
    const res = await fetch("/api/payments/webhook/test", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId: id, amount, sig, outcome }),
    });
    if (!res.ok) {
      setErr((await res.json().catch(() => ({}))).error ?? "Callback failed");
      setBusy(false);
      return;
    }
    window.location.href = `/checkout/${id}${outcome === "cancel" ? "?cancelled=1" : ""}`;
  };

  return (
    <main className="os">
      <div>
        <p className="os-test" data-test-banner>Test payment. No real money moves.</p>
        <h1>{Number.isFinite(amount) ? money(amount) : "Payment"}</h1>
        <p>Order {id.slice(0, 8)}. This page stands in for the bank until payments are connected.</p>
      </div>
      <div className="os-test-go">
        <button type="button" className="fb-btn" disabled={busy} onClick={() => send("approve")}>Approve (test)</button>
        <button type="button" className="fb-btn fb-btn--stone" disabled={busy} onClick={() => send("decline")}>Decline (test)</button>
        <button type="button" className="fb-link" disabled={busy} onClick={() => send("cancel")}>Cancel and go back</button>
      </div>
      {err ? <p className="co-err" role="alert">{err}</p> : null}
    </main>
  );
}
