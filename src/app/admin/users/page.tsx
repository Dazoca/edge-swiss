import Link from "next/link";
import { supabaseService } from "@/lib/supabase-server";
import { USER_PAGE_SIZES, listUsers, parseUserQuery, userQueryString, type UserQuery } from "@/lib/admin/users";

export const metadata = { title: "Users — Edge Swiss Admin", robots: { index: false } };
export const dynamic = "force-dynamic";

const fmt = (s: string) => new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "Africa/Johannesburg" }).format(new Date(s));
const sel = "border border-rule bg-paper px-2 py-2 text-[13px]";
const lab = "font-mono text-[10px] uppercase tracking-[0.08em] text-ink-muted";

// TODO(auth): admin auth deferred by owner. Contains member PII; gate before launch.
export default async function UsersPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(await searchParams)) if (typeof v === "string") sp.set(k, v);
  const q = parseUserQuery(sp);
  const { total, rows, counts } = await listUsers(supabaseService(), q);
  const pages = Math.max(1, Math.ceil(total / q.size));
  const sortLink = (s: UserQuery["sort"], label: string) => {
    const active = q.sort === s;
    const dir = active && q.dir === "desc" ? "asc" : "desc";
    return <Link href={`/admin/users${userQueryString(q, { sort: s, dir, page: 1 })}`} className={active ? "text-ink" : "hover:text-ink"}>{label}{active ? (q.dir === "asc" ? " ↑" : " ↓") : ""}</Link>;
  };
  const yn = (name: string, value: string, label: string) => (
    <label className="flex flex-col gap-1"><span className={lab}>{label}</span>
      <select name={name} defaultValue={value} className={sel}><option value="">Any</option><option value="yes">Yes</option><option value="no">No</option></select>
    </label>
  );
  return (
    <div className="min-h-screen bg-paper text-ink">
      <header className="border-b border-rule px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/admin" className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted hover:text-ink">← Admin</Link>
          <span className="text-rule">|</span>
          <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink">Users</span>
        </div>
        <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-signal">No auth · dev mode</span>
      </header>
      <main className="max-w-6xl mx-auto px-6 py-12">
        <h1 className="font-display text-[48px] font-medium leading-[0.92] tracking-[-0.045em] mb-8">Users</h1>
        <div className="grid grid-cols-2 gap-4 mb-10 sm:grid-cols-4">
          {[["Total", counts.total, ""], ["Verified", counts.verified, "?verified=yes"], ["Suspended", counts.suspended, "?suspended=yes"], ["Last 7 days", counts.last7, ""]].map(([l, v, h]) => (
            <Link key={String(l)} href={`/admin/users${h}`} className="border border-rule p-5 hover:border-ink">
              <div className="font-display text-[40px] font-semibold leading-none tracking-[-0.04em]">{v}</div>
              <div className={`mt-1 ${lab}`}>{l}</div>
            </Link>
          ))}
        </div>

        <form method="get" className="mb-6 flex flex-wrap items-end gap-3" data-users-filter>
          <label className="flex flex-col gap-1 grow min-w-[220px]"><span className={lab}>Search name, email, phone</span>
            <input name="q" defaultValue={q.q} className={sel} placeholder="name@example.co.za" />
          </label>
          {yn("verified", q.verified, "Verified")}
          {yn("suspended", q.suspended, "Suspended")}
          {yn("tickets", q.tickets, "Has tickets")}
          <label className="flex flex-col gap-1"><span className={lab}>Signed up from</span><input type="date" name="from" defaultValue={q.from} className={sel} /></label>
          <label className="flex flex-col gap-1"><span className={lab}>to</span><input type="date" name="to" defaultValue={q.to} className={sel} /></label>
          <label className="flex flex-col gap-1"><span className={lab}>Per page</span>
            <select name="size" defaultValue={String(q.size)} className={sel}>{USER_PAGE_SIZES.map((s) => <option key={s}>{s}</option>)}</select>
          </label>
          <input type="hidden" name="sort" value={q.sort} /><input type="hidden" name="dir" value={q.dir} />
          <button className="border-2 border-ink px-4 py-2 font-mono text-[11px] uppercase tracking-[0.08em] hover:bg-ink hover:text-paper">Apply</button>
          <Link href="/admin/users" className="px-2 py-2 font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted hover:text-ink">Reset</Link>
        </form>

        <div className={`mb-2 ${lab}`}>{total} matching</div>
        <div className="overflow-x-auto border-t border-ink">
          <table className="w-full text-[13px]">
            <thead><tr className={`${lab} text-left`}>
              <th className="py-2 pr-4">{sortLink("name", "Name")}</th><th className="py-2 pr-4">{sortLink("email", "Email")}</th><th className="py-2 pr-4">Phone</th>
              <th className="py-2 pr-4">{sortLink("created", "Signed up")}</th><th className="py-2 pr-4 text-right">{sortLink("tickets", "Tickets")}</th><th className="py-2">Status</th>
            </tr></thead>
            <tbody>
              {rows.map((u) => (
                <tr key={u.id} className="border-t border-rule" data-user-row={u.id}>
                  <td className="py-2 pr-4"><Link href={`/admin/users/${u.id}`} className="underline underline-offset-2 hover:text-signal">{[u.first_name, u.last_name].filter(Boolean).join(" ") || "(no name)"}</Link></td>
                  <td className="py-2 pr-4 break-all">{u.email}</td>
                  <td className="py-2 pr-4">{u.phone ?? "—"}</td>
                  <td className="py-2 pr-4 tabular-nums">{fmt(u.created_at)}</td>
                  <td className="py-2 pr-4 text-right tabular-nums">{u.tickets}</td>
                  <td className="py-2 font-mono text-[10px] uppercase tracking-[0.08em]">
                    {u.anonymised_at ? <span className="text-ink-muted">Anonymised</span> : u.suspended_at ? <span className="text-signal">Suspended</span> : <span>Active</span>}
                    {u.verified ? <span className="ml-2">· Verified</span> : null}
                  </td>
                </tr>
              ))}
              {!rows.length ? <tr><td colSpan={6} className="py-8 text-center text-ink-muted">No users match.</td></tr> : null}
            </tbody>
          </table>
        </div>
        <div className="mt-6 flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.08em]">
          {q.page > 1 ? <Link href={`/admin/users${userQueryString(q, { page: q.page - 1 })}`}>← Prev</Link> : <span />}
          <span className="text-ink-muted">Page {q.page} of {pages}</span>
          {q.page < pages ? <Link href={`/admin/users${userQueryString(q, { page: q.page + 1 })}`}>Next →</Link> : <span />}
        </div>
      </main>
    </div>
  );
}
