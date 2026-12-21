import Link from "next/link";
import { notFound } from "next/navigation";
import { supabaseService } from "@/lib/supabase-server";
import { judgingView } from "@/lib/admin/judging";
import { JudgeGame } from "@/components/admin/JudgeGame";

export const metadata = { title: "Judge — Edge Swiss", robots: { index: false } };
export const dynamic = "force-dynamic";

// TODO(auth): judges should sign in; for now a judge picks a slot and types their name.
export default async function JudgePage({ params }: { params: Promise<{ competition: string }> }) {
  const { competition } = await params;
  const view = await judgingView(supabaseService(), competition);
  if (!view) notFound();
  const c = view.competition;
  const open = c.status === "closed" || c.status === "judging";
  return (
    <div className="min-h-screen bg-paper text-ink">
      <header className="border-b border-rule px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href={`/admin/judging/${c.id}`} className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted hover:text-ink">← Competition</Link>
          <span className="text-rule">|</span>
          <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink">Judge game</span>
        </div>
        <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-signal">No auth · dev mode</span>
      </header>
      <main className="max-w-6xl mx-auto px-6 py-10">
        <div className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted mb-2">{c.number} · judge game</div>
        <h1 className="font-display text-[40px] font-medium leading-[0.92] tracking-[-0.045em] mb-6">{c.title ?? c.slug}</h1>
        {open || view.marks.length === 5 ? <JudgeGame view={view} /> : <p>This competition is {c.status}; it is not open for judging.</p>}
      </main>
    </div>
  );
}
