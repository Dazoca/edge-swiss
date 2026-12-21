import Link from "next/link";
import { notFound } from "next/navigation";
import { supabaseService } from "@/lib/supabase-server";
import { userDetail } from "@/lib/admin/users";
import { UserActions } from "@/components/admin/UserActions";

export const metadata = { title: "User — Edge Swiss Admin", robots: { index: false } };
export const dynamic = "force-dynamic";

const fmt = (s: string | null | undefined, time = false) =>
  s ? new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", year: "numeric", ...(time ? { hour: "2-digit", minute: "2-digit" } : {}), timeZone: "Africa/Johannesburg" }).format(new Date(s)) : "—";
const rand = (c: number) => `R ${(Number(c) / 100).toLocaleString("en-ZA", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const lab = "font-mono text-[10px] uppercase tracking-[0.08em] text-ink-muted";
const H = ({ n, children }: { n: string; children: React.ReactNode }) => <h2 className="mt-14 mb-4 border-b border-ink pb-2 font-mono text-[11px] uppercase tracking-[0.08em]">{`{${n}} `}{children}</h2>;

// TODO(auth): admin auth deferred by owner. Contains member PII; gate before launch.
export default async function UserPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const d = await userDetail(supabaseService(), id);
  if (!d) notFound();
  const p = d.profile as Record<string, any>;
  const name = [p.first_name, p.last_name].filter(Boolean).join(" ") || "(no name)";
  const idVerif = d.verifications.find((v: any) => ["id_number", "id_document"].includes(v.type) && v.status === "verified");
  const byComp = new Map<string, any[]>();
  for (const t of d.tickets as any[]) byComp.set(t.competition_id, [...(byComp.get(t.competition_id) ?? []), t]);
  const rows: [string, React.ReactNode][] = [
    ["Name", name], ["Email", p.email ?? "—"], ["Phone", p.phone ?? "—"], ["Signed up", fmt(p.created_at, true)],
    ["Last sign-in", fmt(d.auth?.lastSignInAt, true)], ["Sign-in methods", d.auth?.providers.join(", ") || "—"],
    ["Marketing consent", p.marketing_consent_at ? `Yes, since ${fmt(p.marketing_consent_at)}` : "No"],
    ["Publicity consent", p.publicity_consent == null || p.publicity_consent === "" ? "Not given" : String(p.publicity_consent)],
    ["Age / ID", idVerif ? `Verified ${fmt(idVerif.reviewed_at ?? idVerif.created_at)}` : p.sa_id_on_file ? "ID number on file, not verified" : "Not verified"],
    ["Excluded", p.is_excluded ? "Yes" : "No"],
    ["Status", p.anonymised_at ? `Anonymised ${fmt(p.anonymised_at, true)}` : p.suspended_at ? `Suspended ${fmt(p.suspended_at, true)} — ${p.suspended_reason ?? ""}` : "Active"],
  ];
  return (
    <div className="min-h-screen bg-paper text-ink">
      <header className="border-b border-rule px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/admin/users" className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted hover:text-ink">← Users</Link>
          <span className="text-rule">|</span>
          <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink">Member</span>
        </div>
        <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-signal">No auth · dev mode</span>
      </header>
      <main className="max-w-6xl mx-auto px-6 py-12">
        <div className={`${lab} mb-2`}>{p.id}</div>
        <h1 className="font-display text-[48px] font-medium leading-[0.92] tracking-[-0.045em] mb-2" data-user-name>{name}</h1>
        {p.suspended_at ? <div className="mb-6 inline-block bg-signal px-2 py-1 font-mono text-[11px] uppercase tracking-[0.08em] text-paper" data-user-suspended>{p.anonymised_at ? "Anonymised" : "Suspended"}</div> : null}

        <div className="mt-8 grid gap-12 lg:grid-cols-2">
          <dl className="border-t border-ink">
            {rows.map(([k, v]) => (
              <div key={k} className="flex items-baseline justify-between gap-6 border-b border-rule py-3">
                <dt className={lab}>{k}</dt><dd className="text-right text-[14px] break-all">{v}</dd>
              </div>
            ))}
          </dl>
          <UserActions id={p.id} suspended={!!p.suspended_at} anonymised={!!p.anonymised_at}
            profile={{ first_name: p.first_name ?? "", last_name: p.last_name ?? "", email: p.email ?? "", phone: p.phone ?? "" }} />
        </div>

        <H n="01">Tickets · {d.tickets.length}</H>
        {byComp.size ? [...byComp].map(([cid, ts]) => {
          const c = d.competitions[cid];
          return (
            <div key={cid} className="mb-4 flex flex-wrap items-baseline justify-between gap-3 border-b border-rule pb-3 text-[14px]">
              <span>{c ? `${c.number} · ${c.title ?? c.slug}` : cid} <span className={lab}>({c?.status})</span></span>
              <span className="tabular-nums">{ts.length} tickets{ts.some((t) => t.voided) ? ` · ${ts.filter((t) => t.voided).length} void` : ""}</span>
              <Link href={`/admin/competitions/${cid}/picks?player=${p.id}`} className="font-mono text-[11px] uppercase tracking-[0.08em] underline">Picks →</Link>
            </div>
          );
        }) : <p className="text-ink-muted text-[14px]">No tickets.</p>}

        <H n="02">Orders and payments · {d.orders.length}</H>
        {d.orders.length ? (
          <table className="w-full text-[13px]"><thead><tr className={`${lab} text-left`}><th className="py-2">Date</th><th>Status</th><th className="text-right">Total</th><th className="text-right">Credit used</th><th className="pl-4">Payment ref</th></tr></thead>
            <tbody>{(d.orders as any[]).map((o) => (
              <tr key={o.id} className="border-t border-rule"><td className="py-2">{fmt(o.created_at, true)}</td><td>{o.status}</td>
                <td className="text-right tabular-nums">{rand(o.total_cents ?? o.amount_cents ?? 0)}</td><td className="text-right tabular-nums">{rand(o.credit_applied_cents ?? 0)}</td>
                <td className="pl-4 break-all">{o.payment_ref ?? o.paystack_reference ?? o.provider_ref ?? "—"}</td></tr>
            ))}</tbody></table>
        ) : <p className="text-ink-muted text-[14px]">No orders.</p>}

        <H n="03">Credit ledger · balance {rand(d.balanceCents)}</H>
        {d.ledger.length ? (
          <table className="w-full text-[13px]"><tbody>{(d.ledger as any[]).map((l) => (
            <tr key={l.id} className="border-t border-rule"><td className="py-2">{fmt(l.created_at, true)}</td><td>{l.reason ?? l.type ?? ""}</td><td className="text-right tabular-nums">{rand(l.amount_cents)}</td></tr>
          ))}</tbody></table>
        ) : <p className="text-ink-muted text-[14px]">No credit entries.</p>}

        <H n="04">Wins · {d.wins.length}</H>
        {d.wins.length ? (d.wins as any[]).map((w) => {
          const c = d.competitions[w.competition_id];
          return <div key={w.id} className="border-b border-rule py-2 text-[14px]">{c ? `${c.number} · ${c.title ?? c.slug}` : w.competition_id} — verification {w.verification_status}, {w.prize_choice ?? "choice pending"}, fulfilment {w.fulfilment_status} · <Link className="underline" href={`/admin/winners`}>Winners →</Link></div>;
        }) : <p className="text-ink-muted text-[14px]">No wins.</p>}

        <H n="05">Verifications</H>
        {d.verifications.length ? (d.verifications as any[]).map((v) => <div key={v.id} className="border-b border-rule py-2 text-[14px]">{v.type} · {v.status} · {fmt(v.reviewed_at ?? v.created_at)}</div>)
          : <p className="text-ink-muted text-[14px]">None. The ID number itself is never shown here.</p>}

        <H n="06">Audit history</H>
        {d.audit.length ? (d.audit as any[]).map((a) => (
          <details key={a.id} className="border-b border-rule py-2 text-[13px]">
            <summary className="cursor-pointer"><span className="tabular-nums">{fmt(a.created_at, true)}</span> · <span className="font-mono">{a.action}</span>{a.ip ? <span className="text-ink-muted"> · {a.ip}</span> : null}</summary>
            <pre className="mt-2 overflow-x-auto bg-ink/5 p-3 text-[11px]">{JSON.stringify({ before: a.before, after: a.after }, null, 2)}</pre>
          </details>
        )) : <p className="text-ink-muted text-[14px]">No admin actions yet.</p>}
      </main>
    </div>
  );
}
