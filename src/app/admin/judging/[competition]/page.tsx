import Link from "next/link";
import { notFound } from "next/navigation";
import { supabaseService } from "@/lib/supabase-server";
import { judgingView } from "@/lib/admin/judging";
import { JudgingAdmin } from "@/components/admin/JudgingAdmin";
import { winnerView } from "@/lib/admin/winners";
import { WinnerPanel } from "@/components/admin/WinnerPanel";

export const metadata = { title: "Judging — Edge Swiss Admin", robots: { index: false } };
export const dynamic = "force-dynamic";

// TODO(auth): admin auth deferred by owner. "Confirm winner" must be owner-only once auth exists.
export default async function JudgingDetailPage({ params }: { params: Promise<{ competition: string }> }) {
  const { competition } = await params;
  const db = supabaseService();
  const [view, winner] = await Promise.all([judgingView(db, competition), winnerView(db, competition)]);
  if (!view) notFound();
  const c = view.competition;
  return (
    <div className="min-h-screen bg-paper text-ink">
      <header className="border-b border-rule px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/admin/judging" className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted hover:text-ink">← Judging</Link>
          <span className="text-rule">|</span>
          <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink">{c.number}</span>
        </div>
        <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-signal">No auth · dev mode</span>
      </header>
      <main className="max-w-5xl mx-auto px-6 py-12">
        <div className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted mb-2">{c.number} · {c.status}</div>
        <h1 className="font-display text-[48px] font-medium leading-[0.92] tracking-[-0.045em] mb-2">{c.title ?? c.slug}</h1>
        <p className="text-ink-muted mb-10 text-[15px]">{view.ticketCount} tickets · closes {new Date(c.closesAt).toLocaleString("en-GB")}</p>
        <JudgingAdmin view={view} />
        {winner ? <WinnerPanel key={JSON.stringify(winner.form) + winner.competitionStatus} view={winner} /> : null}
      </main>
    </div>
  );
}
