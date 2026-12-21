import Link from "next/link";
import { catalogue } from "@/lib/data";
import { CompetitionRow } from "@/components/admin/CompetitionRow";

export const metadata = { title: "Competitions — Admin", robots: { index: false } };

export default async function AdminCompetitionsPage() {
  const { prizes, competitions } = await catalogue();
  const rows = competitions.map((c) => ({
    competition: c,
    prize: prizes.find((p) => p.slug === c.prizeSlug)!,
  }));

  return (
    <div className="min-h-screen bg-paper text-ink">
      <header className="border-b border-rule px-6 py-4 flex items-center gap-3">
        <Link href="/admin" className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted hover:text-ink">← Admin</Link>
        <span className="text-rule">|</span>
        <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink">Competitions</span>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-10">
        <div className="mb-8">
          <h1 className="font-display text-[40px] font-medium leading-none tracking-[-0.03em]">Competitions</h1>
          <p className="mt-2 text-[13px] text-ink-muted">Set open/close periods. All competitions are always visible to players.</p>
        </div>

        <div className="hidden lg:grid grid-cols-[2fr_1fr_1fr_1fr_120px] gap-4 border-b-2 border-ink pb-2 mb-1">
          {["Prize", "Opens", "Closes", "Status", ""].map((h) => (
            <div key={h} className="font-mono text-[10px] uppercase tracking-[0.08em] text-ink-muted">{h}</div>
          ))}
        </div>

        <div className="divide-y divide-rule">
          {rows.map(({ competition, prize }) => (
            <CompetitionRow key={competition.slug} competition={competition} prize={prize} />
          ))}
        </div>
      </main>
    </div>
  );
}
