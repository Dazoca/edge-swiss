"use client";

import { useEffect } from "react";
import { supabase } from "@/lib/supabase";

async function sync(token: string | undefined) {
  if (!token) return;
  await fetch("/api/auth/admin-session", { method: "POST", headers: { Authorization: `Bearer ${token}` }, cache: "no-store" }).catch(() => null);
}

/** Keeps the HttpOnly admin cookie in step with the browser session (token refreshes every hour). */
export function AdminSessionKeeper() {
  useEffect(() => {
    const sb = supabase();
    if (!sb) return;
    const { data } = sb.auth.onAuthStateChange((event, session) => {
      if (event === "TOKEN_REFRESHED" || event === "SIGNED_IN") sync(session?.access_token);
      if (event === "SIGNED_OUT") window.location.assign("/admin/login");
    });
    return () => data.subscription.unsubscribe();
  }, []);
  return null;
}

export function SignOutButton() {
  async function out() {
    await fetch("/api/auth/admin-session", { method: "DELETE" }).catch(() => null);
    await supabase()?.auth.signOut();
    window.location.assign("/");
  }
  return (
    <button onClick={out} className="font-mono text-[10px] uppercase tracking-[0.08em] text-ink-muted hover:text-ink underline underline-offset-2">
      Sign out
    </button>
  );
}

export { sync as syncAdminCookie };
