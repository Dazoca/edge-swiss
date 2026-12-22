"use client";

import { use, useState } from "react";
import { useSearchParams } from "next/navigation";
import { rand } from "@/lib/utils";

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
    <main className="mx-auto min-h-screen max-w-[560px] px-6 py-16">
      <div className="border-4 border-dashed border-[#ff3b30] p-4 text-center font-mono text-[13px] uppercase tracking-[0.08em] text-[#ff3b30]" data-test-banner>
        TEST PAYMENT · No real money · Sandbox provider
      </div>
      <h1 className="mt-10 font-display text-[40px] font-semibold leading-none tracking-[-0.03em]">Test checkout</h1>
      <p className="mt-4 text-ink-muted">Order <span className="font-mono">{id.slice(0, 8)}</span></p>
      <p className="mt-2 font-display text-[48px] font-semibold tabular-nums">{Number.isFinite(amount) ? rand(amount) : "—"}</p>
      <div className="mt-10 grid gap-3">
        <button disabled={busy} onClick={() => send("approve")} className="border-2 border-[#1a7f37] bg-[#1a7f37] px-4 py-4 font-mono uppercase tracking-[0.06em] text-white disabled:opacity-50">
          Approve (test)
        </button>
        <button disabled={busy} onClick={() => send("decline")} className="border-2 border-[#ff3b30] px-4 py-4 font-mono uppercase tracking-[0.06em] text-[#ff3b30] disabled:opacity-50">
          Decline (test)
        </button>
        <button disabled={busy} onClick={() => send("cancel")} className="px-4 py-3 font-mono text-[12px] uppercase tracking-[0.06em] text-ink-muted underline disabled:opacity-50">
          Cancel and go back
        </button>
      </div>
      {err ? <p className="mt-6 border border-[#ff3b30] p-3 text-[13px]" role="alert">{err}</p> : null}
    </main>
  );
}
