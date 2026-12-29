"use client";

import { supabase } from "@/lib/supabase";
import { isStandalone } from "@/lib/push/client";

const KEY = "edge-handoff-code";

/**
 * On Android and iOS the emailed sign-in link opens in the browser, not the installed app.
 * The browser tab completes sign-in, then mints a one-time code; the installed app picks
 * that code up on launch and redeems it for its own session.
 *
 * Only the browser tab (not the app) mints: if you are already in standalone there is
 * nothing to hand off.
 */
export async function offerHandoff(): Promise<string | null> {
  if (isStandalone()) return null;
  const sb = supabase();
  if (!sb) return null;
  const { data } = await sb.auth.getSession();
  const token = data.session?.access_token;
  if (!token) return null;
  try {
    const res = await fetch("/api/auth/handoff", { method: "POST", headers: { authorization: "Bearer " + token } });
    if (!res.ok) return null;
    const body = (await res.json()) as { code?: string };
    return body.code ?? null;
  } catch {
    return null;
  }
}

/** Remember the code so the app can redeem it on its next launch. */
export function storeHandoff(code: string) {
  try { localStorage.setItem(KEY, code); } catch { /* ignore */ }
}

function readHandoff(): string | null {
  try { return localStorage.getItem(KEY); } catch { return null; }
}

function clearHandoff() {
  try { localStorage.removeItem(KEY); } catch { /* ignore */ }
}

/**
 * Called on app start: if a browser tab left a code behind, redeem it for a session.
 * Returns true when a session was restored.
 */
export async function consumeHandoff(): Promise<boolean> {
  if (typeof window === "undefined") return false;
  const code = readHandoff();
  if (!code) return false;
  const sb = supabase();
  if (!sb) return false;
  try {
    const res = await fetch("/api/auth/handoff/redeem", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ code }),
    });
    if (!res.ok) { clearHandoff(); return false; }
    const body = (await res.json()) as { token_hash?: string };
    if (!body.token_hash) { clearHandoff(); return false; }
    const { error } = await sb.auth.verifyOtp({ token_hash: body.token_hash, type: "magiclink" });
    clearHandoff();
    return !error;
  } catch {
    return false;
  }
}
