"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Field, TextInput } from "@/components/raster/Field";
import { Button } from "@/components/raster/Button";
import { MetaLabel } from "@/components/raster/MetaLabel";
import { supabase } from "@/lib/supabase";
import { useMember } from "@/lib/member";
import { AUTH } from "@/lib/copy";
import { useRewards } from "@/lib/use-rewards";
import { AccuracyTrend, BestPick, PointsPanel, ReferralPanel, StatsHero } from "@/components/account/RewardsSections";

type Profile = { first_name: string; last_name: string; marketing_consent_at: string | null; created_at: string };

export function AccountPanel() {
  const router = useRouter();
  const { member, ready, suspended } = useMember();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [first, setFirst] = useState("");
  const [last, setLast] = useState("");
  const [news, setNews] = useState(false);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  const [saving, setSaving] = useState(false);
  const { data: rewards } = useRewards();

  useEffect(() => {
    if (!ready || !member) return;
    supabase()
      ?.from("users")
      .select("first_name,last_name,marketing_consent_at,created_at")
      .eq("id", member.id)
      .maybeSingle()
      .then(({ data }) => {
        if (!data) return;
        setProfile(data as Profile);
        setFirst(data.first_name ?? "");
        setLast(data.last_name ?? "");
        setNews(Boolean(data.marketing_consent_at));
      });
  }, [ready, member]);

  async function save(e: FormEvent) {
    e.preventDefault();
    const sb = supabase();
    if (!sb || !member) return;
    setSaving(true);
    setNote(null);
    const { data, error } = await sb
      .from("users")
      .update({
        first_name: first.trim(),
        last_name: last.trim(),
        marketing_consent_at: news ? profile?.marketing_consent_at ?? new Date().toISOString() : null,
      })
      .eq("id", member.id)
      .select("first_name,last_name,marketing_consent_at,created_at")
      .maybeSingle();
    setSaving(false);
    if (error || !data) return setNote({ ok: false, text: AUTH.saveFailed });
    setProfile(data as Profile);
    setNote({ ok: true, text: AUTH.saved });
  }

  async function signOut() {
    await supabase()?.auth.signOut();
    router.replace("/");
  }

  if (!ready) return <p className="meta text-ink-muted" role="status">{AUTH.working}</p>;

  if (!member) {
    return (
      <div data-auth="out">
        <p className="max-w-[52ch] text-[17px] leading-[26px] text-ink-muted" data-auth-suspended={suspended ? "" : undefined}>{suspended ? AUTH.suspended : AUTH.signedOut}</p>
        <div className="mt-8">
          <Button href="/join" variant="signal">{AUTH.newLink}</Button>
        </div>
      </div>
    );
  }

  const since = profile?.created_at
    ? new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "Africa/Johannesburg" }).format(new Date(profile.created_at))
    : "";

  return (
    <div data-auth="in">
      <StatsHero r={rewards} name={profile?.first_name ?? ""} />
      {rewards ? (
        <>
          <PointsPanel r={rewards} />
          <ReferralPanel r={rewards} />
          <BestPick r={rewards} />
          <AccuracyTrend r={rewards} />
        </>
      ) : null}
      <section className="mt-12 border-t border-rule pt-6">
        <h2 className="mb-6 flex items-baseline gap-3 font-display text-[22px] font-bold leading-tight tracking-[-0.01em]">
          <span className="font-mono text-[11px] font-medium text-ink-faint">06</span>
          {AUTH.accountTurn}
        </h2>
    <div className="grid-12">
      <div className="col-span-4 md:col-span-6 lg:col-span-6">
        <dl className="border-t border-ink">
          <div className="flex items-baseline justify-between gap-6 border-b border-rule py-4">
            <dt><MetaLabel>Email</MetaLabel></dt>
            <dd className="break-all text-right text-[15px]" data-auth-email>{member.email}</dd>
          </div>
          <div className="flex items-baseline justify-between gap-6 border-b border-rule py-4">
            <dt><MetaLabel>Member since</MetaLabel></dt>
            <dd className="tabular text-[15px]">{since}</dd>
          </div>
        </dl>

        <form className="mt-10 space-y-6" onSubmit={save}>
          <div className="grid gap-6 sm:grid-cols-2">
            <Field label="First name" id="acc-first">
              <TextInput id="acc-first" autoComplete="given-name" value={first} onChange={(e) => setFirst(e.target.value)} />
            </Field>
            <Field label="Last name" id="acc-last">
              <TextInput id="acc-last" autoComplete="family-name" value={last} onChange={(e) => setLast(e.target.value)} />
            </Field>
          </div>
          <label htmlFor="acc-news" className="flex items-start gap-3 text-[15px] leading-[20px]">
            <input id="acc-news" type="checkbox" checked={news} onChange={(e) => setNews(e.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 accent-ink" />
            <span>{AUTH.news}</span>
          </label>
          {note ? (
            <p className={`text-[13px] font-medium leading-[18px] ${note.ok ? "text-ink" : "text-signal-ink"}`} role="status" data-auth-note>{note.text}</p>
          ) : null}
          <div className="flex flex-wrap gap-3">
            <Button type="submit" disabled={saving}>{saving ? AUTH.saving : AUTH.save}</Button>
          </div>
        </form>
      </div>

      <div className="col-span-4 mt-14 md:col-span-6 lg:col-span-5 lg:col-start-8 lg:mt-0">
        <div className="border-t border-ink pt-4">
          <MetaLabel>Next</MetaLabel>
          <div className="mt-6 flex flex-col items-start gap-3">
            <Button href="/prizes" variant="signal">{AUTH.toPrizes}</Button>
            <Button href="/account/entries" variant="ghost">{AUTH.toEntries}</Button>
          </div>
          <p className="mt-8 max-w-[46ch] text-[13px] leading-[18px] text-ink-muted">{AUTH.idNote}</p>
        </div>
      </div>
    </div>
      </section>
      <div className="mt-12 flex items-center justify-between gap-4 border-t border-rule pt-6">
        <MetaLabel>Signed in as {member.email}</MetaLabel>
        <Button variant="ghost" size="sm" onClick={signOut}>{AUTH.signOut}</Button>
      </div>
    </div>
  );
}
