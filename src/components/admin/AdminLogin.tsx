"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Field, TextInput } from "@/components/raster/Field";
import { Button } from "@/components/raster/Button";
import { supabase } from "@/lib/supabase";
import { nextFromUrl, rememberNext } from "@/lib/next";
import { syncAdminCookie } from "@/components/admin/AdminSession";

/** Same magic link as member sign-in. If already signed in, refresh the server cookie and continue. */
export function AdminLogin() {
  const [state, setState] = useState<"checking" | "idle" | "sending" | "sent">("checking");
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const target = () => {
    const n = nextFromUrl();
    return n && n.startsWith("/admin") && !n.startsWith("/admin/login") ? n : "/admin";
  };

  useEffect(() => {
    (async () => {
      const s = (await supabase()?.auth.getSession())?.data.session;
      if (s) {
        await syncAdminCookie(s.access_token);
        window.location.replace(target());
      } else setState("idle");
    })();
  }, []);

  async function send(e: FormEvent) {
    e.preventDefault();
    setError(null);
    const sb = supabase();
    if (!sb) return setError("Sign-in is not available.");
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setError("Enter a valid email address.");
    rememberNext(`/admin/login?next=${encodeURIComponent(target())}`);
    setState("sending");
    const { error: err } = await sb.auth.signInWithOtp({ email: email.trim(), options: { shouldCreateUser: false, emailRedirectTo: `${window.location.origin}/auth/callback` } });
    // Same message whether or not the address has an account.
    if (err && err.status === 429) { setState("idle"); return setError("Too many attempts. Try again in a minute."); }
    setState("sent");
  }

  if (state === "checking") return <p className="meta text-ink-muted">Checking your session…</p>;
  if (state === "sent")
    return (
      <div className="border-t border-ink pt-6">
        <h1 className="font-display text-[32px] font-medium leading-[1.1] tracking-[-0.03em]">Check your email</h1>
        <p className="mt-3 text-[15px] leading-6 text-ink-muted">If {email.trim()} has an account, a sign-in link is on its way.</p>
      </div>
    );
  return (
    <form onSubmit={send} className="border-t border-ink pt-6">
      <h1 className="font-display text-[32px] font-medium leading-[1.1] tracking-[-0.03em]">Sign in</h1>
      <p className="mt-3 mb-6 text-[15px] leading-6 text-ink-muted">We email you a sign-in link.</p>
      <Field label="Email" id="admin-email">
        <TextInput id="admin-email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
      </Field>
      {error ? <p className="mt-3 text-[13px] text-signal" role="alert">{error}</p> : null}
      <div className="mt-6"><Button type="submit" variant="signal" disabled={state === "sending"}>{state === "sending" ? "Sending…" : "Email me a link"}</Button></div>
    </form>
  );
}
