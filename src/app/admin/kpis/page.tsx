import Link from "next/link";
import { supabaseService } from "@/lib/supabase-server";
import { KPI_RANGES, daysLeft, loadKpis, parseKpiQuery, pctChange, safeDiv, zar } from "@/lib/admin/kpis";
import { TrendChart } from "@/components/admin/TrendChart";

export const metadata = { title: "KPIs — Edge Swiss Admin", robots: { index: false } };
export const dynamic = "force-dynamic";

const lab = "font-mono text-[10px] uppercase tracking-[0.08em] text-ink-muted";
const sel = "border border-rule bg-paper px-2 py-2 text-[13px]";
const int = (n: number) => new Intl.NumberFormat("en-ZA").format(n);
const pct = (n: number) => `${n.toFixed(n && Math.abs(n) < 10 ? 1 : 0)}%`;

function Delta({ cur, prev }: { cur: number; prev: number }) {
  const d = pctChange(cur, prev);
  if (d === null) return <span className="text-ink-muted">new vs 0</span>;
  if (d === 0) return <span className="text-ink-muted">no change</span>;
  return <span className={d > 0 ? "text-green-700" : "text-signal"}>{d > 0 ? "▲" : "▼"} {pct(Math.abs(d))}</span>;
}

// TODO(auth): admin auth deferred by owner. Commercial data; gate before launch.
export default async function KpisPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(await searchParams)) if (typeof v === "string") sp.set(k, v);
  const q = parseKpiQuery(sp);
  const k = await loadKpis(supabaseService(), q);
  const c = k.current, p = k.previous;
  const aov = safeDiv(c.revenue_cents, c.orders), aovPrev = safeDiv(p.revenue_cents, p.orders);
  const cards: { label: string; value: string; cur: number; prev: number }[] = [
    { label: "Revenue (paid)", value: zar(c.revenue_cents), cur: c.revenue_cents, prev: p.revenue_cents },
    { label: "Orders", value: int(c.orders), cur: c.orders, prev: p.orders },
    { label: "Tickets sold", value: int(c.tickets), cur: c.tickets, prev: p.tickets },
    { label: "Avg order value", value: c.orders ? zar(Math.round(aov)) : "—", cur: aov, prev: aovPrev },
    { label: "New signups", value: int(c.signups), cur: c.signups, prev: p.signups },
    { label: "Verified users", value: int(c.verified), cur: c.verified, prev: p.verified },
    { label: "Active players", value: int(c.active_players), cur: c.active_players, prev: p.active_players },
  ];
  const f = k.funnel;
  const steps = [["Signed up", f.signups], ["Verified", f.verified], ["First purchase", f.first_purchase], ["Repeat purchase", f.repeat_purchase]] as const;
  const now = Date.now();

  return (
    <div className="min-h-screen bg-paper text-ink">
      <header className="border-b border-rule px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/admin" className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted hover:text-ink">← Admin</Link>
          <span className="text-rule">|</span>
          <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink">KPIs</span>
        </div>
        <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-signal">No auth · dev mode</span>
      </header>
      <main className="max-w-6xl mx-auto px-6 py-12">
        <h1 className="font-display text-[48px] font-medium leading-[0.92] tracking-[-0.045em] mb-2">KPIs</h1>
        <p className="text-ink-muted text-[14px] mb-8">{q.from} → {q.to} (SAST, inclusive). Compared with the previous {int(k.daily.length)} days.</p>

        <form method="get" className="mb-10 flex flex-wrap items-end gap-3" data-kpi-range>
          <div className="flex gap-1">
            {KPI_RANGES.filter((r) => r !== "custom").map((r) => (
              <Link key={r} href={`/admin/kpis?range=${r}`} className={`border px-3 py-2 font-mono text-[12px] ${q.range === r ? "border-ink bg-ink text-paper" : "border-rule hover:border-ink"}`}>{r}</Link>
            ))}
          </div>
          <input type="hidden" name="range" value="custom" />
          <label className="flex flex-col gap-1"><span className={lab}>From</span><input type="date" name="from" defaultValue={q.from} className={sel} required /></label>
          <label className="flex flex-col gap-1"><span className={lab}>To</span><input type="date" name="to" defaultValue={q.to} className={sel} required /></label>
          <button className={`border px-3 py-2 font-mono text-[12px] ${q.range === "custom" ? "border-ink bg-ink text-paper" : "border-ink"}`}>Custom</button>
        </form>

        <section className="grid grid-cols-2 gap-4 mb-12 sm:grid-cols-4" data-kpi-cards>
          {cards.map((x) => (
            <div key={x.label} className="border border-rule p-5">
              <div className="font-display text-[34px] font-semibold leading-none tracking-[-0.04em]">{x.value}</div>
              <div className={`mt-1 ${lab}`}>{x.label}</div>
              <div className="mt-2 font-mono text-[11px]"><Delta cur={x.cur} prev={x.prev} /></div>
            </div>
          ))}
        </section>

        <section className="mb-12">
          <h2 className="font-display text-[28px] font-medium tracking-[-0.02em] mb-1">Conversion funnel</h2>
          <p className="text-ink-muted text-[13px] mb-4">Cohort: members who signed up in this period. Purchase = a paid order or any ticket; repeat = 2+ paid orders.</p>
          <div className="space-y-2">
            {steps.map(([label, n], i) => {
              const ofTop = safeDiv(n, f.signups) * 100;
              const ofPrev = i === 0 ? 100 : safeDiv(n, steps[i - 1][1]) * 100;
              return (
                <div key={label} className="grid grid-cols-[160px_1fr_150px] items-center gap-3">
                  <span className="text-[13px]">{label}</span>
                  <div className="h-6 border border-rule"><div className="h-full bg-ink" style={{ width: `${Math.min(100, ofTop)}%` }} /></div>
                  <span className="font-mono text-[12px] text-right">{int(n)} · {i === 0 ? (f.signups ? "100%" : "—") : n || steps[i - 1][1] ? `${pct(ofPrev)} of prev` : "—"}</span>
                </div>
              );
            })}
          </div>
        </section>

        <section className="mb-12 grid gap-4 lg:grid-cols-3">
          <TrendChart title="Revenue" points={k.daily.map((d) => ({ day: d.day, value: d.revenue_cents }))} format={zar} />
          <TrendChart title="Tickets" points={k.daily.map((d) => ({ day: d.day, value: d.tickets }))} format={int} />
          <TrendChart title="Signups" points={k.daily.map((d) => ({ day: d.day, value: d.signups }))} format={int} />
        </section>

        <section>
          <h2 className="font-display text-[28px] font-medium tracking-[-0.02em] mb-1">Per competition period, and per prize</h2>
          <p className="text-ink-muted text-[13px] mb-4">Lifetime totals, with the selected date range in brackets. Indented rows are the prizes in each period (revenue = paid tickets × that prize's price). There is no overall ticket cap (only a per-person cap).</p>
          {k.competitions.length === 0 ? <p className="border border-rule p-6 text-ink-muted">No competition periods yet.</p> : (
            <div className="overflow-x-auto border border-rule">
              <table className="w-full text-[13px]">
                <thead><tr className={`${lab} text-left`}>{["Period / prize", "Status", "Tickets", "Sell-through", "Revenue", "Players", "Days left"].map((h) => <th key={h} className="px-3 py-2 border-b border-rule">{h}</th>)}</tr></thead>
                <tbody>
                  {k.competitions.map((x) => {
                    const left = daysLeft(x.closes_at, now);
                    return [
                      <tr key={x.id} className="border-b border-rule last:border-0 bg-ink/5">
                        <td className="px-3 py-2 font-semibold"><Link href={`/admin/competitions/${x.id}/picks`} className="hover:underline">{x.number}{x.title ? ` · ${x.title}` : ` · ${x.slug}`}</Link></td>
                        <td className="px-3 py-2 font-mono text-[11px] uppercase">{x.status}</td>
                        <td className="px-3 py-2 font-mono">{int(x.tickets_total)} <span className="text-ink-muted">({int(x.tickets_period)})</span></td>
                        <td className="px-3 py-2 font-mono text-ink-muted">no cap</td>
                        <td className="px-3 py-2 font-mono">{zar(x.revenue_cents)} <span className="text-ink-muted">({zar(x.revenue_period_cents)})</span></td>
                        <td className="px-3 py-2 font-mono">{int(x.players)}</td>
                        <td className="px-3 py-2 font-mono">{left === null ? "—" : x.closes_at && new Date(x.closes_at).getTime() < now ? "closed" : left}</td>
                      </tr>,
                      ...(x.prizes ?? []).map((pz) => (
                        <tr key={`${x.id}-${pz.prize_id}`} className="border-b border-rule last:border-0">
                          <td className="px-3 py-2 pl-8">{pz.name} <span className="text-ink-muted font-mono text-[11px]">{zar(pz.ticket_price_cents)}/ticket</span></td>
                          <td className="px-3 py-2" />
                          <td className="px-3 py-2 font-mono">{int(pz.tickets_total)} <span className="text-ink-muted">({int(pz.tickets_period)})</span></td>
                          <td className="px-3 py-2" />
                          <td className="px-3 py-2 font-mono">{zar(pz.revenue_cents)}</td>
                          <td className="px-3 py-2 font-mono">{int(pz.players)}</td>
                          <td className="px-3 py-2" />
                        </tr>
                      )),
                    ];
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
