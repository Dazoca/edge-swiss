"use client";

import Link from "next/link";
import { useEffect, useId, useState, type ReactNode } from "react";
import { MetaLabel } from "@/components/raster/MetaLabel";
import { Button } from "@/components/raster/Button";
import { DEFAULT_MASTER, distance } from "@/lib/stb/coords";
import { REASON_LABEL, accuracyPercent, fmtPoints, formatPercent, pointsValueCents } from "@/lib/rewards";
import type { LedgerReason } from "@/lib/rewards";
import { rand } from "@/lib/utils";
import type { MyRewards } from "@/lib/use-rewards";
import { CountUp } from "@/components/motion/CountUp";
import { ResultRevealDialog } from "@/components/results/ResultRevealDialog";

const fmtDate = (s: string) => new Date(s).toLocaleDateString("en-ZA", { day: "numeric", month: "short", year: "numeric" });
const fmtNum = (n: number) => new Intl.NumberFormat("en-ZA").format(n).replace(/\u00a0/g, ",");

/** Average accuracy over every judged pick (weighted by judged picks per round). */
export function overallAccuracy(r: MyRewards): number | null {
  const judged = r.stats.rounds.filter((x) => x.judged && x.avg_accuracy != null && x.judged_picks > 0);
  const n = judged.reduce((s, x) => s + x.judged_picks, 0);
  if (!n) return null;
  return judged.reduce((s, x) => s + (x.avg_accuracy as number) * x.judged_picks, 0) / n;
}

/* ── Icons (inline, 1.5px stroke, currentColor) ─────────────────────────────────────────────────── */
type IconName = "target" | "flame" | "people" | "ticket" | "minus" | "return" | "plus" | "trend" | "wallet" | "chevron";
export function Icon({ name, className = "h-4 w-4" }: { name: IconName; className?: string }) {
  const p = { fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden focusable="false">
      {name === "target" && (<g {...p}><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="4.5" /><circle cx="12" cy="12" r="0.8" fill="currentColor" /></g>)}
      {name === "flame" && (<path {...p} d="M12 3c.5 3.2 4.5 5 4.5 9.5A4.5 4.5 0 0 1 12 17a4.5 4.5 0 0 1-4.5-4.5c0-2 1-3.3 2-4.2.2 1.6 1 2.4 1.8 2.7C11 8.6 11 5.5 12 3Zm0 18a6.5 6.5 0 0 0 6.5-6.5" />)}
      {name === "people" && (<g {...p}><circle cx="9" cy="8.5" r="3.2" /><path d="M3 19c.6-3.2 3-5 6-5s5.4 1.8 6 5" /><circle cx="17" cy="9.5" r="2.5" /><path d="M16.5 14.2c2.3.2 4 1.8 4.5 4.3" /></g>)}
      {name === "ticket" && (<g {...p}><path d="M3.5 7.5h17v3a1.8 1.8 0 0 0 0 3v3h-17v-3a1.8 1.8 0 0 0 0-3Z" /><path d="M14.5 7.5v9" strokeDasharray="1.6 1.8" /></g>)}
      {name === "minus" && (<g {...p}><circle cx="12" cy="12" r="8.5" /><path d="M8 12h8" /></g>)}
      {name === "plus" && (<g {...p}><circle cx="12" cy="12" r="8.5" /><path d="M8 12h8M12 8v8" /></g>)}
      {name === "return" && (<g {...p}><path d="M9 7 5 11l4 4" /><path d="M5 11h9a5 5 0 0 1 0 10h-2" /></g>)}
      {name === "trend" && (<g {...p}><path d="M4 19V5M4 19h16" /><path d="m7 15 4-4 3 3 5-6" /></g>)}
      {name === "wallet" && (<g {...p}><rect x="3.5" y="6" width="17" height="13" rx="2" /><path d="M3.5 10h17" /></g>)}
      {name === "chevron" && (<path {...p} d="m6 9 6 6 6-6" />)}
    </svg>
  );
}

const REASON_ICON: Record<LedgerReason, IconName> = {
  play: "ticket",
  accuracy: "target",
  streak: "flame",
  referral_referrer: "people",
  referral_referred: "people",
  redeem: "minus",
  redeem_reversal: "return",
  refund_reversal: "return",
  admin_adjust: "plus",
  expiry: "minus",
  daily: "target",
};

/* ── Tile shell ────────────────────────────────────────────────────────────────────────────────── */
export function Tile({ title, icon, aside, className = "", tone = "paper", children, id }: {
  title: string; icon?: IconName; aside?: ReactNode; className?: string; tone?: "paper" | "lilac"; children: ReactNode; id?: string;
}) {
  const hid = useId();
  return (
    <section aria-labelledby={hid} id={id}
      className={`flex flex-col border p-5 md:p-6 ${tone === "lilac" ? "border-rule bg-paper-raised text-ink" : "border-rule bg-paper"} ${className}`}>
      <div className="mb-5 flex items-center justify-between gap-4">
        <h2 id={hid} className="flex items-center gap-2 font-display text-[19px] font-bold leading-tight tracking-[-0.01em]">
          {icon && <Icon name={icon} className="h-5 w-5 text-ink-muted" />}
          {title}
        </h2>
        {aside}
      </div>
      {children}
    </section>
  );
}

/* 1 ── Player card ────────────────────────────────────────────────────────────────────────────── */
function Ring({ value }: { value: number | null }) {
  const R = 54, C = 2 * Math.PI * R;
  const [shown, setShown] = useState(0);
  useEffect(() => {
    const id = requestAnimationFrame(() => setShown(value ?? 0));
    return () => cancelAnimationFrame(id);
  }, [value]);
  return (
    <div className="relative aspect-square w-[124px] shrink-0 sm:w-[168px] md:w-[208px]">
      <svg viewBox="0 0 128 128" className="h-full w-full -rotate-90" aria-hidden>
        <circle cx="64" cy="64" r={R} fill="none" stroke="currentColor" strokeOpacity="0.16" strokeWidth="9"
          strokeDasharray={value == null ? "2 5" : undefined} />
        <circle cx="64" cy="64" r={R} fill="none" stroke="var(--lime)" strokeWidth="9" strokeLinecap="butt"
          strokeDasharray={C} strokeDashoffset={C * (1 - Math.min(100, Math.max(0, shown)) / 100)}
          className="transition-[stroke-dashoffset] duration-[1200ms] ease-[var(--ease)] motion-reduce:transition-none" />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className={`font-display text-[30px] font-bold leading-none tracking-[-0.03em] tabular sm:text-[44px] md:text-[56px] ${value == null ? "text-ink-faint" : "text-lime"}`}>
          {value == null ? "0" : <CountUp value={value} decimals={1} duration={1400} />}<span className="text-[0.45em] align-top">%</span>
        </span>
        <span className="mt-1.5 font-mono text-[10px] uppercase tracking-[0.08em] text-ink-muted">Accuracy</span>
      </div>
    </div>
  );
}

export function PlayerCard({ r, first, last, since, className = "", extra }: { r: MyRewards | null; first: string; last: string; since: string; className?: string; extra?: ReactNode }) {
  const acc = r ? overallAccuracy(r) : null;
  const played = r?.stats.rounds_played ?? 0;
  const fresh = !r?.stats.total_picks;
  const pending = !fresh && acc == null;
  const showRank = Boolean(r?.settings.showRank && r.rank);
  const streak = r?.stats.streak ?? 0;
  // The numbers that make a member feel something: a personal best, and where they sit.
  const bestPx = r?.best ? distance({ x: r.best.x, y: r.best.y }, { x: r.best.jx, y: r.best.jy }) : null;
  const stats: { k: string; v: string; icon: IconName; raw?: number }[] = [
    { k: "Streak", v: `${streak}`, icon: "flame", raw: streak },
    { k: "Rounds", v: `${played}`, icon: "ticket", raw: played },
    { k: "Picks", v: `${r?.stats.total_picks ?? 0}`, icon: "target", raw: r?.stats.total_picks ?? 0 },
    ...(bestPx != null ? [{ k: "Best pick", v: `${bestPx.toFixed(1)} px`, icon: "trend" as IconName }] : []),
  ];
  const cardNo = r?.referral.code ? r.referral.code.toUpperCase() : "EDGE";
  return (
    <section aria-label="Player card" className={`relative ${className}`}>
      <div className="edge-card edge-card--member relative flex h-full flex-col overflow-hidden rounded-[12px] border border-rule bg-paper-raised p-6 text-ink md:p-8">
        {/* card frame: a fine double rule plus a faint pitch marking, like a printed membership card */}
        <div className="pointer-events-none absolute inset-[7px] rounded-[9px] border" style={{ borderColor: "rgba(23,22,20,.10)" }} aria-hidden />
        <svg className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.05]" viewBox="0 0 600 420" preserveAspectRatio="xMidYMid slice" aria-hidden>
          <circle cx="420" cy="300" r="190" fill="none" stroke="currentColor" strokeWidth="1" />
          <circle cx="420" cy="300" r="6" fill="currentColor" />
          <line x1="0" y1="300" x2="600" y2="300" stroke="currentColor" strokeWidth="1" />
          <rect x="90" y="30" width="420" height="110" fill="none" stroke="currentColor" strokeWidth="1" />
        </svg>
        <div className="relative flex items-center justify-between gap-3">
          <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-ink-muted">Edge Swiss · Player card</span>
          <span className="font-mono text-[11px] tracking-[0.1em] text-ink-muted tabular">N°&nbsp;{cardNo}</span>
        </div>

        <div className="relative mt-6 flex flex-1 flex-row items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="font-display text-[36px] font-bold leading-[0.9] tracking-[-0.035em] sm:text-[44px] md:text-[64px]">
              {first || "Player"}
              {last && <span className="block text-ink-muted">{last}</span>}
            </p>
            {since && <p className="mt-3 font-mono text-[12px] uppercase tracking-[0.06em] text-ink-muted">Member since {since}</p>}
            {fresh ? (
              <div className="mt-6">
                <p className="max-w-[34ch] text-[15px] leading-snug text-ink-muted">Your card fills up as you play. Pick a spot, and your accuracy lands here once the round is judged.</p>
                <Link href="/prizes" className="mt-4 inline-flex min-h-[44px] items-center gap-2 bg-ink px-5 font-mono text-[12px] font-semibold uppercase tracking-[0.06em] text-bone hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime">
                  Play your first round →
                </Link>
              </div>
            ) : pending ? (
              <p className="mt-5 max-w-[34ch] text-[14px] leading-snug text-ink-muted">Your picks are locked in. Accuracy is revealed after judging.</p>
            ) : null}
          </div>
          <Ring value={acc} />
        </div>

        <dl className={`relative mt-7 grid border-t pt-4 ${stats.length >= 4 ? "grid-cols-2 gap-y-4 sm:grid-cols-4" : "grid-cols-3"}`} style={{ borderColor: "rgba(242,241,237,.16)" }}>
          {stats.map((s) => (
            <div key={s.k} className="flex flex-col gap-1">
              <dt className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.06em] text-ink-muted"><Icon name={s.icon} className="h-3.5 w-3.5" />{s.k}</dt>
              <dd className="font-display text-[28px] font-bold leading-none tabular md:text-[32px]">{s.raw != null ? <CountUp value={s.raw} /> : s.v}</dd>
            </div>
          ))}
        </dl>
        {extra}
      </div>
      {showRank && r?.rank && (
        <div className="absolute -top-3 right-5 z-10 rotate-[7deg] border border-ink/15 bg-ink px-3 py-2 text-center text-bone shadow-[0_8px_20px_rgba(20,20,20,.12)] md:right-8">
          <span className="block font-display text-[22px] font-bold leading-none tracking-[-0.02em]">Top {r.rank.top_percent}%</span>
          <span className="mt-0.5 block font-mono text-[10px] uppercase tracking-[0.06em]">{r.rank.round}</span>
        </div>
      )}
    </section>
  );
}

/* 2 ── Wallet ─────────────────────────────────────────────────────────────────────────────────── */
/** Next milestone in rand value: the next R50 step above the balance (R100 steps once past R200). */
export function nextMilestoneCents(valueCents: number): number {
  const step = valueCents >= 20000 ? 10000 : 5000;
  return (Math.floor(valueCents / step) + 1) * step;
}

export function WalletCard({ r, holder, className = "" }: { r: MyRewards; holder: string; className?: string }) {
  const s = r.settings;
  const bal = Math.max(0, r.balance);
  const value = pointsValueCents(bal, s);
  const goal = nextMilestoneCents(value);
  const step = goal - (value >= 20000 ? 10000 : 5000);
  const pct = ((value - step) / (goal - step)) * 100;
  const ptsToGo = s.pointValueCents ? Math.ceil((goal - value) / s.pointValueCents) : 0;
  const code = (r.referral.code || "EDGE").toUpperCase().padEnd(4, "0").slice(-4);
  return (
    <section aria-label="Points wallet" className={`flex flex-col gap-4 ${className}`}>
      <div className="edge-card--wallet relative flex aspect-[1.586] min-h-[210px] w-full flex-col justify-between overflow-hidden rounded-[12px] bg-paper p-6 text-ink md:p-7">
        <div className="flex items-start justify-between">
          <span className="font-mono text-[11px] uppercase tracking-[0.1em]">Edge points</span>
          {/* chip */}
          <svg viewBox="0 0 40 30" className="h-[26px] w-[34px]" aria-hidden>
            <rect x="0.75" y="0.75" width="38.5" height="28.5" rx="5" fill="#e6dfd1" stroke="#141414" strokeOpacity=".25" />
            <path d="M0 10h13M0 20h13M27 10h13M27 20h13M13 0v30M27 0v30" stroke="#141414" strokeOpacity=".25" strokeWidth="1" />
          </svg>
        </div>
        <div>
          <p className="font-display text-[44px] font-bold leading-none tracking-[-0.03em] tabular md:text-[52px]">R<CountUp value={value / 100} decimals={2} duration={1400} /></p>
          <p className="mt-1 text-[15px]">to spend · <span className="font-mono tabular"><CountUp value={bal} duration={1400} /> pts</span></p>
        </div>
        <div className="flex items-end justify-between gap-3 font-mono text-[12px] tracking-[0.14em] text-ink-muted">
          <span className="truncate uppercase">{holder || "Member"}</span>
          <span className="tabular" aria-hidden>•••• {code}</span>
        </div>
      </div>

      {!s.enabled && <p className="border border-rule bg-paper-raised p-3 text-[13px] text-ink-muted">Rewards are paused right now. Your balance is safe.</p>}

      <div>
        <div className="flex items-baseline justify-between gap-3 text-[13px]">
          <span className="font-medium">Next milestone: {rand(goal)}</span>
          <span className="font-mono text-ink-muted tabular">{fmtNum(ptsToGo)} pts to go</span>
        </div>
        <div className="mt-2 h-1.5 w-full bg-paper-sunk" role="progressbar" aria-label={`Progress to ${rand(goal)} of points value`}
          aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(pct)}>
          <div className="h-full bg-signal" style={{ width: `${Math.max(2, pct)}%` }} />
        </div>
      </div>

      {r.expiringSoon > 0 ? (
        <p className="border-l-2 border-heat pl-3 text-[13px] leading-snug text-ink-muted">
          <strong className="text-ink">{fmtPoints(r.expiringSoon)}</strong> expire in the next 30 days{r.nextExpiry ? ` (from ${fmtDate(r.nextExpiry)})` : ""}.
        </p>
      ) : (
        <p className="text-[12px] leading-snug text-ink-faint">Points last {s.expiryMonths} months. Use up to {s.redeemMaxPercent}% of a basket · {fmtPoints(s.pointValueCents ? Math.round(100 / s.pointValueCents) : 10)} = R1.00</p>
      )}

      <Button href="/prizes" variant="signal" block>{bal > 0 ? "Use on your next ticket →" : "Earn points on a round →"}</Button>

      {/* What the balance actually buys, so a number is not a dead end. */}
      <p className="text-[13px] leading-snug text-ink-muted">
        {bal > 0
          ? <>That covers <strong className="text-ink">up to {rand(Math.round((value * s.redeemMaxPercent) / 100))}</strong> of your next basket at checkout.</>
          : <>Play a round and every point you earn comes off your next ticket.</>}
      </p>
    </section>
  );
}

/* Ways to earn (compact, inside the referral/info column) */
export function WaysToEarn({ r }: { r: MyRewards }) {
  const s = r.settings;
  const best = [...s.accuracyTiers].sort((a, b) => a.maxPx - b.maxPx)[0];
  const topStreak = [...s.streakTiers].sort((a, b) => b.minStreak - a.minStreak)[0];
  const ways: { k: string; v: string; icon: IconName }[] = [
    { k: "Play", v: `1 pt per ${rand(s.playCentsPerPoint)}`, icon: "ticket" },
    { k: "Accuracy", v: best ? `Up to ${best.points} pts a pick` : "Per pick", icon: "target" },
    { k: "Streak", v: topStreak ? `Up to ${topStreak.points} pts` : "Per round", icon: "flame" },
    { k: "Refer", v: `${s.referralReferrerPoints} pts a friend`, icon: "people" },
  ];
  return (
    <ul className="grid grid-cols-2 gap-px border border-rule bg-rule">
      {ways.map((w) => (
        <li key={w.k} className="bg-paper p-3">
          <span className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.06em] text-ink-muted"><Icon name={w.icon} className="h-3.5 w-3.5" />{w.k}</span>
          <span className="mt-1 block text-[14px] font-semibold leading-tight">{w.v}</span>
        </li>
      ))}
    </ul>
  );
}

/* 3 ── Referral ───────────────────────────────────────────────────────────────────────────────── */
export function ReferralPanel({ r, className = "" }: { r: MyRewards; className?: string }) {
  const [copied, setCopied] = useState(false);
  const [origin, setOrigin] = useState("");
  useEffect(() => setOrigin(window.location.origin), []);
  const link = `${origin}/?ref=${r.referral.code}`;
  const copy = async () => {
    try { await navigator.clipboard.writeText(link); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch { /* ignore */ }
  };
  const share = async () => {
    if (navigator.share) {
      await navigator.share({ title: "Edge Swiss", text: `Spot the ball on Edge Swiss — we both get points. Code ${r.referral.code}`, url: link }).catch(() => null);
    } else copy();
  };
  return (
    <Tile title="Refer a friend" icon="people" tone="lilac" className={className}
      aside={<span className="font-mono text-[12px] tabular">{r.referral.count} joined · {fmtNum(r.referral.points)} pts</span>}>
      <p className="max-w-[44ch] text-[15px] leading-snug">
        They get <strong>{r.settings.referralReferredPoints} pts</strong>, you get <strong>{r.settings.referralReferrerPoints} pts</strong> when they complete their first paid order.
      </p>
      <div className="mt-5 flex flex-wrap items-stretch gap-2">
        <code className="flex min-h-12 items-center border border-ink/30 bg-paper-raised px-4 font-mono text-[18px] font-semibold tracking-[0.12em]">{r.referral.code || "—"}</code>
        <Button variant="ghost" onClick={copy} disabled={!r.referral.code}>{copied ? "Copied ✓" : "Copy link"}</Button>
        <Button variant="signal" onClick={share} disabled={!r.referral.code}>Share</Button>
      </div>
      <span className="sr-only" role="status">{copied ? "Link copied" : ""}</span>
      <div className="mt-6"><WaysToEarn r={r} /></div>
    </Tile>
  );
}

/* 4 ── Best pick ──────────────────────────────────────────────────────────────────────────────── */
function imageUrl(path: string) {
  if (path.startsWith("/") || path.startsWith("http")) return path;
  return `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/game-images/${path}`;
}

export function BestPick({ r, className = "" }: { r: MyRewards; className?: string }) {
  const b = r.best;
  if (!b) {
    return (
      <Tile title="Best pick" icon="target" className={className}>
        <div className="flex min-h-[220px] flex-1 flex-col items-center justify-center gap-3 border border-dashed border-rule bg-paper-raised p-6 text-center">
          <Icon name="target" className="h-10 w-10 text-ink-faint" />
          <p className="max-w-[36ch] text-[14px] text-ink-muted">
            {r.stats.total_picks ? "Your best pick appears here once a round you played is judged." : "Your closest pick will live here, next to the judged ball centre."}
          </p>
        </div>
      </Tile>
    );
  }
  const W = b.w ?? DEFAULT_MASTER.width, H = b.h ?? DEFAULT_MASTER.height;
  const d = distance({ x: b.x, y: b.y }, { x: b.jx, y: b.jy });
  const win = Math.min(H, Math.max(360, d * 5));
  const cx = Math.min(W - win / 2, Math.max(win / 2, (b.x + b.jx) / 2));
  const cy = Math.min(H - win / 2, Math.max(win / 2, (b.y + b.jy) / 2));
  const x0 = cx - win / 2, y0 = cy - win / 2;
  const pct = (v: number, o: number) => `${((v - o) / win) * 100}%`;
  return (
    <Tile title="Best pick" icon="target" className={className} aside={<MetaLabel>{b.round}</MetaLabel>}>
      <div className="grid flex-1 gap-5 sm:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)]">
        <div className="relative aspect-square overflow-hidden bg-[#0a0a0a]">
          {b.image && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={imageUrl(b.image)} alt="" className="absolute max-w-none select-none"
              style={{ width: `${(W / win) * 100}%`, height: `${(H / win) * 100}%`, left: `${(-x0 / win) * 100}%`, top: `${(-y0 / win) * 100}%` }} />
          )}
          <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
            <line x1={((b.x - x0) / win) * 100} y1={((b.y - y0) / win) * 100} x2={((b.jx - x0) / win) * 100} y2={((b.jy - y0) / win) * 100} stroke="white" strokeWidth="1.5" strokeDasharray="4 3" vectorEffect="non-scaling-stroke" />
          </svg>
          <span className="absolute h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-ink/15 bg-ink" style={{ left: pct(b.jx, x0), top: pct(b.jy, y0) }} title="Judged ball centre" />
          <span className="absolute -translate-x-1/2 -translate-y-1/2 text-[22px] font-bold leading-none text-heat [text-shadow:0_0_2px_#000]" style={{ left: pct(b.x, x0), top: pct(b.y, y0) }} title="Your pick">✕</span>
        </div>
        <div className="flex flex-col justify-between gap-5">
          <div>
            <MetaLabel>From judged centre</MetaLabel>
            <p className="mt-2 font-display text-[52px] font-bold leading-none tracking-[-0.03em] tabular">{b.distance.toFixed(1)}<span className="text-[0.45em]">px</span></p>
            <p className="mt-3 inline-block bg-ink px-2 py-1 font-mono text-[12px] font-semibold text-bone tabular">{formatPercent(accuracyPercent(b.distance, r.settings.accuracyReferencePx))} accuracy</p>
            <p className="mt-2 font-mono text-[12px] text-ink-muted">Ticket {b.number}{b.title ? ` · ${b.title}` : ""}</p>
            <div className="mt-5">
              <ResultRevealDialog title="Your best pick" data={{
                image: b.image ? imageUrl(b.image) : null, w: W, h: H, pick: { x: b.x, y: b.y }, centre: { x: b.jx, y: b.jy },
                distance: b.distance, accuracy: accuracyPercent(b.distance, r.settings.accuracyReferencePx),
                rank: r.rank && r.rank.round === b.round ? { rank: r.rank.rank, players: r.rank.players } : null,
                points: r.ledger.filter((l) => l.reason === "accuracy").reduce((m, l) => Math.max(m, l.delta), 0) || null,
                label: b.title ? `${b.round} · ${b.title}` : b.round, ticket: b.number,
              }} />
            </div>
          </div>
          <ul className="space-y-1.5 text-[13px] text-ink-muted">
            <li className="flex items-center gap-2"><span className="w-3 text-center font-bold text-heat">✕</span> Your pick</li>
            <li className="flex items-center gap-2"><span className="inline-block h-3 w-3 rounded-full border-2 border-ink bg-ink" /> Judged ball centre</li>
          </ul>
        </div>
      </div>
    </Tile>
  );
}

/* 5 ── Accuracy trend ─────────────────────────────────────────────────────────────────────────── */
export function AccuracyTrend({ r, className = "" }: { r: MyRewards; className?: string }) {
  const rounds = r.stats.rounds;
  const pts = rounds.filter((x) => x.judged && x.avg_accuracy != null);
  const top = pts.length ? Math.max(...pts.map((p) => p.avg_accuracy as number)) : -1;
  const last2 = pts.slice(-2);
  const delta = last2.length === 2 ? (last2[1].avg_accuracy as number) - (last2[0].avg_accuracy as number) : null;
  const W = 420, H = 220, padT = 22, padB = 26, padL = 30;
  return (
    <Tile title="Accuracy by round" icon="trend" className={className}
      aside={delta != null ? <span className={`font-mono text-[12px] font-semibold tabular ${delta >= 0 ? "bg-ink px-1.5 py-0.5 text-bone" : "text-ink-muted"}`}>{delta >= 0 ? "▲" : "▼"} {Math.abs(delta).toFixed(1)} pts</span> : undefined}>
      {rounds.length === 0 ? (
        <div className="flex min-h-[220px] flex-1 flex-col items-center justify-center gap-3 border border-dashed border-rule bg-paper-raised p-6 text-center">
          <Icon name="trend" className="h-10 w-10 text-ink-faint" />
          <p className="text-[14px] text-ink-muted">One bar per round you play.</p>
        </div>
      ) : (
        <div className="flex flex-1 flex-col justify-between">
          <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img"
            aria-label={`Average accuracy per round: ${rounds.map((x) => `${x.round} ${x.judged && x.avg_accuracy != null ? x.avg_accuracy.toFixed(1) + "%" : "pending"}`).join(", ")}`}>
            {[0, 50, 100].map((g) => {
              const y = padT + (1 - g / 100) * (H - padT - padB);
              return (
                <g key={g}>
                  <line x1={padL} x2={W} y1={y} y2={y} stroke="var(--rule)" strokeWidth="1" />
                  <text x={0} y={y + 4} fontSize="11" fill="var(--ink-muted)" fontFamily="var(--font-mono)">{g}%</text>
                </g>
              );
            })}
            {rounds.map((x, i) => {
              const slot = (W - padL) / rounds.length;
              const bw = Math.min(44, slot - 12);
              const xc = padL + slot * (i + 0.5);
              const v = x.avg_accuracy ?? 0;
              const full = H - padT - padB;
              const h = x.judged ? (v / 100) * full : full;
              const isTop = x.judged && v === top;
              return (
                <g key={x.competition_id}>
                  {x.judged ? (
                    <rect x={xc - bw / 2} y={H - padB - h} width={bw} height={h} fill={isTop ? "var(--lime)" : "var(--ink)"} stroke={isTop ? "var(--ink)" : "none"} strokeWidth="1.5" />
                  ) : (
                    <rect x={xc - bw / 2} y={padT} width={bw} height={h} fill="none" stroke="var(--rule-strong)" strokeDasharray="3 3" />
                  )}
                  <text x={xc} y={x.judged ? H - padB - h - 6 : padT + h / 2} textAnchor="middle" fontSize="11" fill="var(--ink)" fontFamily="var(--font-mono)">
                    {x.judged ? `${Math.round(v)}` : "…"}
                  </text>
                  <text x={xc} y={H - 8} textAnchor="middle" fontSize="11" fill="var(--ink-muted)" fontFamily="var(--font-mono)">{x.round.replace(/\s*MOCK$/, "").replace(/^N°0?/, "")}</text>
                </g>
              );
            })}
          </svg>
          <p className="mt-3 font-mono text-[11px] leading-snug text-ink-muted">
            Round number under each bar. Accuracy = 1 − distance ÷ {r.settings.accuracyReferencePx}px. Dashed = awaiting judging.
          </p>
        </div>
      )}
    </Tile>
  );
}

/* 6 ── Grouped activity ───────────────────────────────────────────────────────────────────────── */
type Entry = MyRewards["ledger"][number] & { competition_id?: string | null; order_id?: string | null };
type Group = { key: string; title: string; date: string; total: number; items: Entry[]; reasons: LedgerReason[] };

export function groupLedger(r: MyRewards): Group[] {
  const ledger = r.ledger as Entry[];
  const roundOf = new Map(r.stats.rounds.map((x) => [x.competition_id, x.round]));
  const orderComp = new Map<string, string>();
  for (const l of ledger) if (l.order_id && l.competition_id) orderComp.set(l.order_id, l.competition_id);
  const groups = new Map<string, Group>();
  for (const l of ledger) {
    const comp = l.competition_id ?? (l.order_id ? orderComp.get(l.order_id) : undefined);
    const key = comp ? `c:${comp}` : l.order_id ? `o:${l.order_id}` : `e:${l.id}`;
    let g = groups.get(key);
    if (!g) {
      const round = comp ? roundOf.get(comp) : undefined;
      const title = round ? `Round ${round.replace(/\s*MOCK$/, "")}`
        : l.order_id ? "Order"
        : REASON_LABEL[l.reason] ?? l.reason;
      g = { key, title, date: l.created_at, total: 0, items: [], reasons: [] };
      groups.set(key, g);
    }
    g.items.push(l);
    g.total += l.delta;
    if (l.created_at > g.date) g.date = l.created_at;
    if (!g.reasons.includes(l.reason)) g.reasons.push(l.reason);
  }
  return [...groups.values()].sort((a, b) => (a.date < b.date ? 1 : -1));
}

const signed = (n: number) => `${n > 0 ? "+" : n < 0 ? "−" : ""}${fmtNum(Math.abs(n))}`;

function ActivityGroup({ g }: { g: Group }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <li className="border-b border-rule-faint last:border-b-0">
      <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen((o) => !o)}
        className="flex min-h-[56px] w-full items-center gap-3 py-2 text-left hover:bg-paper-raised focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-signal-ink">
        <span className="flex shrink-0 -space-x-1.5" aria-hidden>
          {g.reasons.slice(0, 3).map((x) => (
            <span key={x} className={`flex h-8 w-8 items-center justify-center rounded-full border-2 border-paper ${g.total < 0 ? "bg-paper-sunk text-ink-muted" : "bg-lilac text-bone"}`}>
              <Icon name={REASON_ICON[x] ?? "plus"} className="h-4 w-4" />
            </span>
          ))}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[15px] font-semibold">{g.title}</span>
          <span className="block truncate font-mono text-[11px] text-ink-muted">{fmtDate(g.date)} · {g.items.length} {g.items.length === 1 ? "entry" : "entries"}</span>
        </span>
        <span className={`font-mono text-[15px] font-semibold tabular ${g.total > 0 ? "text-ink" : "text-ink-muted"}`}>
          {g.total > 0 ? <span className="bg-ink px-1.5 py-0.5 text-bone">{signed(g.total)} pts</span> : `${signed(g.total)} pts`}
        </span>
        <Icon name="chevron" className={`h-4 w-4 shrink-0 text-ink-muted transition-transform motion-reduce:transition-none ${open ? "rotate-180" : ""}`} />
      </button>
      <ul id={id} hidden={!open} className="mb-3 ml-[18px] border-l border-rule pl-5">
        {g.items.map((l) => (
          <li key={l.id} className="flex items-center justify-between gap-3 py-1.5 text-[14px]">
            <span className="flex min-w-0 items-center gap-2">
              <Icon name={REASON_ICON[l.reason] ?? "plus"} className="h-4 w-4 shrink-0 text-ink-muted" />
              <span className="truncate">{REASON_LABEL[l.reason] ?? l.reason}{l.note && l.reason === "admin_adjust" ? ` · ${l.note}` : ""}</span>
            </span>
            <span className="font-mono text-[13px] tabular text-ink-muted">{signed(l.delta)}</span>
          </li>
        ))}
      </ul>
    </li>
  );
}

export function Activity({ r, className = "" }: { r: MyRewards; className?: string }) {
  const groups = groupLedger(r);
  const [all, setAll] = useState(false);
  const shown = all ? groups : groups.slice(0, 5);
  return (
    <Tile id="activity" title="Activity" icon="wallet" className={className} aside={<MetaLabel>Earned {fmtNum(r.earnedTotal)} pts</MetaLabel>}>
      {groups.length === 0 ? (
        <div className="flex min-h-[160px] flex-1 flex-col items-center justify-center gap-3 border border-dashed border-rule bg-paper-raised p-6 text-center">
          <Icon name="ticket" className="h-10 w-10 text-ink-faint" />
          <p className="max-w-[36ch] text-[14px] text-ink-muted">No points yet. Your first paid round earns you points straight away.</p>
        </div>
      ) : (
        <>
          <ul className="border-y border-rule">{shown.map((g) => <ActivityGroup key={g.key} g={g} />)}</ul>
          {groups.length > 5 && (
            <button type="button" aria-expanded={all} onClick={() => setAll((a) => !a)}
              className="mt-3 min-h-[44px] self-start font-mono text-[12px] font-semibold uppercase tracking-[0.06em] text-signal-ink underline-offset-4 hover:underline">
              {all ? "Show fewer" : `Show all (${groups.length})`}
            </button>
          )}
        </>
      )}
    </Tile>
  );
}
