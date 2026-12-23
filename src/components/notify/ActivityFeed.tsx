"use client";

import { useEffect, useRef, useState } from "react";
import { FIXTURE, GAP_MS, HIDE_KEY, MAX_PER_SESSION, usableEvents, type ActivityEvent } from "@/lib/notify/activity";

const COUNT_KEY = "edge-activity-count";
const SHOW_MS = 7000;

/** Real activity only. Shows nothing with < 3 events in 7 days. Max 1 per 45s, ~4 per session. */
export function ActivityFeed({ quiet }: { quiet: boolean }) {
  const [items, setItems] = useState<{ text: string; when: string }[]>([]);
  const [cur, setCur] = useState<{ text: string; when: string } | null>(null);
  const [hidden, setHidden] = useState(true);
  const idx = useRef(0);

  useEffect(() => {
    try { setHidden(localStorage.getItem(HIDE_KEY) === "1"); } catch { /* ignore */ }
    const onToggle = () => { try { setHidden(localStorage.getItem(HIDE_KEY) === "1"); } catch { /* ignore */ } };
    window.addEventListener("edge:activity-pref", onToggle);
    return () => window.removeEventListener("edge:activity-pref", onToggle);
  }, []);

  useEffect(() => {
    if (hidden) return;
    let live = true;
    // Forced fixture: local rendering only, never on a deployed host.
    const fixture = location.hostname === "localhost" && new URLSearchParams(location.search).has("activityFixture");
    const load = fixture ? Promise.resolve({ events: FIXTURE, today: new Date().toISOString().slice(0, 10) })
      : fetch("/api/activity").then((r) => r.json() as Promise<{ events: ActivityEvent[]; today: string }>);
    load.then((d) => { if (live) setItems(usableEvents(d.events ?? [], Date.now(), d.today)); }).catch(() => {});
    return () => { live = false; };
  }, [hidden]);

  useEffect(() => {
    if (hidden || quiet || !items.length) { setCur(null); return; }
    let timer = 0, hideTimer = 0;
    const shown = () => { try { return Number(sessionStorage.getItem(COUNT_KEY) ?? "0"); } catch { return MAX_PER_SESSION; } };
    const next = () => {
      if (shown() >= MAX_PER_SESSION) return;
      setCur(items[idx.current % items.length]);
      idx.current++;
      try { sessionStorage.setItem(COUNT_KEY, String(shown() + 1)); } catch { /* ignore */ }
      hideTimer = window.setTimeout(() => setCur(null), SHOW_MS);
      timer = window.setTimeout(next, GAP_MS);
    };
    timer = window.setTimeout(next, 8000);
    return () => { window.clearTimeout(timer); window.clearTimeout(hideTimer); };
  }, [items, hidden, quiet]);

  const hide = () => {
    try { localStorage.setItem(HIDE_KEY, "1"); } catch { /* ignore */ }
    setHidden(true); setCur(null);
  };

  return (
    <div aria-live="polite" aria-atomic="true" className="pointer-events-none fixed bottom-4 left-4 z-[55] max-w-[320px]">
      {cur && !hidden && !quiet ? (
        <div data-testid="activity-card" className="pointer-events-auto bg-ink px-4 py-3 text-[13px] text-on-frame shadow-lg motion-safe:animate-[fadein_.3s_ease-out]">
          <div className="flex items-start gap-3">
            <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-lime" aria-hidden="true" />
            <div className="min-w-0">
              <p className="leading-snug">{cur.text}</p>
              <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.08em] opacity-60">{cur.when}</p>
            </div>
          </div>
          <button type="button" onClick={hide} className="mt-2 font-mono text-[11px] uppercase tracking-[0.08em] underline opacity-70 hover:opacity-100">Hide activity</button>
        </div>
      ) : null}
    </div>
  );
}
