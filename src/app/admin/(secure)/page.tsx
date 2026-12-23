import { AdminPushTest } from "@/components/admin/AdminPushTest";
import { AdminWho } from "@/components/admin/AdminWho";
import Link from "next/link";
import { catalogue } from "@/lib/data";

export const metadata = { title: "Admin — Edge Swiss", robots: { index: false } };

export default async function AdminPage() {
  const { prizes, offers, period } = await catalogue();
  const live = offers.length;

  return (
    <div className="min-h-screen bg-paper text-ink">
      <header className="border-b border-rule px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/" className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted hover:text-ink">← Site</Link>
          <span className="text-rule">|</span>
          <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink">Edge Swiss Admin</span>
        </div>
        <AdminWho />
      </header>

      <main className="max-w-5xl mx-auto px-6 py-12">
        <h1 className="font-display text-[56px] font-medium leading-[0.92] tracking-[-0.045em] mb-2">Back office</h1>
        <p className="text-ink-muted mb-12 text-[15px]">Manage prizes and competition periods.</p>

        <div className="grid grid-cols-3 gap-4 mb-12">
          {[
            { label: "Prizes", value: prizes.length },
            { label: "Active period", value: period ? period.number : "None" },
            { label: "Prizes in period", value: live },
          ].map((s) => (
            <div key={s.label} className="border border-rule p-5">
              <div className="font-display text-[48px] font-semibold leading-none tracking-[-0.04em]">{s.value}</div>
              <div className="mt-1 font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted">{s.label}</div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Link href="/admin/prizes" className="group border-2 border-ink p-6 hover:bg-ink hover:text-paper transition-colors">
            <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-ink-muted group-hover:text-paper/60 mb-3">01</div>
            <h2 className="font-display text-[28px] font-medium leading-none tracking-[-0.02em] mb-2">Prizes</h2>
            <p className="text-[13px] text-ink-muted group-hover:text-paper/70">Add and edit prizes. Upload photos. Set prize value and cash alternative.</p>
            <div className="mt-4 font-mono text-[11px] uppercase tracking-[0.08em] text-ink group-hover:text-paper">{prizes.length} prizes →</div>
          </Link>

          <Link href="/admin/competitions" className="group border-2 border-ink p-6 hover:bg-ink hover:text-paper transition-colors">
            <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-ink-muted group-hover:text-paper/60 mb-3">02</div>
            <h2 className="font-display text-[28px] font-medium leading-none tracking-[-0.02em] mb-2">Competition periods</h2>
            <p className="text-[13px] text-ink-muted group-hover:text-paper/70">One live competition period at a time: its dates, its prizes and their ticket prices, and its game image.</p>
            <div className="mt-4 font-mono text-[11px] uppercase tracking-[0.08em] text-ink group-hover:text-paper">Competition periods →</div>
          </Link>

          <Link href="/admin/judging" className="group border-2 border-ink p-6 hover:bg-ink hover:text-paper transition-colors">
            <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-ink-muted group-hover:text-paper/60 mb-3">03</div>
            <h2 className="font-display text-[28px] font-medium leading-none tracking-[-0.02em] mb-2">Judging</h2>
            <p className="text-[13px] text-ink-muted group-hover:text-paper/70">Game images, the judges' Spot the Ball game, ranking and winner confirmation.</p>
            <div className="mt-4 font-mono text-[11px] uppercase tracking-[0.08em] text-ink group-hover:text-paper">Open judging →</div>
          </Link>

          <Link href="/admin/users" className="group border-2 border-ink p-6 hover:bg-ink hover:text-paper transition-colors">
            <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-ink-muted group-hover:text-paper/60 mb-3">04</div>
            <h2 className="font-display text-[28px] font-medium leading-none tracking-[-0.02em] mb-2">Users</h2>
            <p className="text-[13px] text-ink-muted group-hover:text-paper/70">Search members, tickets, orders and credit. Suspend, reinstate, edit, resend links, POPIA erasure.</p>
            <div className="mt-4 font-mono text-[11px] uppercase tracking-[0.08em] text-ink group-hover:text-paper">Open users →</div>
          </Link>

          <Link href="/admin/kpis" className="group border-2 border-ink p-6 hover:bg-ink hover:text-paper transition-colors">
            <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-ink-muted group-hover:text-paper/60 mb-3">05</div>
            <h2 className="font-display text-[28px] font-medium leading-none tracking-[-0.02em] mb-2">KPIs</h2>
            <p className="text-[13px] text-ink-muted group-hover:text-paper/70">Revenue, orders, tickets, signups and active players vs the previous period. Funnel, daily trends, per competition.</p>
            <div className="mt-4 font-mono text-[11px] uppercase tracking-[0.08em] text-ink group-hover:text-paper">Open KPIs →</div>
          </Link>

          <Link href="/admin/diagnostics" className="group border-2 border-ink p-6 hover:bg-ink hover:text-paper transition-colors">
            <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-ink-muted group-hover:text-paper/60 mb-3">06</div>
            <h2 className="font-display text-[28px] font-medium leading-none tracking-[-0.02em] mb-2">Diagnostics</h2>
            <p className="text-[13px] text-ink-muted group-hover:text-paper/70">Health of database, storage and auth. Deploy info, env presence, data integrity checks and recent audit activity.</p>
            <div className="mt-4 font-mono text-[11px] uppercase tracking-[0.08em] text-ink group-hover:text-paper">Run diagnostics →</div>
          </Link>

          <Link href="/admin/rewards" className="group border-2 border-ink p-6 hover:bg-ink hover:text-paper transition-colors">
            <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-ink-muted group-hover:text-paper/60 mb-3">07</div>
            <h2 className="font-display text-[28px] font-medium leading-none tracking-[-0.02em] mb-2">Rewards</h2>
            <p className="text-[13px] text-ink-muted group-hover:text-paper/70">Points value, earning rates, redemption cap, expiry and the master switch. Per-member ledger and manual adjustments.</p>
            <div className="mt-4 font-mono text-[11px] uppercase tracking-[0.08em] text-ink group-hover:text-paper">Open rewards →</div>
          </Link>
        </div>
        <AdminPushTest />
      </main>
    </div>
  );
}
