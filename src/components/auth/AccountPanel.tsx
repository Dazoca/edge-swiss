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
import { useGame } from "@/lib/use-game";
import { AutoReveal, GameTiles, LevelMeter, LevelUpWatcher } from "@/components/game/GameBits";
import { AccuracyTrend, Activity, BestPick, PlayerCard, ReferralPanel, WalletCard } from "@/components/account/RewardsSections";
import { MyTarget } from "@/components/account/MyTarget";
import { AccountFrontDoor } from "@/components/account/AccountFrontDoor";
import { AccountEmpty } from "@/components/account/AccountEmpty";
import { WalletPlaceholder } from "@/components/account/WalletPlaceholder";

type Profile = { first_name: string; last_name: string; marketing_consent_at: string | null; created_at: string };

export function AccountPanel({ settingsOnly = false }: { settingsOnly?: boolean }) {
  const router = useRouter();
  const { member, ready, suspended } = useMember();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [first, setFirst] = useState("");
  const [last, setLast] = useState("");
  const [news, setNews] = useState(false);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  const [saving, setSaving] = useState(false);
  const { data: rewards } = useRewards();
  const game = useGame(rewards ?? null, !!member && !!rewards);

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
    if (suspended) {
      return (
        <div data-auth="out" data-auth-suspended="">
          <p className="max-w-[52ch] text-[17px] leading-[26px] text-ink-muted">{AUTH.suspended}</p>
        </div>
      );
    }
    return <AccountFrontDoor />;
  }

  const since = profile?.created_at
    ? new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "Africa/Johannesburg" }).format(new Date(profile.created_at))
    : "";
  const sinceShort = profile?.created_at
    ? new Intl.DateTimeFormat("en-GB", { month: "short", year: "numeric", timeZone: "Africa/Johannesburg" }).format(new Date(profile.created_at))
    : "";
  const holder = [profile?.first_name, profile?.last_name].filter(Boolean).join(" ");

  return (
    <div data-auth="in">
      {!settingsOnly ? (
        <>
          {/* Dashboard: DOM order = mobile priority (card, wallet, best pick, trend, activity, referral). */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-5">
            <PlayerCard r={rewards} first={profile?.first_name ?? ""} last={profile?.last_name ?? ""} since={sinceShort} className="lg:col-span-12" extra={<LevelMeter g={game} />} />
            <LevelUpWatcher g={game} uid={member.id} />
            <AutoReveal uid={member.id} />
            {rewards ? (
              <>
                <WalletCard r={rewards} holder={holder} className="lg:col-span-4" />
                <BestPick r={rewards} className="lg:col-span-7" />
                <MyTarget r={rewards} />
                <AccuracyTrend r={rewards} className="lg:col-span-5" />
                <Activity r={rewards} className="lg:col-span-7" />
                <ReferralPanel r={rewards} className="lg:col-span-5" />
                <GameTiles g={game} className="lg:col-span-12" />
              </>
            ) : (
              <WalletPlaceholder className="lg:col-span-4" />
            )}
          </div>
          {rewards && !rewards.stats.total_picks && rewards.balance === 0 ? <AccountEmpty /> : null}
          {rewards && rewards.stats.total_picks > 0 && rewards.stats.rounds.every((x) => !x.judged) && rewards.balance === 0 ? <AccountEmpty pending /> : null}

          {/* Who is signed in, and the way out — the settings form is its own page. */}
          <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-rule pt-6">
            <MetaLabel>Signed in as {member.email}</MetaLabel>
            <Button variant="ghost" onClick={signOut}>{AUTH.signOut}</Button>
          </div>
        </>
      ) : null}

      {/* Settings live on /account/settings — the dashboard is numbers-first. */}
      {settingsOnly ? (
      <section className="border-t border-rule pt-6" aria-labelledby="acc-settings">
        <div className="mb-8 flex flex-wrap items-baseline justify-between gap-4">
          <h2 id="acc-settings" className="font-display text-[22px] font-bold leading-tight tracking-[-0.01em]">{settingsOnly ? "Settings" : "Settings"}</h2>
          <div className="flex flex-wrap gap-3">
            {settingsOnly ? <Button href="/account" variant="ghost" size="md">← Your account</Button> : null}
            <Button href="/account/entries" variant="ghost" size="md">{AUTH.toEntries}</Button>
          </div>
        </div>
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <dl className="border-t border-rule">
              <div className="flex items-baseline justify-between gap-6 border-b border-rule py-3">
                <dt><MetaLabel>Email</MetaLabel></dt>
                <dd className="break-all text-right text-[15px]" data-auth-email>{member.email}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-6 border-b border-rule py-3">
                <dt><MetaLabel>Member since</MetaLabel></dt>
                <dd className="tabular text-[15px]">{since}</dd>
              </div>
            </dl>
            <p className="mt-6 max-w-[46ch] text-[13px] leading-[18px] text-ink-muted">{AUTH.idNote}</p>
          </div>
          <form className="space-y-6 lg:col-span-6 lg:col-start-7" onSubmit={save}>
            <div className="grid gap-6 sm:grid-cols-2">
              <Field label="First name" id="acc-first">
                <TextInput id="acc-first" autoComplete="given-name" value={first} onChange={(e) => setFirst(e.target.value)} />
              </Field>
              <Field label="Last name" id="acc-last">
                <TextInput id="acc-last" autoComplete="family-name" value={last} onChange={(e) => setLast(e.target.value)} />
              </Field>
            </div>
            <label htmlFor="acc-news" className="flex min-h-[44px] items-start gap-3 text-[15px] leading-[20px]">
              <input id="acc-news" type="checkbox" checked={news} onChange={(e) => setNews(e.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 accent-ink" />
              <span>{AUTH.news}</span>
            </label>
            {note ? (
              <p className={`text-[13px] font-medium leading-[18px] ${note.ok ? "text-ink" : "text-signal-ink"}`} role="status" data-auth-note>{note.text}</p>
            ) : null}
            <Button type="submit" variant="ink" disabled={saving}>{saving ? AUTH.saving : AUTH.save}</Button>
          </form>
        </div>
        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-rule pt-6">
          <MetaLabel>Signed in as {member.email}</MetaLabel>
          <Button variant="ghost" onClick={signOut}>{AUTH.signOut}</Button>
        </div>
      </section>
      ) : null}
    </div>
  );
}
