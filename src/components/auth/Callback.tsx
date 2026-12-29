"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { EmailOtpType } from "@supabase/supabase-js";
import { Button } from "@/components/raster/Button";
import { supabase } from "@/lib/supabase";
import { takeNext } from "@/lib/next";
import { AUTH } from "@/lib/copy";
import { isBannedError, markSuspended } from "@/lib/member";
import { attachReferral } from "@/lib/referral";
import { offerHandoff, storeHandoff } from "@/lib/handoff";

/** Finishes sign-in: an email link arrives with token_hash, Google arrives with code. */
export function Callback() {
  const router = useRouter();
  const ran = useRef(false);
  const [failed, setFailed] = useState(false);
  const [banned, setBanned] = useState(false);

  useEffect(() => {
    if (ran.current) return;
    ran.current = true;
    (async () => {
      const sb = supabase();
      const q = new URLSearchParams(window.location.search);
      if (/banned/i.test(q.get("error_description") ?? "") || q.get("error_code") === "user_banned") { markSuspended(); setBanned(true); return setFailed(true); }
      if (!sb || q.get("error") || q.get("error_description")) return setFailed(true);
      const tokenHash = q.get("token_hash");
      const code = q.get("code");
      let ok = false;
      if (tokenHash) {
        const { error } = await sb.auth.verifyOtp({ token_hash: tokenHash, type: (q.get("type") as EmailOtpType) ?? "email" });
        ok = !error;
        if (isBannedError(error)) { markSuspended(); setBanned(true); }
      } else if (code) {
        const { error } = await sb.auth.exchangeCodeForSession(code);
        ok = !error;
        if (isBannedError(error)) { markSuspended(); setBanned(true); }
      } else {
        ok = Boolean((await sb.auth.getSession()).data.session);
      }
      if (ok) {
        const uid = (await sb.auth.getUser()).data.user?.id;
        const { data: row } = uid ? await sb.from("users").select("suspended_at").eq("id", uid).maybeSingle() : { data: null };
        if (row?.suspended_at) { markSuspended(); await sb.auth.signOut(); setBanned(true); return setFailed(true); }
      }
      if (ok) await attachReferral();
      // Signing in from a link that opened in the browser: leave a one-time code so the
      // installed app can pick up this session when the player opens it.
      if (ok) {
        const code = await offerHandoff().catch(() => null);
        if (code) storeHandoff(code);
      }
      if (ok) router.replace(takeNext() ?? "/account");
      else setFailed(true);
    })();
  }, [router]);

  if (!failed) {
    return <p className="meta text-ink-muted" role="status" data-auth="working">{AUTH.working}</p>;
  }
  return (
    <div data-auth="failed">
      <p className="max-w-[52ch] text-[17px] leading-[26px] text-ink-muted" data-auth-suspended={banned ? "" : undefined}>{banned ? AUTH.suspended : AUTH.linkFailed}</p>
      {banned ? null : (
        <div className="mt-8">
          <Button href="/join" variant="signal">{AUTH.newLink}</Button>
        </div>
      )}
    </div>
  );
}
