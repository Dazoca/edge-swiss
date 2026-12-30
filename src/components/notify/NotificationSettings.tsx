"use client";

import { useEffect, useState } from "react";
import { useMember } from "@/lib/member";
import { Switch } from "@/components/account/parts";
import { HIDE_KEY } from "@/lib/notify/activity";
import { currentSubscription, disablePush, enablePush, needsHomeScreen, pushSupported } from "@/lib/push/client";

/** /account/settings: push on/off + activity pop-ups on/off. */
export function NotificationSettings() {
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

  return (
    <div data-testid="notification-settings">
      <Switch label="On this phone or computer" testid="push-toggle" on={push === "on"} onClick={toggle} disabled={busy || push === "loading" || push === "ios" || push === "blocked" || push === "unsupported"}>
        Results, the free photo and closing times. One a day at most, plus results.
        {push === "ios" ? <b>On iPhone, tap Share, then Add to Home Screen. Open Edge Swiss from there and turn this on.</b> : null}
        {push === "blocked" ? <b>Your browser is blocking these. Allow notifications for this site first.</b> : null}
        {push === "unsupported" ? <b>This browser cannot show them.</b> : null}
      </Switch>
      <Switch label="Pop-ups on the site" testid="activity-toggle" on={activity} onClick={toggleActivity}>Small cards about recent entries and daily scores.</Switch>
    </div>
  );
}
