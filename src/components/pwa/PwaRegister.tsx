"use client";

import { useEffect } from "react";
import { consumeHandoff } from "@/lib/handoff";

/**
 * Registers the service worker on every page so the app is installable
 * (Chrome requires an active SW with a fetch handler) and the shell works offline.
 * Registration is idempotent; the push flow reuses the same registration.
 *
 * Also redeems a sign-in handoff code left by a browser tab, so a player who signed in
 * from an emailed link while the app was installed lands in the app already signed in.
 */
export function PwaRegister() {
  useEffect(() => {
    if (typeof window === "undefined") return;

    // Pick up a session handed over from a browser tab (no-op when there is none).
    consumeHandoff().catch(() => {});

    if (!("serviceWorker" in navigator)) return;
    if (window.location.protocol !== "https:" && window.location.hostname !== "localhost") return;
    const register = () => {
      navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => { /* install/push will retry */ });
    };
    if (document.readyState === "complete") register();
    else window.addEventListener("load", register, { once: true });
  }, []);
  return null;
}
