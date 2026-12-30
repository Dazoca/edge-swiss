"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { supabase } from "@/lib/supabase";
import { isBannedError, useMember } from "@/lib/member";
import { nextFromUrl, rememberNext } from "@/lib/next";
import { AUTH } from "@/lib/copy";

type State = "idle" | "sending" | "sent";

export function JoinForm({ google }: { google: boolean }) {
  const { member, ready, suspended } = useMember();
  const [email, setEmail] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [state, setState] = useState<State>("idle");
  const [error, setError] = useState<string | null>(null);
  const [next, setNext] = useState<string | null>(null);

  useEffect(() => setNext(nextFromUrl()), []);

  const callback = () => `${window.location.origin}/auth/callback`;

  async function sendLink(e: FormEvent) {
    e.preventDefault();
    setError(null);
    const sb = supabase();
    if (!sb) return setError(AUTH.notConnected);
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setError(AUTH.badEmail);
    if (!agreed) return setError(AUTH.mustAgree);
    rememberNext(next);
    setState("sending");
    const { error: err } = await sb.auth.signInWithOtp({
      email: email.trim(),
      options: { emailRedirectTo: callback(), data: { accepted_rules_at: new Date().toISOString() } },
    });
    if (err) {
      setState("idle");
      return setError(isBannedError(err) ? AUTH.suspended : err.status === 429 ? AUTH.tooMany : AUTH.sendFailed);
    }
    setState("sent");
  }

  async function withGoogle() {
    setError(null);
    const sb = supabase();
    if (!sb) return setError(AUTH.notConnected);
    if (!agreed) return setError(AUTH.mustAgree);
    rememberNext(next);
    const { error: err } = await sb.auth.signInWithOAuth({ provider: "google", options: { redirectTo: callback() } });
    if (err) setError(AUTH.googleFailed);
  }

  if (ready && member) {
    return (
      <div className="ax-join" data-auth="in">
        <p>{AUTH.signedInAs} <b className="ax-em">{member.email}</b></p>
        <div className="ax-rw"><Link href={next ?? "/account"} className="ax-btn ax-lm">{next ? "Continue" : "Open your account"}</Link>{next ? null : <Link href="/prizes" className="ax-lk">See the prizes</Link>}</div>
      </div>
    );
  }

  if (state === "sent") {
    return (
      <div className="ax-join" role="status" data-auth="sent">
        <h2>{AUTH.sentTitle}</h2>
        <p>{AUTH.sentBody.replace("{email}", email.trim())}</p>
        <button type="button" className="ax-lk" onClick={() => setState("idle")}>{AUTH.otherEmail}</button>
      </div>
    );
  }

  return (
    <form className="ax-join" onSubmit={sendLink} noValidate>
      {suspended ? <p className="ax-warn" role="alert" data-auth-suspended>{AUTH.suspended}</p> : null}
      {next?.startsWith("/play") ? <p className="ax-warn" data-gate-note>{AUTH.forPlay}</p> : null}
      <label className="ax-fd" htmlFor="join-email">Your email<input id="join-email" type="email" name="email" autoComplete="email" inputMode="email" placeholder="you@example.co.za" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
      <label className="ax-ck" htmlFor="join-terms"><input id="join-terms" type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} /><span>I am 18 or older, I live in South Africa and I accept the <Link href="/terms">rules</Link> and <Link href="/legal/privacy">privacy notice</Link>.</span></label>
      {error ? <p className="ax-warn" role="alert">{error}</p> : null}
      <button type="submit" className="ax-btn ax-lm" disabled={state === "sending"}>{state === "sending" ? AUTH.sending : "Email me a sign-in link"}</button>
      {google ? <button type="button" className="ax-btn ax-gh" onClick={withGoogle}>Continue with Google</button> : null}
      <p className="ax-small">New here? The same link opens your free account.</p>
    </form>
  );
}
