"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { NotificationSettings } from "@/components/notify/NotificationSettings";
import { AUTH } from "@/lib/copy";
import { useMember } from "@/lib/member";
import { useProfile, useTickets } from "@/lib/use-account";
import { AccountTabs, Card, Switch } from "./parts";
import { inPlay, Loading, Suspended, useSignOut } from "./Overview";
import { Title } from "./Tickets";

export function Settings() {
  const { member, ready, suspended } = useMember(), { profile, save } = useProfile(member), { tickets } = useTickets(member), out = useSignOut();
  const [first, setFirst] = useState(""), [last, setLast] = useState(""), [busy, setBusy] = useState(false), [note, setNote] = useState<{ ok: boolean; text: string } | null>(null), [mail, setMail] = useState(false), [mailNote, setMailNote] = useState("");
  const since = profile?.created_at ? new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "Africa/Johannesburg" }).format(new Date(profile.created_at)) : "";
  const loaded = !!profile;
  useEffect(() => { if (loaded) { setFirst(profile!.first_name ?? ""); setLast(profile!.last_name ?? ""); setMail(!!profile!.marketing_consent_at); } /* only when it first arrives */ }, [loaded]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!ready) return <Loading />;
  if (!member) return suspended ? <Suspended /> : <><Title a="Your" b="settings" note="Sign in to change your details." /><Link href="/join?next=/account/settings" className="ax-btn">Sign in</Link></>;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true); setNote(null);
    const ok = await save({ first_name: first.trim(), last_name: last.trim() });
    setBusy(false);
    setNote({ ok, text: ok ? AUTH.saved : AUTH.saveFailed });
  };
  const toggleMail = async () => {
    const next = !mail;
    setMail(next); setMailNote("");
    if (!(await save({ marketing_consent_at: next ? new Date().toISOString() : null }))) { setMail(!next); setMailNote("That did not save. Try again."); }
  };
  return (
    <div data-auth="in">
      <AccountTabs current="/account/settings" tickets={(tickets ?? []).filter(inPlay).length} />
      <Title a="Your" b="settings" />
      <div className="ax-gd">
        <Card span={7} title="Your details">
          <form onSubmit={submit} className="ax-form">
            <div className="ax-two">
              <label className="ax-fd" htmlFor="acc-first">First name<input id="acc-first" autoComplete="given-name" maxLength={60} value={first} onChange={(e) => setFirst(e.target.value)} /></label>
              <label className="ax-fd" htmlFor="acc-last">Last name<input id="acc-last" autoComplete="family-name" maxLength={60} value={last} onChange={(e) => setLast(e.target.value)} /></label>
            </div>
            <p>You sign in with <b className="ax-em" data-auth-email>{member.email}</b>{since ? `. A member since ${since}.` : ""}</p>
            <p className="ax-mu">If you win, we check your South African ID and phone number before we hand over the prize. You do not need them to play.</p>
            <div className="ax-rw ax-sp"><button type="submit" className="ax-btn" disabled={busy || !loaded}>{busy ? AUTH.saving : AUTH.save}</button>{note ? <p role="status" data-auth-note data-bad={note.ok ? undefined : ""}>{note.text}</p> : null}</div>
          </form>
        </Card>
        <Card span={5} title="What we send you" className="ax-send">
          <span id="send" className="ax-anchor" />
          <NotificationSettings />
          <Switch label="By email" on={mail} disabled={!loaded} onClick={toggleMail}>New prizes and published results. {mailNote ? <b role="alert">{mailNote}</b> : null}</Switch>
        </Card>
        <Card span={7} tone="li" title="Take a break when you want to">
          <p className="ax-lead">Email us to set a limit on what you spend, or to pause your account. 18+ only. South African residents. Play responsibly.</p>
          <div className="ax-rw ax-sp"><Link href="/responsible-play" className="ax-btn">Limits and time out</Link></div>
        </Card>
        <Card span={5} title="Leaving?" note="You can sign back in any time with an email link.">
          <div className="ax-rw ax-sp"><button type="button" className="ax-btn ax-gh" onClick={out}>{AUTH.signOut}</button></div>
        </Card>
      </div>
    </div>
  );
}
