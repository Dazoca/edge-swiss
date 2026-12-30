"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { ASK_KEY, ENGAGED_EVENT, ENGAGED_KEY, enablePush, needsHomeScreen, pushSupported } from "@/lib/push/client";

const REASK_MS = 30 * 86_400_000;

function canAsk(): boolean {
  try {
    const v = localStorage.getItem(ASK_KEY);
    if (v === "done") return false;
    if (v?.startsWith("dismissed:") && Date.now() - Date.parse(v.slice(10)) < REASK_MS) return false;
  } catch { return false; }
  if (needsHomeScreen()) return true;
  return pushSupported() && Notification.permission === "default";
}

/**
 * Soft in-site ask, never on first load: only after a locked pick, a daily play or a paid order.
 * Notification.requestPermission is only called when the player taps "Yes".
 */
export function PushAsk({ quiet }: { quiet: boolean }) {
  const path = usePathname() ?? "/";
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<"ask" | "busy" | "denied" | "on">("ask");
  const ios = typeof window !== "undefined" && needsHomeScreen();

  useEffect(() => {
    const on = () => { if (canAsk()) window.setTimeout(() => setOpen(true), 2500); };
    window.addEventListener(ENGAGED_EVENT, on);
    // Engaged on an earlier page/visit but never answered: ask on a later, calm page
    let engagedBefore = false;
    try { engagedBefore = !!localStorage.getItem(ENGAGED_KEY); } catch { /* ignore */ }
    if (engagedBefore && !quiet && canAsk()) { const t = window.setTimeout(() => setOpen(true), 4000); return () => { window.clearTimeout(t); window.removeEventListener(ENGAGED_EVENT, on); }; }
    return () => window.removeEventListener(ENGAGED_EVENT, on);
  }, [quiet]);

  // Never on top of a ticket or pay button: it waits until the order is done or a calmer page.
  const buying = /^\/(play|cart|checkout(\/test-pay.*)?$|prizes\/.)/.test(path);
  if (!open || buying) return null;
  const dismiss = () => { try { localStorage.setItem(ASK_KEY, "dismissed:" + new Date().toISOString()); } catch { /* ignore */ } setOpen(false); };
  const yes = async () => {
    setState("busy");
    const r = await enablePush().catch(() => "denied" as const);
    setState(r === "on" ? "on" : "denied");
    if (r === "on") window.setTimeout(() => setOpen(false), 2200);
    else try { localStorage.setItem(ASK_KEY, "dismissed:" + new Date().toISOString()); } catch { /* ignore */ }
  };

  return (
    <div role="dialog" aria-labelledby="push-ask-title" data-testid="push-ask" className="fixed bottom-4 right-4 z-[70] w-[calc(100%-2rem)] max-w-[360px] border border-ink bg-paper p-4 shadow-[6px_6px_0_0_rgba(0,0,0,0.9)]">
      <p id="push-ask-title" className="text-[16px] font-semibold">Get notified when results are out?</p>
      {state === "on" ? <p className="mt-1 text-[14px] text-ink-muted">Done. We&apos;ll only send results, the daily challenge and closing reminders.</p>
        : state === "denied" ? <p className="mt-1 text-[14px] text-ink-muted">Notifications are blocked in your browser. You can change this later in Account.</p>
        : ios ? <p className="mt-1 text-[14px] text-ink-muted">On iPhone, first tap Share → <b>Add to Home Screen</b>, then open Edge Swiss from your home screen and turn notifications on in Account.</p>
        : <p className="mt-1 text-[14px] text-ink-muted">Results, the daily challenge and closing reminders only. Max one a day. Turn off any time.</p>}
      <div className="mt-3 flex gap-2">
        {state === "ask" && !ios ? <button type="button" onClick={yes} className="inline-flex min-h-[40px] items-center bg-ink px-4 text-[16px] font-medium tracking-[-0.01em] text-bone hover:opacity-90">Yes, notify me</button> : null}
        {state === "busy" ? <span className="inline-flex min-h-[40px] items-center font-mono text-[12px] uppercase">Waiting…</span> : null}
        {state !== "on" ? <button type="button" onClick={dismiss} className="inline-flex min-h-[40px] items-center border border-ink px-4 font-mono text-[12px] font-semibold uppercase tracking-[0.06em] hover:bg-ink hover:text-paper">{ios || state === "denied" ? "OK" : "Not now"}</button> : null}
      </div>
    </div>
  );
}
