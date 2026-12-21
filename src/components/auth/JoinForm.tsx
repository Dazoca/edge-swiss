"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { Field, TextInput } from "@/components/raster/Field";
import { Button } from "@/components/raster/Button";
import { supabase } from "@/lib/supabase";
import { isBannedError, useMember } from "@/lib/member";
import { nextFromUrl, rememberNext } from "@/lib/next";
import { AUTH, CTA } from "@/lib/copy";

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
      <div className="mt-10 border-t border-ink pt-6" data-auth="in">
        <p className="meta text-ink-muted">{AUTH.signedInAs}</p>
        <p className="mt-2 break-all font-display text-[28px] font-medium leading-[1.1] tracking-[-0.03em]">{member.email}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          {next ? <Button href={next} variant="signal">{AUTH.toPlay}</Button> : null}
          <Button href="/account" variant={next ? "ghost" : "signal"}>{AUTH.toAccount}</Button>
          {next ? null : <Button href="/prizes" variant="ghost">{AUTH.toPrizes}</Button>}
        </div>
      </div>
    );
  }

  if (state === "sent") {
    return (
      <div className="mt-10 border-t border-ink pt-6" role="status" data-auth="sent">
        <p className="meta text-ink-muted">{AUTH.sentLabel}</p>
        <p className="mt-2 font-display text-[28px] font-medium leading-[1.1] tracking-[-0.03em]">{AUTH.sentTitle}</p>
        <p className="mt-4 max-w-[52ch] text-[15px] leading-6 text-ink-muted">
          {AUTH.sentBody.replace("{email}", email.trim())}
        </p>
        <button type="button" className="edge-link meta mt-6 text-ink" onClick={() => setState("idle")}>
          {AUTH.otherEmail}
        </button>
      </div>
    );
  }

  return (
    <form className="mt-10 space-y-6" onSubmit={sendLink} noValidate>
      {suspended ? (
        <p className="border border-signal px-4 py-3 text-[15px] font-medium leading-[22px] text-signal-ink" role="alert" data-auth-suspended>{AUTH.suspended}</p>
      ) : null}
      {next ? (
        <p className="border border-ink px-4 py-3 text-[15px] font-medium leading-[22px]" data-gate-note>{AUTH.forPlay}</p>
      ) : null}
      <Field label="Email address" id="join-email" hint={AUTH.emailHint}>
        <TextInput
          id="join-email"
          type="email"
          name="email"
          autoComplete="email"
          inputMode="email"
          placeholder="you@example.co.za"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </Field>

      <label htmlFor="join-terms" className="flex items-start gap-3 text-[15px] leading-[20px]">
        <input
          id="join-terms"
          type="checkbox"
          checked={agreed}
          onChange={(e) => setAgreed(e.target.checked)}
          className="mt-0.5 h-5 w-5 shrink-0 accent-ink"
        />
        <span>{AUTH.agree}</span>
      </label>

      {error ? (
        <p className="text-[13px] font-medium leading-[18px] text-signal-ink" role="alert">{error}</p>
      ) : null}

      <div className="flex flex-wrap items-center gap-3">
        <Button variant="signal" type="submit" disabled={state === "sending"}>
          {state === "sending" ? AUTH.sending : CTA.join}
        </Button>
        {google ? (
          <Button variant="ghost" onClick={withGoogle}>{AUTH.google}</Button>
        ) : null}
      </div>

      <p className="text-[13px] leading-[18px] text-ink-muted">
        {AUTH.already} <Link href="/how-it-works" className="edge-link text-ink">{AUTH.howLink}</Link>
      </p>
    </form>
  );
}
