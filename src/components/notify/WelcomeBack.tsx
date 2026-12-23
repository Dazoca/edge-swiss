"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { memberFetch } from "@/lib/api-client";
import type { WelcomeMessage } from "@/lib/notify/welcome";

const KEY = "edge-welcome-shown";

/** Once per browser session, dismissible. Signed-in returning players only. */
export function WelcomeBack({ uid }: { uid: string }) {
  const [msg, setMsg] = useState<WelcomeMessage | null>(null);
  useEffect(() => {
    try { if (sessionStorage.getItem(KEY) === uid) return; } catch { return; }
    let live = true;
    const t = window.setTimeout(() => {
      memberFetch<{ returning: boolean; message: WelcomeMessage }>("/api/me/welcome").then((r) => {
        if (!live || !r.returning) return;
        try { sessionStorage.setItem(KEY, uid); } catch { /* ignore */ }
        setMsg(r.message);
      }).catch(() => {});
    }, 1200);
    return () => { live = false; window.clearTimeout(t); };
  }, [uid]);
  if (!msg) return null;
  return (
    <div role="status" data-testid="welcome-card" className="fixed left-4 right-4 top-20 z-[60] mx-auto max-w-[420px] border border-ink bg-paper p-4 shadow-[6px_6px_0_0_rgba(0,0,0,0.9)] motion-safe:animate-[fadein_.3s_ease-out] sm:left-auto sm:right-6">
      <div className="flex items-start justify-between gap-3">
        <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted">{msg.kind === "generic" ? "Welcome back" : "For you"}</p>
        <button type="button" onClick={() => setMsg(null)} aria-label="Dismiss" className="-mr-2 -mt-2 inline-flex h-9 w-9 items-center justify-center text-[18px] leading-none hover:bg-ink hover:text-paper">×</button>
      </div>
      <p className="mt-1 text-[17px] font-semibold leading-snug">{msg.title}</p>
      <p className="mt-1 text-[14px] text-ink-muted">{msg.body}</p>
      <Link href={msg.href} onClick={() => setMsg(null)} className="mt-3 inline-flex min-h-[40px] items-center bg-signal px-4 font-mono text-[12px] font-semibold uppercase tracking-[0.06em] text-white hover:opacity-90">{msg.cta} →</Link>
    </div>
  );
}
