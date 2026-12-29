"use client";

import { useCallback, useEffect, useState } from "react";
import { isIos, isStandalone } from "@/lib/push/client";

/** Event Chrome/Edge fire when the app qualifies for install (not on iOS Safari). */
type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

const ASK_KEY = "edge-install-ask";
const REASK_MS = 14 * 86_400_000;

function dismissedRecently(): boolean {
  try {
    const v = localStorage.getItem(ASK_KEY);
    if (!v) return false;
    if (v === "installed") return true;
    if (v.startsWith("dismissed:")) return Date.now() - Date.parse(v.slice(10)) < REASK_MS;
  } catch { /* ignore */ }
  return false;
}

/**
 * "Add to home screen" nudge. Android/Chrome get the native install prompt;
 * iOS Safari has no prompt API, so we show the Share → Add to Home Screen steps.
 * Never shown when already running as an installed app.
 */
export function InstallPrompt() {
  const [deferred, setDeferred] = useState<InstallEvent | null>(null);
  const [open, setOpen] = useState(false);
  const [ios, setIos] = useState(false);

  useEffect(() => {
    setIos(isIos());
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (isStandalone()) return;
    if (dismissedRecently()) return;

    const onPrompt = (e: Event) => {
      e.preventDefault();
      setDeferred(e as InstallEvent);
      window.setTimeout(() => setOpen(true), 6000);
    };
    const onInstalled = () => {
      try { localStorage.setItem(ASK_KEY, "installed"); } catch { /* ignore */ }
      setOpen(false);
      setDeferred(null);
    };

    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);

    // iOS: no prompt event, so offer the steps after a short dwell on the site.
    let t: number | undefined;
    if (isIos() && !isStandalone()) t = window.setTimeout(() => setOpen(true), 8000);

    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
      if (t) window.clearTimeout(t);
    };
  }, []);

  const close = useCallback((remember: boolean) => {
    setOpen(false);
    if (remember) {
      try { localStorage.setItem(ASK_KEY, "dismissed:" + new Date().toISOString()); } catch { /* ignore */ }
    }
  }, []);

  const install = useCallback(async () => {
    if (!deferred) return;
    await deferred.prompt();
    try { await deferred.userChoice; } catch { /* ignore */ }
    setDeferred(null);
    setOpen(false);
  }, [deferred]);

  if (!open) return null;
  if (!ios && !deferred) return null;

  return (
    <div
      role="dialog"
      aria-labelledby="install-ask-title"
      data-testid="install-ask"
      className="fixed bottom-4 left-1/2 z-[70] w-[calc(100%-2rem)] max-w-[380px] -translate-x-1/2 border border-ink bg-paper p-4 shadow-[6px_6px_0_0_rgba(0,0,0,0.9)] md:left-auto md:right-4 md:translate-x-0"
    >
      <p id="install-ask-title" className="text-[16px] font-semibold">Add Edge Swiss to your home screen?</p>
      {ios ? (
        <p className="mt-1 text-[14px] text-ink-muted">
          Tap <b>Share</b> then <b>Add to Home Screen</b>. It opens full screen and notifies you when results are out.
        </p>
      ) : (
        <p className="mt-1 text-[14px] text-ink-muted">Faster launch, full screen, no address bar. Tap install to add the app.</p>
      )}
      <div className="mt-3 flex gap-2">
        {!ios ? (
          <button
            type="button"
            onClick={install}
            className="inline-flex min-h-[40px] items-center bg-ink px-4 text-[15px] font-medium tracking-[-0.01em] text-bone hover:opacity-90"
          >
            Install
          </button>
        ) : null}
        <button
          type="button"
          onClick={() => close(true)}
          className="inline-flex min-h-[40px] items-center border border-ink px-4 font-mono text-[12px] font-semibold uppercase tracking-[0.06em] hover:bg-ink hover:text-paper"
        >
          {ios ? "Got it" : "Not now"}
        </button>
      </div>
    </div>
  );
}
