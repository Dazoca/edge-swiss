"use client";

import { useEffect, useState } from "react";
import { useMember } from "@/lib/member";
import { HIDE_KEY } from "@/lib/notify/activity";
import { currentSubscription, disablePush, enablePush, needsHomeScreen, pushSupported } from "@/lib/push/client";

/** /account: push on/off + activity pop-ups on/off. */
export function NotificationSettings({ brandName = "this site" }: { brandName?: string } = {}) {
  const { member } = useMember();
  const [push, setPush] = useState<"loading" | "on" | "off" | "blocked" | "unsupported" | "ios">("loading");
  const [busy, setBusy] = useState(false);
  const [activity, setActivity] = useState(true);

  useEffect(() => {
    try { setActivity(localStorage.getItem(HIDE_KEY) !== "1"); } catch { /* ignore */ }
    if (needsHomeScreen()) { setPush("ios"); return; }
    if (!pushSupported()) { setPush("unsupported"); return; }
    if (Notification.permission === "denied") { setPush("blocked"); return; }
    currentSubscription().then((s) => setPush(s && Notification.permission === "granted" ? "on" : "off")).catch(() => setPush("off"));
  }, []);

  if (!member) return null;
  const toggle = async () => {
    setBusy(true);
    try {
      if (push === "on") { await disablePush(); setPush("off"); }
      else { const r = await enablePush(); setPush(r === "on" ? "on" : r === "denied" ? (Notification.permission === "denied" ? "blocked" : "off") : "unsupported"); }
    } finally { setBusy(false); }
  };
  const toggleActivity = () => {
    const next = !activity;
    try { if (next) localStorage.removeItem(HIDE_KEY); else localStorage.setItem(HIDE_KEY, "1"); } catch { /* ignore */ }
    setActivity(next);
    window.dispatchEvent(new Event("edge:activity-pref"));
  };

  const Switch = ({ on, onClick, disabled, label, testid }: { on: boolean; onClick: () => void; disabled?: boolean; label: string; testid: string }) => (
    <button type="button" role="switch" aria-checked={on} aria-label={label} data-testid={testid} disabled={disabled} onClick={onClick}
      className={"relative inline-flex h-7 w-12 shrink-0 items-center border border-ink transition-colors disabled:opacity-40 " + (on ? "bg-ink" : "bg-paper")}>
      <span className={"inline-block h-5 w-5 transition-transform " + (on ? "translate-x-6 bg-lime" : "translate-x-0.5 bg-ink")} />
    </button>
  );

  return (
    <section aria-labelledby="notif-h" className="mx-auto mt-10 w-full max-w-[720px] border border-ink p-5" data-testid="notification-settings">
      <h2 id="notif-h" className="font-mono text-[12px] font-semibold uppercase tracking-[0.08em]">Notifications</h2>
      <div className="mt-4 flex items-start justify-between gap-4">
        <div>
          <p className="text-[15px] font-semibold">Push notifications</p>
          <p className="mt-1 text-[13px] text-ink-muted">Results, the daily challenge and round-closing reminders. Max one a day (results always come through).</p>
          {push === "ios" ? <p className="mt-2 text-[13px]">On iPhone: tap Share → <b>Add to Home Screen</b>, open {brandName} from there, then turn this on.</p> : null}
          {push === "blocked" ? <p className="mt-2 text-[13px]">Blocked in your browser settings. Allow notifications for this site to turn them on.</p> : null}
          {push === "unsupported" ? <p className="mt-2 text-[13px]">This browser doesn&apos;t support web push.</p> : null}
        </div>
        <Switch on={push === "on"} onClick={toggle} disabled={busy || push === "loading" || push === "ios" || push === "blocked" || push === "unsupported"} label="Push notifications" testid="push-toggle" />
      </div>
      <div className="mt-5 flex items-start justify-between gap-4 border-t border-ink/20 pt-4">
        <div>
          <p className="text-[15px] font-semibold">Activity pop-ups</p>
          <p className="mt-1 text-[13px] text-ink-muted">Small corner cards about real recent entries and daily scores.</p>
        </div>
        <Switch on={activity} onClick={toggleActivity} label="Activity pop-ups" testid="activity-toggle" />
      </div>
    </section>
  );
}
