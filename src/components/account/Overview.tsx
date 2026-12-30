"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CountUp } from "@/components/motion/CountUp";
import { TimeLeft } from "@/components/raster/TimeLeft";
import { PrizeArt } from "@/components/prizes/PrizeArt";
import { ShareButton } from "@/components/results/ShareButton";
import { ResultRevealDialog } from "@/components/results/ResultRevealDialog";
import { gameImageUrl, LevelUpWatcher } from "@/components/game/GameBits";
import { columnFloor, judgedRounds, milestone, overallAccuracy, playWeek, pointsFromRound, pointsHistory, roundName } from "@/lib/account";
import { accuracyPercent, pointsValueCents } from "@/lib/rewards";
import { AUTH } from "@/lib/copy";
import { supabase } from "@/lib/supabase";
import type { PlayRow } from "@/lib/data/rows";
import { shortName } from "@/lib/home-prizes";
import { useAccount, useLatestResult, useProfile, useTickets, type Latest, type MyTicket } from "@/lib/use-account";
import type { MyRewards } from "@/lib/use-rewards";
import type { MyGame } from "@/lib/use-game";
import { rand } from "@/lib/utils";
import { worldOf } from "@/lib/worlds";
import { AccountTabs, Card, DotRow, DotTarget, LevelDots } from "./parts";
import { FrontDoor } from "./FrontDoor";

export type OpenRound = { number: string; closesAt: string; live: boolean } | null;
const count = (n: number) => n.toLocaleString("en-ZA").replace(/[\u00a0\u202f ]/g, ",");
const cents = (c: number) => rand(c).replace(/\.00$/, "");
export const inPlay = (t: MyTicket) => !t.voided && !!t.competitions && ["live", "closed", "judging", "verifying"].includes(t.competitions.status);
export const closing = (iso: string) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Africa/Johannesburg" }).format(new Date(iso)).replace(" at ", ", ");

export function Suspended() { return <section className="ax-c ax-w12" data-auth-suspended=""><p className="ax-lead">{AUTH.suspended}</p></section>; }
export function Loading() { return <div className="ax-gd"><section className="ax-c ax-aq ax-w12 ax-pc" role="status" aria-label="Loading your account"><LevelDots value={0} label="Loading" /></section></div>; }

export function Overview({ rows, round, google }: { rows: PlayRow[]; round: OpenRound; google: boolean }) {
  const { member, ready, suspended, rewards, loading, game } = useAccount();
  const { profile } = useProfile(member), { tickets } = useTickets(member), result = useLatestResult(member);
  const [photo, setPhoto] = useState<"" | "latest" | "best">("");
  const [opened, setOpened] = useState(false);
  const shut = useCallback(() => setPhoto(""), []);
  if (!ready) return <Loading />;
  if (!member) return suspended ? <Suspended /> : <FrontDoor google={google} title={["Keep every", "pick"]} />;
  if (loading && !rewards) return <><AccountTabs current="/account" /><Loading /></>;

  const mine = (tickets ?? []).filter(inPlay), hide = result.latest && !result.seen ? result.latest.competition_id : null;
  /* until you open a new result, the rest of the page does not give it away */
  const rounds = (rewards?.stats.rounds ?? []).map((x) => (x.competition_id === hide ? { ...x, judged: false } : x)), judged = judgedRounds(rounds);
  const picks = rewards?.stats.total_picks ?? 0, acc = overallAccuracy(rounds), best = judged.length ? Math.min(...judged.map((x) => Number(x.best_distance))) : null;
  const showResult = result.latest && (!result.seen || opened), fresh = !picks && !mine.length;
  const name = profile?.first_name?.trim() || "Player", streak = rewards?.stats.streak ?? 0;
  const level = game?.level, stats: [string, string][] = [
    ...(acc != null ? [[`${acc.toFixed(1)}%`, "Accuracy"] as [string, string]] : []), ...(best != null ? [[`${best.toFixed(1)} px`, "Closest pick"] as [string, string]] : []),
    ...(judged.length ? [[String(judged.length), judged.length === 1 ? "Round judged" : "Rounds judged"] as [string, string]] : []), ...(picks ? [[count(picks), picks === 1 ? "Pick" : "Picks"] as [string, string]] : []),
  ];
  const b = rewards?.best, show = photo === "latest" ? result.latest : photo === "best" && b ? { ...b, competition_id: b.id } : null;
  const third = streak > 0 && !fresh ? 4 : 6;

  return (
    <div data-auth="in">
      <AccountTabs current="/account" tickets={mine.length} />
      <LevelUpWatcher g={game} uid={member.id} />
      <div className="ax-gd">
        {showResult && result.latest ? <Result l={result.latest} r={rewards} open={result.seen} onOpen={() => { setOpened(true); result.open(); }} onPhoto={() => setPhoto("latest")} /> : null}

        <section className="ax-c ax-aq ax-w12 ax-pc" aria-label="Your player card">
          <div className="ax-hd"><p>{fresh ? "Welcome" : "Welcome back"}</p>{stats.length ? <dl>{stats.map(([v, k]) => <div key={k}><dt>{k}</dt><dd className="score">{v}</dd></div>)}</dl> : null}</div>
          <h1 style={{ ["--l" as string]: Math.max(5, name.length) }}>{name}</h1>
          <LevelDots value={level?.progress ?? 0} label={level?.next ? `Progress to ${level.next.name}` : "Your level"} />
          <div className="ax-lv"><span>{level?.name ?? "Rookie"}</span><span className="tabular">{level && !level.next ? "Top level" : level && level.xp > 0 ? `${level.toNext} XP to ${level.next!.name}` : "Play to fill the dots"}</span></div>
          <p className="ax-fine">Levels come from skill and taking part, never from what you spend.</p>
        </section>

        {mine.length ? <InPlay rows={rows} tickets={mine} /> : <Pick rows={rows} round={round} fresh={fresh} />}
        {fresh ? (
          <Card span={5} tone="te" className="ax-tg" title="Or have a free go" note="One photo a day, the same for everyone. You see how far you were from the ball straight away.">
            <DotTarget picks={[]} title="A target with the ball in the middle" />
            <div className="ax-rw ax-sp"><Link href="/free-play#daily" className="ax-btn">{game?.playedToday ? "See today’s photo" : "Play today’s photo"}</Link></div>
          </Card>
        ) : rewards ? <Points r={rewards} /> : <Card span={5} tone="li" title="Points"><p className="ax-lead" style={{ marginTop: 14 }}>We could not load your points. They are safe. Refresh the page to try again.</p></Card>}

        {judged.length ? (
          <>
            <Card span={5} tone="bl" className="ax-tg" title="Your closest picks" note={judged.length === 1 ? "Your best pick in the round that was judged" : `Your best pick in each of ${judged.length > 12 ? "your last 12" : judged.length} judged rounds`}>
              <DotTarget picks={judged.slice(-12).map((x) => { const px = Number(x.best_distance); return px === best ? { px, me: true, label: `${px.toFixed(1)} px` } : { px }; })} title={`Your closest pick was ${best!.toFixed(1)} pixels from the ball.`} />
              {b?.image && !hide ? <div className="ax-rw ax-sp"><button type="button" className="ax-btn ax-lm" onClick={() => setPhoto("best")}>See your best pick</button></div> : null}
            </Card>
            <Accuracy rounds={rounds} acc={acc} />
          </>
        ) : null}

        {!fresh ? <Daily g={game} span={third} /> : null}
        {rewards?.referral.code ? <Invite r={rewards} span={fresh ? 7 : third} /> : null}
        {third === 4 ? <Card span={4} title="Rounds in a row" className="ax-last"><p className="ax-huge score">{streak}</p><DotRow n={Math.min(streak, 12)} /><p className="ax-sp">Playing rounds in a row earns extra points.</p></Card> : null}

        {!fresh && rewards ? <History r={rewards} /> : null}
        <Details name={[profile?.first_name, profile?.last_name].filter(Boolean).join(" ")} email={member.email ?? ""} span={rewards ? 5 : 6} />
      </div>
      {show?.image ? <ResultRevealDialog autoOpen hideButton title={photo === "best" ? "Your best pick" : `${roundName(show.round)} is judged`} onClosed={shut}
        data={{ image: gameImageUrl(show.image), w: show.w ?? 3200, h: show.h ?? 2133, pick: { x: show.x, y: show.y }, centre: { x: show.jx, y: show.jy }, distance: show.distance, accuracy: accuracyPercent(show.distance, rewards?.settings.accuracyReferencePx ?? 800), label: "Your best pick", ticket: show.number }} /> : null}
    </div>
  );
}

function Result({ l, r, open, onOpen, onPhoto }: { l: Latest; r: MyRewards | null; open: boolean; onOpen: () => void; onPhoto: () => void }) {
  const round = roundName(l.round), pts = r ? pointsFromRound(r, l.competition_id) : 0, rank = r?.settings.showRank && r.rank?.round === l.round && r.rank.players > 1 ? r.rank : null;
  return (
    <section className="ax-c ax-bl ax-w12 ax-res" aria-label={`${round} result`} data-open={open ? "" : undefined}>
      <div>
        {open ? (
          <>
            <p className="ax-k">{round}, your closest pick</p>
            <p className="ax-big score"><CountUp value={l.distance} decimals={1} /> px</p>
            <p className="ax-lead" role="status">from the ball.{rank ? ` That is inside the closest ${rank.top_percent}% of players in this round.` : ""}{pts > 0 ? ` You earned ${count(pts)} points.` : ""}</p>
            <div className="ax-rw">{l.image ? <button type="button" className="ax-btn ax-lm" onClick={onPhoto}>See it on the photo</button> : null}<ShareButton result={{ distance: l.distance, title: `${round}, my closest pick` }} /><Link href="/winners" className="ax-lk">Full result</Link></div>
          </>
        ) : (
          <>
            <p className="ax-k">{round} has been judged</p>
            <p className="ax-big">Where was the ball?</p>
            <button type="button" className="ax-btn ax-lm" onClick={onOpen}>Show my result</button>
          </>
        )}
      </div>
      <DotTarget picks={open ? [{ px: l.distance, me: true, label: "Your pick" }] : []} hidden={!open} title={open ? `Your pick, ${l.distance.toFixed(1)} pixels from the ball` : "Your result is ready"} />
    </section>
  );
}

function InPlay({ rows, tickets }: { rows: PlayRow[]; tickets: MyTicket[] }) {
  const c = tickets[0].competitions!, now = tickets.filter((t) => t.competitions!.number === c.number), slugs = [...new Set(now.map((t) => t.prizes?.slug ?? ""))];
  const [days, setDays] = useState(0);
  useEffect(() => setDays(Math.max(0, Math.floor((Date.parse(c.closes_at) - Date.now()) / 86_400_000))), [c.closes_at]);
  const live = c.status === "live", all = tickets.length;
  return (
    <Card span={7} title="In play" note={`${all} ${all === 1 ? "ticket" : "tickets"}, ${all === 1 ? "your pick is" : "all picks"} locked`} aside={live ? <p>Closes {closing(c.closes_at)}</p> : <p>{roundName(c.number)}</p>}>
      <ul className="ax-tk">
        {slugs.slice(0, 4).map((slug) => {
          const row = rows.find((r) => r.prizeSlug === slug), q = now.filter((t) => (t.prizes?.slug ?? "") === slug), name = row ? shortName(row) : [q[0].prizes?.brand, q[0].prizes?.model].filter(Boolean).join(" ") || "Prize";
          return <li key={slug} data-world={row ? worldOf(rows, row.slug) : "teal"}><div className="ax-pic"><PrizeArt photo={row?.photo} alt="" word="" sizes="140px" /></div><div><h3>{name}</h3><p>{q.length} {q.length === 1 ? "ticket" : "tickets"}</p></div>{q.length <= 10 ? <DotRow n={q.length} /> : null}</li>;
        })}
      </ul>
      {live ? <>{days ? <div className="ax-days" aria-hidden="true">{Array.from({ length: Math.min(days, 31) }, (_, i) => <i key={i} />)}</div> : null}<p className="ax-left"><b><TimeLeft to={c.closes_at} />.</b> Then five judges mark the ball.</p></> : <p className="ax-left"><b>The round is closed.</b> Five judges are marking the ball. Your result will show here.</p>}
      <div className="ax-rw ax-sp"><Link href="/account/entries" className="ax-btn">See your picks</Link>{live ? <Link href="/prizes" className="ax-lk">Add a prize</Link> : null}</div>
    </Card>
  );
}

function Pick({ rows, round, fresh }: { rows: PlayRow[]; round: OpenRound; fresh: boolean }) {
  const live = rows.filter((r) => r.live);
  if (!round?.live || !live.length) return <Card span={7} title="The next round opens soon" note="Have a free go while you wait."><div className="ax-rw ax-sp"><Link href="/free-play" className="ax-btn">Free play</Link><Link href="/how-it-works" className="ax-lk">How it works</Link></div></Card>;
  return (
    <Card span={7} title={fresh ? "Start with a prize" : `${roundName(round.number)} is open`} note={`One ticket is one pick. The closest pick wins it. Closes ${closing(round.closesAt)}.`}>
      <div className="ax-p3">{live.slice(0, 3).map((r) => { const w = worldOf(rows, r.slug); return <Link key={r.slug} href={`/prizes/${r.prizeSlug}`} data-world={w} data-ball={w}><div className="ax-pic"><PrizeArt photo={r.photo} alt="" word={r.word} sizes="(min-width: 760px) 18vw, 30vw" /></div>{shortName(r)}, {cents(r.priceCents)}</Link>; })}</div>
      <div className="ax-rw ax-sp"><Link href="/prizes" className="ax-btn">See all {rows.length} prizes</Link></div>
    </Card>
  );
}

function Points({ r }: { r: MyRewards }) {
  const s = r.settings, bal = Math.max(0, r.balance), value = pointsValueCents(bal, s), m = milestone(value), more = s.pointValueCents ? Math.ceil((m.to - value) / s.pointValueCents) : 0, on = Math.round(m.share * 20);
  const day = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long" });
  return (
    <Card span={5} tone="li" className="ax-wa" title="Points" aside={<p className="tabular">{count(bal)} points</p>}>
      <p className="ax-big score" style={{ ["--n" as string]: rand(value).length }}>{value < 100_000 ? <>R<CountUp value={value / 100} decimals={2} /></> : rand(value)}</p>
      <p>{bal ? `to spend on your next tickets. Points cover up to ${s.redeemMaxPercent}% of a basket.` : "Every ticket you play earns points to spend on your next one."}</p>
      <div className="ax-bar" aria-hidden="true">{Array.from({ length: 20 }, (_, i) => <i key={i} data-on={i < on ? "" : undefined} />)}</div>
      <p><b className="tabular">{count(more)}</b> more points makes it {cents(m.to)}</p>
      {!s.enabled ? <p className="ax-warn">Points are paused right now. Your balance is safe.</p> : r.expiringSoon > 0 ? <p className="ax-warn"><b>{count(r.expiringSoon)} points</b> expire soon{r.nextExpiry ? `, from ${day(r.nextExpiry)}` : ""}.</p> : null}
      <div className="ax-rw ax-sp"><Link href="/prizes" className="ax-btn">{bal ? "Use them on a ticket" : "See the prizes"}</Link></div>
    </Card>
  );
}

function Accuracy({ rounds, acc }: { rounds: MyRewards["stats"]["rounds"]; acc: number | null }) {
  const last = rounds.slice(-5), done = last.filter((x) => x.judged && x.avg_accuracy != null), floor = columnFloor(done.map((x) => x.avg_accuracy!)), top = Math.max(0, ...done.map((x) => x.avg_accuracy!)), N = 50;
  return (
    <Card span={7} title="Accuracy" note="Your average in each round" aside={acc != null ? <p className="ax-num score">{acc.toFixed(1)}%</p> : null}>
      <ul className="ax-ac">
        {last.map((x) => {
          const v = x.judged ? x.avg_accuracy : null, on = v == null ? 0 : Math.max(1, Math.round(((v - floor) / (100 - floor)) * N));
          return <li key={x.competition_id} data-top={v != null && v === top && done.length > 1 ? "" : undefined} data-wait={v == null ? "" : undefined}><b className="tabular">{v == null ? "Soon" : `${Math.round(v)}%`}</b><div aria-hidden="true">{Array.from({ length: N }, (_, i) => <i key={i} data-on={N - 1 - i < on ? "" : undefined} />)}</div><span>{roundName(x.round)}</span></li>;
        })}
      </ul>
      {floor ? <p className="ax-sp">The columns start at {floor}%, so small differences show.</p> : null}
    </Card>
  );
}

function Daily({ g, span }: { g: MyGame | null; span: number }) {
  return (
    <Card span={span} tone="te" title="Free photo today" note="One go a day, the same photo for everyone.">
      {g ? <ul className="ax-wk">{playWeek(g.today, g.days).map((d) => <li key={d.day} aria-label={`${d.day}${d.played ? ", played" : ""}`} data-today={d.today ? "" : undefined}><i data-on={d.played ? "" : undefined} />{d.letter}</li>)}</ul> : null}
      <div className="ax-rw ax-sp"><Link href="/free-play#daily" className="ax-btn">{g?.playedToday ? "See how you did" : "Play today’s photo"}</Link><Link href="/free-play" className="ax-lk">Practise</Link></div>
    </Card>
  );
}

function Invite({ r, span }: { r: MyRewards; span: number }) {
  const [done, setDone] = useState(""), [share, setShare] = useState(false), n = r.referral.count;
  useEffect(() => setShare(typeof navigator.share === "function"), []);
  const link = () => `${window.location.origin}/?ref=${r.referral.code}`;
  const copy = async () => { try { await navigator.clipboard.writeText(link()); setDone("Copied"); setTimeout(() => setDone(""), 1800); } catch { setDone(""); } };
  return (
    <Card span={span} tone="aq" title="Invite a friend" note={`You get ${count(r.settings.referralReferrerPoints)} points and they get ${count(r.settings.referralReferredPoints)}, after their first paid order.`}>
      <p className="ax-code">{r.referral.code}</p>
      <div className="ax-rw ax-sp"><button type="button" className="ax-btn" onClick={copy}>{done || "Copy the link"}</button>{share ? <button type="button" className="ax-lk" onClick={() => void navigator.share({ title: "Edge Swiss", text: `Spot the ball on Edge Swiss. We both get points with my code, ${r.referral.code}.`, url: link() }).catch(() => null)}>Share</button> : null}{n ? <span><b>{count(n)}</b> {n === 1 ? "friend" : "friends"} joined</span> : null}</div>
      <span className="sr-only" role="status">{done ? "Link copied" : ""}</span>
    </Card>
  );
}

function History({ r }: { r: MyRewards }) {
  const all = pointsHistory(r), [open, setOpen] = useState(false), day = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  return (
    <Card span={7} title="Points history" aside={r.earnedTotal > 0 ? <p className="tabular">{count(r.earnedTotal)} earned</p> : null}>
      {all.length ? <ul className="ax-ls">{(open ? all : all.slice(0, 5)).map((g) => <li key={g.key}><span><strong>{g.title}</strong><small>{[g.note, day(g.date)].filter(Boolean).join(", ")}</small></span><b className="tabular" data-up={g.total > 0 ? "" : undefined}>{g.total > 0 ? "+" : g.total < 0 ? "−" : ""}{count(Math.abs(g.total))}</b></li>)}</ul> : <p className="ax-left">No points yet. Your first paid round earns some straight away.</p>}
      {all.length > 5 ? <button type="button" className="ax-lk ax-sp" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? "Show fewer" : "Show more"}</button> : null}
    </Card>
  );
}

export function useSignOut() {
  const router = useRouter();
  return async () => { await supabase()?.auth.signOut(); router.replace("/"); };
}

function Details({ name, email, span }: { name: string; email: string; span: number }) {
  const out = useSignOut();
  return (
    <Card span={span} title="Your details">
      <ul className="ax-ls"><li><span><strong>{name || "Add your name"}</strong><small data-auth-email>{email}</small></span></li><li><strong>What we send you</strong><Link className="ax-lk" href="/account/settings#send">Change</Link></li><li><strong>Limits and time out</strong><Link className="ax-lk" href="/responsible-play">Open</Link></li></ul>
      <div className="ax-rw ax-sp"><Link href="/account/settings" className="ax-btn">Settings</Link><button type="button" className="ax-lk" onClick={out}>{AUTH.signOut}</button></div>
    </Card>
  );
}
