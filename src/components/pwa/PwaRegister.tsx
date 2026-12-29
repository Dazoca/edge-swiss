"use client";

import { useEffect } from "react";

/**
 * Registers the service worker on every page so the app is installable
 * (Chrome requires an active SW with a fetch handler) and the shell works offline.
 * Registration is idempotent; the push flow reuses the same registration.
 */
export function PwaRegister() {
  useEffect(() => {
    if (typeof window === "undefined") return;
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
