"use client";

import { memberFetch } from "@/lib/api-client";

export const ASK_KEY = "edge-push-ask";       // "dismissed:<iso>" | "done"
export const ENGAGED_KEY = "edge-engaged";
export const ENGAGED_EVENT = "edge:engaged";

/** Call after a locked pick, a daily play or a paid order: may trigger the soft push ask. */
export function engaged(kind: "pick" | "daily" | "order") {
  if (typeof window === "undefined") return;
  try { localStorage.setItem(ENGAGED_KEY, kind); } catch { /* ignore */ }
  window.dispatchEvent(new CustomEvent(ENGAGED_EVENT, { detail: kind }));
}

export function isIos(): boolean {
  if (typeof navigator === "undefined") return false;
  return /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
}
export function isStandalone(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia?.("(display-mode: standalone)").matches || (navigator as unknown as { standalone?: boolean }).standalone === true;
}
export function pushSupported(): boolean {
  return typeof window !== "undefined" && "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
}
/** iOS Safari only supports web push once the site is added to the home screen. */
export function needsHomeScreen(): boolean {
  return isIos() && !isStandalone();
}

function keyBytes(b64: string): Uint8Array {
  const pad = "=".repeat((4 - (b64.length % 4)) % 4);
  const raw = atob((b64 + pad).replace(/-/g, "+").replace(/_/g, "/"));
  const out = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
}

async function registration() {
  const existing = await navigator.serviceWorker.getRegistration("/");
  return existing ?? navigator.serviceWorker.register("/sw.js", { scope: "/" });
}

export async function currentSubscription(): Promise<PushSubscription | null> {
  if (!pushSupported()) return null;
  const reg = await navigator.serviceWorker.getRegistration("/");
  return (await reg?.pushManager.getSubscription()) ?? null;
}

/** Must be called from a user tap: asks permission, subscribes, stores on the server. */
export async function enablePush(): Promise<"on" | "denied" | "unsupported"> {
  if (!pushSupported()) return "unsupported";
  const key = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  if (!key) return "unsupported";
  const perm = await Notification.requestPermission();
  if (perm !== "granted") return "denied";
  const reg = await registration();
  await navigator.serviceWorker.ready;
  const sub = (await reg.pushManager.getSubscription()) ?? (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyBytes(key) as BufferSource }));
  await memberFetch("/api/push/subscribe", { method: "POST", body: { subscription: sub.toJSON() } });
  try { localStorage.setItem(ASK_KEY, "done"); } catch { /* ignore */ }
  return "on";
}

export async function disablePush() {
  const sub = await currentSubscription();
  if (sub) {
    await memberFetch("/api/push/subscribe", { method: "DELETE", body: { endpoint: sub.endpoint } }).catch(() => {});
    await sub.unsubscribe().catch(() => {});
  }
}
