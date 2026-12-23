"use client";

import Link from "next/link";
import { useState } from "react";
import { MetaLabel } from "@/components/raster/MetaLabel";
import { Button } from "@/components/raster/Button";
import { DEFAULT_MASTER, distance } from "@/lib/stb/coords";
import { REASON_LABEL, accuracyPercent, fmtPoints, formatPercent, pointsValueCents } from "@/lib/rewards";
import { rand } from "@/lib/utils";
import type { MyRewards } from "@/lib/use-rewards";

const fmtDate = (s: string) => new Date(s).toLocaleDateString("en-ZA", { day: "numeric", month: "short", year: "numeric" });

/** Average accuracy over every judged pick (weighted by judged picks per round). */
export function overallAccuracy(r: MyRewards): number | null {
  const judged = r.stats.rounds.filter((x) => x.judged && x.avg_accuracy != null && x.judged_picks > 0);
  const n = judged.reduce((s, x) => s + x.judged_picks, 0);
  if (!n) return null;
  return judged.reduce((s, x) => s + (x.avg_accuracy as number) * x.judged_picks, 0) / n;
}

function Section({ n, title, children, aside }: { n: string; title: string; children: React.ReactNode; aside?: React.ReactNode }) {
  return (
    <section className="mt-12 border-t border-rule pt-6">
      <div className="mb-5 flex items-baseline justify-between gap-4">
        <h2 className="flex items-baseline gap-3 font-display text-[22px] font-bold leading-tight tracking-[-0.01em]">
          <span className="font-mono text-[11px] font-medium text-ink-faint">{n}</span>
          {title}
        </h2>
        {aside}
      </div>
      {children}
    </section>
  );
}

/* 1 ── Stats hero ─────────────────────────────────────────────────────────────────────────────── */
export function StatsHero({ r, name }: { r: MyRewards | null; name: string }) {
  const acc = r ? overallAccuracy(r) : null;
  const pending = r ? r.stats.total_picks > 0 && acc == null : false;
  const best = r?.best;
  const cells: { k: string; v: string; sub?: string }[] = [
    { k: "Best pick", v: best ? `${best.distance.toFixed(1)}px` : "—", sub: best ? formatPercent(accuracyPercent(best.distance, r!.settings.accuracyReferencePx)) + " · " + best.round : pending ? "Revealed after judging" : "No judged picks yet" },
    { k: "Rounds played", v: String(r?.stats.rounds_played ?? 0) },
    { k: "Total picks", v: String(r?.stats.total_picks ?? 0) },
    { k: "Current streak", v: String(r?.stats.streak ?? 0), sub: (r?.stats.streak ?? 0) === 1 ? "round" : "rounds in a row" },
  ];
  return (
    <section className="bg-ink text-paper" aria-label="Your accuracy">
      <div className="grid gap-px md:grid-cols-[1.3fr_1fr]">
        <div className="flex flex-col justify-between gap-8 p-6 md:p-8">
          <div className="flex items-center justify-between gap-3">
            <MetaLabel className="text-paper/60">{name ? `${name} · ` : ""}Average accuracy</MetaLabel>
            {r?.settings.showRank && r.rank && (
              <span className="bg-lime px-2 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.04em] text-ink">
                Top {r.rank.top_percent}% · {r.rank.round}
              </span>
            )}
          </div>
          {acc != null ? (
            <p className="font-display text-[88px] font-bold leading-[0.85] tracking-[-0.04em] text-lime tabular md:text-[128px]">
              {acc.toFixed(1)}<span className="text-[0.45em] align-top">%</span>
            </p>
          ) : (
            <div>
              <p className="font-display text-[88px] font-bold leading-[0.85] tracking-[-0.04em] text-lime/30 md:text-[128px]">—</p>
              <p className="mt-4 max-w-[36ch] text-[15px] leading-snug text-paper/70">
                {pending
                  ? "Your picks are locked in. Accuracy is revealed after judging."
                  : "Make your first pick — your accuracy appears here once the round is judged."}
              </p>
            </div>
          )}
          {!r?.stats.total_picks && (
            <Link href="/prizes" className="w-fit bg-lime px-4 py-3 font-mono text-[12px] font-semibold uppercase tracking-[0.04em] text-ink hover:opacity-90">
              Play a round →
            </Link>
          )}
        </div>
        <dl className="grid grid-cols-2 gap-px bg-paper/10">
          {cells.map((c) => (
            <div key={c.k} className="flex flex-col justify-between gap-6 bg-ink p-5 md:p-6">
              <dt className="font-mono text-[11px] uppercase tracking-[0.04em] text-paper/60">{c.k}</dt>
              <dd>
                <span className="font-display text-[34px] font-bold leading-none tracking-[-0.02em] tabular">{c.v}</span>
                {c.sub && <span className="mt-1 block font-mono text-[11px] text-paper/60">{c.sub}</span>}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

/* 2 ── Points ─────────────────────────────────────────────────────────────────────────────────── */
export function PointsPanel({ r }: { r: MyRewards }) {
  const s = r.settings;
  const best = [...s.accuracyTiers].sort((a, b) => a.maxPx - b.maxPx)[0];
  const topStreak = [...s.streakTiers].sort((a, b) => b.minStreak - a.minStreak)[0];
  const ways = [
    { k: "Play", v: `1 pt per ${rand(s.playCentsPerPoint)} spent`, d: "On every paid order." },
    { k: "Accuracy", v: best ? `Up to ${best.points} pts a pick` : "Per pick", d: s.accuracyTiers.map((t) => `≤${t.maxPx}px ${t.points}`).join(" · ") },
    { k: "Refer", v: `${s.referralReferrerPoints} pts`, d: `Your friend gets ${s.referralReferredPoints} pts on their first paid order.` },
    { k: "Streak", v: topStreak ? `Up to ${topStreak.points} pts a round` : "Per round", d: s.streakTiers.map((t) => `${t.minStreak}${t === topStreak ? "+" : ""} rounds ${t.points}`).join(" · ") },
  ];
  return (
    <Section n="02" title="Points" aside={<MetaLabel>{fmtPoints(s.pointValueCents ? Math.round(100 / s.pointValueCents) : 10)} = R1.00</MetaLabel>}>
      {!s.enabled && <p className="mb-4 border border-rule bg-paper-raised p-3 text-[14px] text-ink-muted">Rewards are paused right now. Your balance is safe.</p>}
      <div className="grid gap-px border border-rule bg-rule md:grid-cols-[1fr_1.4fr]">
        <div className="flex flex-col justify-between gap-6 bg-paper p-6">
          <div>
            <MetaLabel>Balance</MetaLabel>
            <p className="mt-2 font-display text-[56px] font-bold leading-none tracking-[-0.03em] tabular">{fmtPoints(Math.max(0, r.balance))}</p>
            <p className="mt-2 font-mono text-[13px] text-ink-muted tabular">= {rand(pointsValueCents(Math.max(0, r.balance), s))} off tickets</p>
          </div>
          {r.expiringSoon > 0 ? (
            <p className="border-l-2 border-signal pl-3 text-[13px] text-ink-muted">
              <strong className="text-ink">{fmtPoints(r.expiringSoon)}</strong> expire in the next 30 days. Use them on your next round.
            </p>
          ) : (
            <p className="text-[13px] text-ink-faint">Points expire {s.expiryMonths} months after you earn them. Use up to {s.redeemMaxPercent}% of a basket.</p>
          )}
        </div>
        <ul className="grid grid-cols-2 gap-px bg-rule">
          {ways.map((w) => (
            <li key={w.k} className="bg-paper p-4">
              <MetaLabel>{w.k}</MetaLabel>
              <p className="mt-2 font-display text-[17px] font-bold leading-tight">{w.v}</p>
              <p className="mt-1 text-[12px] leading-snug text-ink-muted">{w.d}</p>
            </li>
          ))}
        </ul>
      </div>
      <div className="mt-6">
        <MetaLabel as="p">Recent activity</MetaLabel>
        {r.ledger.length === 0 ? (
          <p className="mt-3 border border-dashed border-rule p-5 text-[14px] text-ink-muted">No points yet. Your first paid round earns you points straight away.</p>
        ) : (
          <ul className="mt-2 divide-y divide-rule-faint border-y border-rule">
            {r.ledger.slice(0, 8).map((l) => (
              <li key={l.id} className="flex items-baseline justify-between gap-4 py-2.5 text-[14px]">
                <span className="min-w-0">
                  <span className="font-medium">{REASON_LABEL[l.reason] ?? l.reason}</span>
                  {l.note && l.reason === "admin_adjust" && <span className="text-ink-muted"> · {l.note}</span>}
                  <span className="ml-2 font-mono text-[11px] text-ink-faint">{fmtDate(l.created_at)}</span>
                </span>
                <span className={`font-mono tabular ${l.delta > 0 ? "text-ink" : "text-ink-muted"}`}>{l.delta > 0 ? "+" : "−"}{Math.abs(l.delta).toLocaleString("en-ZA").replace(/\u00a0/g, ",")}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Section>
  );
}

/* 3 ── Referral ───────────────────────────────────────────────────────────────────────────────── */
export function ReferralPanel({ r }: { r: MyRewards }) {
  const [copied, setCopied] = useState(false);
  const link = typeof window !== "undefined" ? `${window.location.origin}/?ref=${r.referral.code}` : `/?ref=${r.referral.code}`;
  const copy = async () => {
    try { await navigator.clipboard.writeText(link); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch { /* ignore */ }
  };
  const share = async () => {
    if (navigator.share) {
      await navigator.share({ title: "Edge Swiss", text: `Spot the ball on Edge Swiss — we both get points. Code ${r.referral.code}`, url: link }).catch(() => null);
    } else copy();
  };
  return (
    <Section n="03" title="Refer a friend">
      <div className="grid gap-px border border-rule bg-rule md:grid-cols-[1.4fr_1fr]">
        <div className="bg-paper p-6">
          <p className="max-w-[46ch] text-[15px] leading-snug">
            Your friend gets <strong>{r.settings.referralReferredPoints} pts</strong> and you get <strong>{r.settings.referralReferrerPoints} pts</strong> when they complete their first paid order.
          </p>
          <div className="mt-5 flex flex-wrap items-stretch gap-2">
            <code className="flex items-center border border-rule-strong bg-paper-raised px-4 py-2 font-mono text-[18px] font-semibold tracking-[0.12em]">{r.referral.code || "—"}</code>
            <Button variant="ghost" onClick={copy} disabled={!r.referral.code}>{copied ? "Copied ✓" : "Copy link"}</Button>
            <Button onClick={share} disabled={!r.referral.code}>Share</Button>
          </div>
          <p className="mt-3 truncate font-mono text-[11px] text-ink-faint">{link}</p>
        </div>
        <dl className="grid grid-cols-2 gap-px bg-rule">
          <div className="bg-paper p-6"><dt><MetaLabel>Friends joined</MetaLabel></dt><dd className="mt-2 font-display text-[40px] font-bold leading-none tabular">{r.referral.count}</dd></div>
          <div className="bg-paper p-6"><dt><MetaLabel>Points earned</MetaLabel></dt><dd className="mt-2 font-display text-[40px] font-bold leading-none tabular">{r.referral.points.toLocaleString("en-ZA").replace(/\u00a0/g, ",")}</dd></div>
        </dl>
      </div>
    </Section>
  );
}

/* 4 ── Best pick ──────────────────────────────────────────────────────────────────────────────── */
function imageUrl(path: string) {
  if (path.startsWith("/") || path.startsWith("http")) return path;
  return `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/game-images/${path}`;
}

export function BestPick({ r }: { r: MyRewards }) {
  const b = r.best;
  if (!b) {
    return (
      <Section n="04" title="Best pick">
        <div className="flex aspect-[16/7] items-center justify-center border border-dashed border-rule bg-paper-raised p-6 text-center">
          <p className="max-w-[40ch] text-[14px] text-ink-muted">
            {r.stats.total_picks ? "Your best pick appears here once a round you played is judged." : "Your closest pick will be shown here, next to the judged ball centre."}
          </p>
        </div>
      </Section>
    );
  }
  // Crop (master px, the shared 3200×2133 space) around both points, at least 360px wide, kept inside the photo.
  const W = b.w ?? DEFAULT_MASTER.width, H = b.h ?? DEFAULT_MASTER.height;
  const d = distance({ x: b.x, y: b.y }, { x: b.jx, y: b.jy });
  const win = Math.min(H, Math.max(360, d * 5));
  const cx = Math.min(W - win / 2, Math.max(win / 2, (b.x + b.jx) / 2));
  const cy = Math.min(H - win / 2, Math.max(win / 2, (b.y + b.jy) / 2));
  const x0 = cx - win / 2, y0 = cy - win / 2;
  const pct = (v: number, o: number) => `${((v - o) / win) * 100}%`;
  return (
    <Section n="04" title="Best pick" aside={<MetaLabel>{b.round}{b.title ? ` · ${b.title}` : ""}</MetaLabel>}>
      <div className="grid gap-px border border-rule bg-rule md:grid-cols-[1.2fr_1fr]">
        <div className="relative aspect-square overflow-hidden bg-ink md:aspect-[4/3]">
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="relative aspect-square h-full max-w-full overflow-hidden">
              {b.image && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={imageUrl(b.image)} alt="" className="absolute max-w-none select-none"
                  style={{ width: `${(W / win) * 100}%`, height: `${(H / win) * 100}%`, left: `${(-x0 / win) * 100}%`, top: `${(-y0 / win) * 100}%` }} />
              )}
              <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
                <line x1={((b.x - x0) / win) * 100} y1={((b.y - y0) / win) * 100} x2={((b.jx - x0) / win) * 100} y2={((b.jy - y0) / win) * 100} stroke="white" strokeWidth="0.4" strokeDasharray="1.2 1" vectorEffect="non-scaling-stroke" />
              </svg>
              <span className="absolute h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-ink bg-lime shadow" style={{ left: pct(b.jx, x0), top: pct(b.jy, y0) }} title="Judged ball centre" />
              <span className="absolute -translate-x-1/2 -translate-y-1/2 text-[22px] font-bold leading-none text-signal drop-shadow" style={{ left: pct(b.x, x0), top: pct(b.y, y0) }} title="Your pick">✕</span>
            </div>
          </div>
        </div>
        <div className="flex flex-col justify-between gap-6 bg-paper p-6">
          <div>
            <MetaLabel>Distance from judged centre</MetaLabel>
            <p className="mt-2 font-display text-[56px] font-bold leading-none tracking-[-0.03em] tabular">{b.distance.toFixed(1)}<span className="text-[0.5em]">px</span></p>
            <p className="mt-2 font-mono text-[13px] text-ink-muted">{formatPercent(accuracyPercent(b.distance, r.settings.accuracyReferencePx))} accuracy · ticket {b.number}</p>
          </div>
          <ul className="space-y-2 text-[13px] text-ink-muted">
            <li className="flex items-center gap-2"><span className="font-bold text-signal">✕</span> Your pick</li>
            <li className="flex items-center gap-2"><span className="inline-block h-3 w-3 rounded-full border-2 border-ink bg-lime" /> Judged ball centre</li>
            <li className="font-mono text-[11px] text-ink-faint">Measured in master pixels ({W}×{H}).</li>
          </ul>
        </div>
      </div>
    </Section>
  );
}

/* 5 ── Accuracy trend ─────────────────────────────────────────────────────────────────────────── */
export function AccuracyTrend({ r }: { r: MyRewards }) {
  const rounds = r.stats.rounds;
  const pts = rounds.filter((x) => x.judged && x.avg_accuracy != null);
  const W = 640, H = 180, pad = 28;
  return (
    <Section n="05" title="Accuracy by round">
      {rounds.length === 0 ? (
        <div className="flex h-[180px] items-center justify-center border border-dashed border-rule bg-paper-raised text-[14px] text-ink-muted">
          One bar per round you play.
        </div>
      ) : (
        <div className="border border-rule p-4">
          <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Average accuracy per round">
            {[0, 50, 100].map((g) => {
              const y = pad + (1 - g / 100) * (H - pad * 2);
              return (
                <g key={g}>
                  <line x1={pad} x2={W - 4} y1={y} y2={y} stroke="var(--rule)" strokeWidth="1" />
                  <text x={0} y={y + 4} fontSize="10" fill="var(--ink-faint)" fontFamily="var(--font-mono)">{g}%</text>
                </g>
              );
            })}
            {rounds.map((x, i) => {
              const bw = Math.min(56, (W - pad - 8) / rounds.length - 10);
              const xc = pad + 8 + ((W - pad - 16) / rounds.length) * (i + 0.5);
              const v = x.avg_accuracy ?? 0;
              const h = x.judged ? (v / 100) * (H - pad * 2) : H - pad * 2;
              return (
                <g key={x.competition_id}>
                  {x.judged ? (
                    <rect x={xc - bw / 2} y={H - pad - h} width={bw} height={h} fill={pts.length && v === Math.max(...pts.map((p) => p.avg_accuracy as number)) ? "var(--lime)" : "var(--ink)"} />
                  ) : (
                    <rect x={xc - bw / 2} y={pad} width={bw} height={h} fill="none" stroke="var(--rule-strong)" strokeDasharray="3 3" />
                  )}
                  <text x={xc} y={x.judged ? H - pad - h - 6 : pad + h / 2} textAnchor="middle" fontSize="11" fill="var(--ink)" fontFamily="var(--font-mono)">
                    {x.judged ? `${v.toFixed(1)}%` : "Pending"}
                  </text>
                  <text x={xc} y={H - 8} textAnchor="middle" fontSize="10" fill="var(--ink-muted)" fontFamily="var(--font-mono)">{x.round}</text>
                </g>
              );
            })}
          </svg>
          <p className="mt-2 font-mono text-[11px] text-ink-faint">
            Accuracy = 1 − distance ÷ {r.settings.accuracyReferencePx}px. Picks from rounds not yet judged are revealed after judging.
          </p>
        </div>
      )}
    </Section>
  );
}
