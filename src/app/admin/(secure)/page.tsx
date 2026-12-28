import Link from "next/link";
import { AdminShell, type AdminSection } from "@/components/admin/AdminShell";
import { AdminPushTest } from "@/components/admin/AdminPushTest";
import { TrendChart } from "@/components/admin/TrendChart";
import { catalogue } from "@/lib/data";
import { supabaseService } from "@/lib/supabase-server";
import { loadKpis, pctChange, parseKpiQuery, sastToday, zar } from "@/lib/admin/kpis";

export const metadata = { title: "Admin — Edge Swiss", robots: { index: false } };
export const dynamic = "force-dynamic";

const int = (n: number) => new Intl.NumberFormat("en-ZA").format(n);
const pct = (n: number) => `${n.toFixed(n && Math.abs(n) < 10 ? 1 : 0)}%`;

/** A big number with its movement vs the previous period. */
function Stat({ label, value, cur, prev, note }: { label: string; value: string; cur?: number; prev?: number; note?: string }) {
  const d = cur != null && prev != null ? pctChange(cur, prev) : null;
  return (
    <div className="edge-admin__stat">
      <div className="edge-admin__statlabel">{label}</div>
      <div className="edge-admin__statvalue">{value}</div>
      <div className="edge-admin__statdelta">
        {d == null ? <span className="text-ink-muted">{note ?? "—"}</span>
          : d === 0 ? <span className="text-ink-muted">no change</span>
          : <span className={d > 0 ? "text-ok" : "text-signal"}>{d > 0 ? "▲" : "▼"} {pct(Math.abs(d))} <span className="text-ink-muted">vs prev</span></span>}
      </div>
    </div>
  );
}

/** A "needs attention" row — one thing to do, one click to get there. */
function Todo({ href, title, detail, tone }: { href: string; title: string; detail: string; tone: "warn" | "info" | "ok" }) {
  return (
    <Link href={href} className="edge-admin__todo" data-tone={tone}>
      <span className="edge-admin__todotitle">{title}</span>
      <span className="edge-admin__tododetail">{detail}</span>
      <span className="edge-admin__todogo" aria-hidden>→</span>
    </Link>
  );
}

export default async function AdminPage() {
  const { prizes, offers, period } = await catalogue();
  const live = offers.length;
  const db = supabaseService();

  // Last 30 days of trading + the live round's shape.
  const q = parseKpiQuery(new URLSearchParams({ range: "30d" }));
  let k = null as Awaited<ReturnType<typeof loadKpis>> | null;
  try { k = await loadKpis(db, q); } catch { k = null; }

  // The live competition row (its uuid keys tickets) and the judging state.
  const liveComp = period ? await db.from("competitions").select("id, number, status").eq("number", period.number).maybeSingle() : null;
  const liveId = liveComp && !liveComp.error ? liveComp.data?.id ?? null : null;
  const [tickets, closedComp, results] = await Promise.all([
    liveId ? db.from("tickets").select("id", { count: "exact", head: true }).eq("competition_id", liveId).eq("voided", false) : Promise.resolve({ count: 0 }),
    db.from("competitions").select("id, number, status").in("status", ["closed", "judging"]).limit(1).maybeSingle(),
    db.from("results").select("status", { count: "exact", head: true }).neq("status", "confirmed"),
  ]);
  const lc = (tickets as { count?: number }).count ?? 0;
  const cc = closedComp && !("error" in closedComp) ? (closedComp as { data?: { id: string; number: string; status: string } | null }).data : null;

  const c = k?.current, p = k?.previous;
  const daily = k?.daily ?? [];
  const closesAt = period?.closesAt ? new Date(period.closesAt) : null;
  const daysToClose = closesAt ? Math.max(0, Math.ceil((closesAt.getTime() - Date.now()) / 86_400_000)) : null;

  return (
    <AdminShell section={"dashboard" as AdminSection}>
      <div className="edge-admin__head">
        <div>
          <h1 className="edge-admin__h1">Dashboard</h1>
          <p className="edge-admin__sub">The numbers at a glance, and what needs doing.</p>
        </div>
        <Link href="/admin/kpis" className="edge-admin__cta">Full KPIs →</Link>
      </div>

      {/* 1 ─ the headline numbers, 30 days, with movement */}
      <section aria-label="Headline numbers" className="edge-admin__stats">
        <Stat label="Revenue (paid)" value={c ? zar(c.revenue_cents) : "—"} cur={c?.revenue_cents} prev={p?.revenue_cents} />
        <Stat label="Orders" value={c ? int(c.orders) : "—"} cur={c?.orders} prev={p?.orders} />
        <Stat label="Tickets sold" value={c ? int(c.tickets) : "—"} cur={c?.tickets} prev={p?.tickets} />
        <Stat label="Active players" value={c ? int(c.active_players) : "—"} cur={c?.active_players} prev={p?.active_players} />
        <Stat label="New signups" value={c ? int(c.signups) : "—"} cur={c?.signups} prev={p?.signups} />
      </section>

      {/* 2 ─ the live competition, front and centre */}
      <section aria-label="Live competition" className="edge-admin__live">
        <div className="edge-admin__livehead">
          <span className="edge-admin__livelabel">{period ? `${period.number} · live` : "No live period"}</span>
          {period ? <span className="edge-admin__livedays">{daysToClose == null ? "" : daysToClose === 0 ? "Closes today" : `Closes in ${daysToClose} ${daysToClose === 1 ? "day" : "days"}`}</span> : null}
        </div>
        <div className="edge-admin__livebody">
          <div className="edge-admin__liveitem">
            <span className="edge-admin__livenum">{int(lc)}</span>
            <span className="edge-admin__livenote">tickets in the live round</span>
          </div>
          <div className="edge-admin__liveitem">
            <span className="edge-admin__livenum">{int(live)}</span>
            <span className="edge-admin__livenote">prizes on offer</span>
          </div>
          <div className="edge-admin__liveitem">
            <span className="edge-admin__livenum">{int(prizes.length)}</span>
            <span className="edge-admin__livenote">prizes in the catalogue</span>
          </div>
          <div className="edge-admin__liveitem">
            <span className="edge-admin__livenum">{int(cc?.number ? 1 : 0)}{cc ? <span className="edge-admin__livesub"> {cc.number}</span> : null}</span>
            <span className="edge-admin__livenote">awaiting judging</span>
          </div>
        </div>
      </section>

      {/* 3 ─ what needs doing, each a link */}
      <section aria-label="Needs attention" className="edge-admin__todos">
        {cc ? (
          <Todo href="/admin/judging" tone="warn" title={`${cc.number} is ${cc.status} — not judged yet`} detail="Open judging to place the five marks and confirm the winner." />
        ) : null}
        {!period ? (
          <Todo href="/admin/competitions" tone="warn" title="No live competition period" detail="Create or open a period so players have something to play." />
        ) : null}
        {results && (results as { count?: number }).count ? (
          <Todo href="/admin/judging" tone="warn" title={`${(results as { count: number }).count} unconfirmed result${(results as { count: number }).count === 1 ? "" : "s"}`} detail="Confirm or review before it goes out." />
        ) : null}
        {cc ? null : (period ? <Todo href="/admin/judging" tone="ok" title="Nothing coming up for judging" detail="The live round closes on its date; come back then." /> : null)}
      </section>

      {/* 4 ─ the last 30 days at a glance */}
      {daily.length > 0 ? (
        <section aria-label="Last 30 days" className="edge-admin__trend">
          <div className="edge-admin__trendhead">
            <h2 className="edge-admin__h2">The last 30 days</h2>
            <Link href="/admin/kpis" className="edge-admin__cta edge-admin__cta--sm">KPIs →</Link>
          </div>
          <TrendChart
            title="Revenue by day"
            points={daily.map((d) => ({ day: d.day, value: d.revenue_cents / 100 }))}
            format={(n) => `R${new Intl.NumberFormat("en-ZA", { maximumFractionDigits: 0 }).format(n)}`}
          />
        </section>
      ) : null}

      {/* 5 ─ jump into a section */}
      <section aria-label="Sections" className="edge-admin__sections">
        {[
          { id: "competitions", label: "Competition periods", href: "/admin/competitions", hint: "Dates, prizes, ticket prices, game image." },
          { id: "prizes", label: "Prizes", href: "/admin/prizes", hint: "The catalogue, photos, values, cash alternative." },
          { id: "judging", label: "Judging", href: "/admin/judging", hint: "Game images, the five marks, ranking, winner." },
          { id: "users", label: "Users", href: "/admin/users", hint: "Members, tickets, orders, credit." },
          { id: "kpis", label: "KPIs", href: "/admin/kpis", hint: "Revenue, funnel, daily trends, per competition." },
          { id: "rewards", label: "Rewards", href: "/admin/rewards", hint: "Points, earning rates, redemption, ledger." },
          { id: "diagnostics", label: "Diagnostics", href: "/admin/diagnostics", hint: "Health, deploy info, integrity checks, audit." },
        ].map((s) => (
          <Link key={s.id} href={s.href} className="edge-admin__section">
            <span className="edge-admin__sectiontitle">{s.label}</span>
            <span className="edge-admin__sectionhint">{s.hint}</span>
          </Link>
        ))}
      </section>

      <AdminPushTest />
    </AdminShell>
  );
}
