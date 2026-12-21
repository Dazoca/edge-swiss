import Link from "next/link";
import { notFound } from "next/navigation";
import { supabaseService } from "@/lib/supabase-server";
import { parseQuery, picksData, picksPage } from "@/lib/admin/picks";
import { PicksAdmin } from "@/components/admin/PicksAdmin";

export const metadata = { title: "Player coordinates — Edge Swiss Admin", robots: { index: false } };
export const dynamic = "force-dynamic";

// TODO(auth): admin auth deferred by owner. Contains player emails; gate before launch.
export default async function PicksPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { id } = await params;
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(await searchParams)) if (typeof v === "string") sp.set(k, v);
  const db = supabaseService();
  const data = await picksData(db, id);
  if (!data) notFound();
  const query = parseQuery(sp);
  const page = await picksPage(db, data.competition.id, query);
  const c = data.competition;
  return (
    <div className="min-h-screen bg-paper text-ink">
      <header className="border-b border-rule px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/admin/competitions" className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted hover:text-ink">← Competition periods</Link>
          <span className="text-rule">|</span>
          <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink">{c.number} · Player coordinates</span>
          <span className="text-rule">|</span>
          <Link href={`/admin/judging/${c.id}`} className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted hover:text-ink">Judging →</Link>
        </div>
        <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-signal">No auth · dev mode</span>
      </header>
      <main className="max-w-6xl mx-auto px-6 py-12">
        <div className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted mb-2">{c.number} · {c.status}</div>
        <h1 className="font-display text-[48px] font-medium leading-[0.92] tracking-[-0.045em] mb-10">{c.title ?? c.slug}</h1>
        <PicksAdmin data={data} initialPage={page} initialQuery={query} />
      </main>
    </div>
  );
}
