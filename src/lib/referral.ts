"use client";

import { memberFetch } from "@/lib/api-client";

const COOKIE = "edge_ref";

/** /?ref=CODE on any page → remember it for 30 days so it can be attached when the visitor signs up. */
export function captureReferral() {
  const code = new URLSearchParams(window.location.search).get("ref")?.trim().toUpperCase();
  if (code && /^[A-Z0-9]{4,16}$/.test(code)) {
    document.cookie = `${COOKIE}=${code}; Max-Age=${30 * 24 * 3600}; Path=/; SameSite=Lax`;
  }
}

export function pendingReferral(): string | null {
  const m = document.cookie.match(/(?:^|; )edge_ref=([A-Z0-9]{4,16})/);
  return m ? m[1] : null;
}

/** Called right after sign-in. Server decides (self / same email / already referred / already played are refused). */
export async function attachReferral() {
  const code = pendingReferral();
  if (!code) return;
  try {
    await memberFetch("/api/rewards/referral", { method: "POST", body: { code } });
  } catch { /* not attachable — ignore */ }
  document.cookie = `${COOKIE}=; Max-Age=0; Path=/`;
}
