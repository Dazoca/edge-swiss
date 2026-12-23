import { AdminWho } from "@/components/admin/AdminWho";
import Link from "next/link";
import { supabaseService } from "@/lib/supabase-server";
import { toForm } from "@/lib/admin/prize-row";
import { PrizesList, type PrizeListItem } from "@/components/admin/PrizesList";

export const metadata = { title: "Prizes — Admin", robots: { index: false } };
export const dynamic = "force-dynamic";

// Admin only: gated by middleware.ts and requireAdmin() / the (secure) layout.
export default async function AdminPrizesPage() {
  let prizes: PrizeListItem[] = [];
  let loadError: string | null = null;
  try {
    const db = supabaseService();
    const { data, error } = await db.from("prizes").select("*, competition_prizes(competitions(number))").order("brand").order("model");
    if (error) throw new Error(error.message);
    prizes = (data ?? []).map((r) => ({
      ...toForm(r),
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      competitions: ((r.competition_prizes ?? []) as any[]).map((l) => l.competitions?.number).filter(Boolean),
    }));
  } catch (e) {
    loadError = e instanceof Error ? e.message : String(e);
  }

  return (
    <div className="min-h-screen bg-paper text-ink">
      <header className="border-b border-rule px-6 py-4 flex items-center gap-3">
        <Link href="/admin" className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted hover:text-ink">← Admin</Link>
        <span className="text-rule">|</span>
        <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink">Prizes</span>
        <span className="ml-auto"><AdminWho /></span>
      </header>
      <main className="max-w-5xl mx-auto px-6 py-10">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <h1 className="font-display text-[40px] font-medium leading-none tracking-[-0.03em]">Prizes</h1>
          <Link href="/admin/prizes/new" className="border-2 border-ink px-5 py-2 font-mono text-[11px] uppercase tracking-[0.08em] hover:bg-ink hover:text-paper transition-colors">+ New prize</Link>
        </div>
        {loadError ? <p className="mb-4 font-mono text-[11px] text-signal">Could not load prizes: {loadError}</p> : null}
        <PrizesList prizes={prizes} />
      </main>
    </div>
  );
}
