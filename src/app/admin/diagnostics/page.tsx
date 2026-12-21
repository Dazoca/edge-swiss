import Link from "next/link";
import { supabaseService } from "@/lib/supabase-server";
import { runDiagnostics, type DiagCheck } from "@/lib/admin/diagnostics";

export const metadata = { title: "Diagnostics — Edge Swiss Admin", robots: { index: false } };
export const dynamic = "force-dynamic";

const lab = "font-mono text-[10px] uppercase tracking-[0.08em] text-ink-muted";
const sel = "border border-rule bg-paper px-2 py-2 text-[13px]";
const when = (s: string | null | undefined) => (s ? new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Johannesburg" }).format(new Date(s)) : "—");
const bytes = (n: number) => (n < 1024 ? `${n} B` : n < 1048576 ? `${(n / 1024).toFixed(1)} KB` : `${(n / 1048576).toFixed(1)} MB`);
const s = (v: unknown) => (v === null || v === undefined ? "" : String(v));

const CHECKS: Record<string, { title: string; help: (d: number) => string; link: (r: Record<string, unknown>) => string | null; label: (r: Record<string, unknown>) => string }> = {
  no_game_image: { title: "Live / closing within 48h without a game image", help: () => "Players can't play without the public game image.", link: (r) => `/admin/judging/${s(r.id)}`, label: (r) => `${s(r.number)} ${s(r.title)} · ${s(r.status)} · closes ${when(s(r.closes_at))}` },
  no_judging: { title: "Closed with no judging started", help: (d) => `Closed more than ${d} days ago, no judge marks or result.`, link: (r) => `/admin/judging/${s(r.id)}`, label: (r) => `${s(r.number)} ${s(r.title)} · closed ${when(s(r.closes_at))}` },
  unpublished: { title: "Confirmed results not published", help: (d) => `Confirmed more than ${d} days ago.`, link: (r) => `/admin/judging/${s(r.competition_id)}`, label: (r) => `${s(r.number)} ${s(r.title)} · confirmed ${when(s(r.confirmed_at))}` },
  no_pick: { title: "Tickets without a pick", help: () => "Non-voided tickets with no X/Y coordinate.", link: (r) => `/admin/users/${s(r.user_id)}`, label: (r) => `Ticket ${s(r.number)}` },
  orphans: { title: "Orphaned storage objects", help: () => "Files in prize-images, winner-images or game-images not referenced by any row.", link: () => null, label: (r) => `${s(r.bucket_id)}/${s(r.name)} · ${bytes(Number(r.size) || 0)}` },
  prize_no_images: { title: "Prizes with no images", help: () => "Active prizes with an empty image list.", link: () => "/admin/prizes", label: (r) => `${s(r.brand)} ${s(r.model)} (${s(r.slug)})` },
  suspended_carts: { title: "Suspended users with open carts", help: () => "Cart items held by suspended members.", link: (r) => `/admin/users/${s(r.id)}`, label: (r) => `${s(r.email) || s(r.id)} · ${s(r.items)} items` },
};

function Dot({ ok }: { ok: boolean }) { return <span className={`inline-block h-2.5 w-2.5 rounded-full ${ok ? "bg-green-600" : "bg-signal"}`} />; }

// TODO(auth): admin auth deferred by owner. Shows env var names only, never values.
export default async function DiagnosticsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const days = Math.min(90, Math.max(1, Math.floor(Number(typeof sp.days === "string" ? sp.days : 3)) || 3));
  const action = typeof sp.action === "string" ? sp.action.slice(0, 100) : "";
  const d = await runDiagnostics(supabaseService(), { staleDays: days, action });
  const dep = d.deploy.data;
  const health = [
    { name: "Database round-trip", c: d.dbPing, detail: d.dbPing.ok ? `${d.dbPing.ms} ms` : d.dbPing.error },
    { name: "Storage API", c: d.storage, detail: d.storage.ok ? `${d.storage.data?.length ?? 0} buckets · ${d.storage.ms} ms` : d.storage.error },
    { name: "Auth admin API", c: d.auth, detail: d.auth.ok ? `${d.auth.ms} ms` : d.auth.error },
    { name: "Integrity queries", c: d.integrity, detail: d.integrity.ok ? `${d.integrity.ms} ms` : d.integrity.error },
  ];
  const missing = d.env.filter((e) => e.required && !e.present).length;
  const qs = (patch: Record<string, string>) => { const u = new URLSearchParams({ ...(days !== 3 ? { days: String(days) } : {}), ...(action ? { action } : {}), ...patch }); const x = u.toString(); return x ? `?${x}` : ""; };

  return (
    <div className="min-h-screen bg-paper text-ink">
      <header className="border-b border-rule px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/admin" className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted hover:text-ink">← Admin</Link>
          <span className="text-rule">|</span>
          <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink">Diagnostics</span>
        </div>
        <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-signal">No auth · dev mode</span>
      </header>
      <main className="max-w-6xl mx-auto px-6 py-12">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <h1 className="font-display text-[48px] font-medium leading-[0.92] tracking-[-0.045em] mb-2">Diagnostics</h1>
            <p className="text-ink-muted text-[13px]">Checked {when(d.at)} SAST. Each check has its own timeout.</p>
          </div>
          <Link href={`/admin/diagnostics${qs({ t: String(Date.now()) })}`} className="border-2 border-ink px-4 py-2 font-mono text-[12px] uppercase tracking-[0.08em] hover:bg-ink hover:text-paper" data-run-checks>Run checks</Link>
        </div>

        <section className="grid gap-4 mb-10 lg:grid-cols-2">
          <div className="border border-rule p-5">
            <h2 className={`${lab} mb-3`}>Health</h2>
            <ul className="space-y-2 text-[13px]">
              {health.map((h) => <li key={h.name} className="flex items-center justify-between gap-3"><span className="flex items-center gap-2"><Dot ok={h.c.ok} />{h.name}</span><span className="font-mono text-[12px] text-ink-muted text-right">{h.detail}</span></li>)}
            </ul>
            <h3 className={`${lab} mt-5 mb-2`}>Buckets</h3>
            {d.integrity.data?.buckets.length ? (
              <ul className="space-y-1 font-mono text-[12px]">
                {d.integrity.data.buckets.map((b) => <li key={b.id} className="flex justify-between"><span>{b.id} {b.public ? "" : <span className="text-ink-muted">(private)</span>}</span><span>{b.objects} obj · {bytes(b.bytes)}</span></li>)}
              </ul>
            ) : <p className="text-[13px] text-ink-muted">Unavailable.</p>}
          </div>
          <div className="border border-rule p-5">
            <h2 className={`${lab} mb-3`}>Deploy</h2>
            {dep ? (
              <dl className="grid grid-cols-[110px_1fr] gap-y-1 text-[13px]">
                <dt className="text-ink-muted">Commit</dt><dd className="font-mono">{dep.sha ? dep.sha.slice(0, 7) : "—"}</dd>
                <dt className="text-ink-muted">Message</dt><dd className="truncate" title={dep.message ?? ""}>{dep.message?.split("\n")[0] || "—"}</dd>
                <dt className="text-ink-muted">Branch</dt><dd className="font-mono">{dep.branch || "—"}</dd>
                <dt className="text-ink-muted">Environment</dt><dd className="font-mono">{dep.env || "—"}</dd>
                <dt className="text-ink-muted">Region</dt><dd className="font-mono">{dep.region || "—"}</dd>
                <dt className="text-ink-muted">Deployed</dt><dd>{when(dep.deployedAt)}{dep.state ? ` · ${dep.state}` : ""}</dd>
                <dt className="text-ink-muted">Source</dt><dd className="text-ink-muted">{dep.source}{dep.note ? ` — ${dep.note}` : ""}</dd>
              </dl>
            ) : <p className="text-[13px] text-signal">{d.deploy.error}</p>}
            <h3 className={`${lab} mt-5 mb-2`}>Environment variables {missing ? <span className="text-signal">· {missing} required missing</span> : null}</h3>
            <ul className="space-y-1 text-[12px]">
              {d.env.map((e) => <li key={e.name} className="flex items-center justify-between gap-2"><span className="flex items-center gap-2"><Dot ok={e.present || !e.required} /><span className="font-mono">{e.name}</span>{e.required ? "" : <span className="text-ink-muted">optional</span>}</span><span className={e.present ? "" : e.required ? "text-signal" : "text-ink-muted"}>{e.present ? "present" : "missing"}</span></li>)}
            </ul>
          </div>
        </section>

        <section className="mb-10">
          <div className="flex flex-wrap items-end justify-between gap-3 mb-4">
            <h2 className="font-display text-[28px] font-medium tracking-[-0.02em]">Data integrity</h2>
            <form method="get" className="flex items-end gap-2">
              {action && <input type="hidden" name="action" value={action} />}
              <label className="flex flex-col gap-1"><span className={lab}>Stale after (days)</span><input type="number" name="days" min={1} max={90} defaultValue={days} className={`${sel} w-24`} /></label>
              <button className="border border-ink px-3 py-2 font-mono text-[12px]">Apply</button>
            </form>
          </div>
          {!d.integrity.ok ? <p className="border border-signal p-4 text-signal text-[13px]">Integrity checks failed: {d.integrity.error}</p> : (
            <div className="grid gap-3 md:grid-cols-2">
              {d.integrity.data!.checks.map((c: DiagCheck) => {
                const m = CHECKS[c.key];
                if (!m) return null;
                return (
                  <details key={c.key} className={`border p-4 ${c.count ? "border-signal" : "border-rule"}`} open={c.count > 0 && c.count <= 5}>
                    <summary className="cursor-pointer flex items-center justify-between gap-3">
                      <span className="text-[14px]">{m.title}</span>
                      <span className={`font-mono text-[18px] ${c.count ? "text-signal" : "text-green-700"}`}>{c.count}{c.bytes ? <span className="text-[11px] text-ink-muted"> · {bytes(c.bytes)}</span> : null}</span>
                    </summary>
                    <p className="mt-1 text-[12px] text-ink-muted">{m.help(days)}</p>
                    {c.rows.length > 0 && <ul className="mt-2 space-y-1 text-[12px]">
                      {c.rows.map((r, i) => { const href = m.link(r); return <li key={i} className="truncate">{href ? <Link href={href} className="underline hover:no-underline">{m.label(r)}</Link> : <span className="font-mono">{m.label(r)}</span>}</li>; })}
                      {c.count > c.rows.length && <li className="text-ink-muted">…and {c.count - c.rows.length} more</li>}
                    </ul>}
                  </details>
                );
              })}
            </div>
          )}
        </section>

        <section>
          <div className="flex flex-wrap items-end justify-between gap-3 mb-4">
            <h2 className="font-display text-[28px] font-medium tracking-[-0.02em]">Audit log</h2>
            <form method="get" className="flex items-end gap-2">
              {days !== 3 && <input type="hidden" name="days" value={days} />}
              <label className="flex flex-col gap-1"><span className={lab}>Action</span>
                <select name="action" defaultValue={action} className={sel}><option value="">All actions</option>{(d.audit.data?.actions ?? []).map((a) => <option key={a}>{a}</option>)}</select>
              </label>
              <button className="border border-ink px-3 py-2 font-mono text-[12px]">Filter</button>
            </form>
          </div>
          {!d.audit.ok ? <p className="text-signal text-[13px]">Audit log unavailable: {d.audit.error}</p> : <>
            <div className={`mb-4 border p-4 text-[13px] ${d.audit.data!.error_count ? "border-signal" : "border-rule"}`}>
              <span className={lab}>Error-type entries</span>{" "}
              <span className="font-mono">{d.audit.data!.error_count}</span>
              {d.audit.data!.errors.length > 0 && <ul className="mt-2 space-y-1 font-mono text-[12px]">{d.audit.data!.errors.map((e) => <li key={e.id}>{when(e.created_at)} · {e.action} · {e.entity} {e.entity_id}</li>)}</ul>}
            </div>
            {d.audit.data!.rows.length === 0 ? <p className="border border-rule p-6 text-ink-muted text-[13px]">No audit entries{action ? ` for ${action}` : ""}.</p> : (
              <div className="overflow-x-auto border border-rule">
                <table className="w-full text-[12px]">
                  <thead><tr className={`${lab} text-left`}>{["When (SAST)", "Action", "Entity", "Id", "Actor"].map((h) => <th key={h} className="px-3 py-2 border-b border-rule">{h}</th>)}</tr></thead>
                  <tbody>{d.audit.data!.rows.map((r) => (
                    <tr key={r.id} className="border-b border-rule last:border-0">
                      <td className="px-3 py-1.5 whitespace-nowrap">{when(r.created_at)}</td>
                      <td className="px-3 py-1.5 font-mono"><Link href={`/admin/diagnostics${qs({ action: r.action })}`} className="hover:underline">{r.action}</Link></td>
                      <td className="px-3 py-1.5">{r.entity}</td>
                      <td className="px-3 py-1.5 font-mono text-ink-muted">{r.entity_id?.slice(0, 8) ?? "—"}</td>
                      <td className="px-3 py-1.5 font-mono text-ink-muted">{r.actor_user_id?.slice(0, 8) ?? "admin (no auth)"}</td>
                    </tr>))}
                  </tbody>
                </table>
              </div>
            )}
          </>}
        </section>
      </main>
    </div>
  );
}
