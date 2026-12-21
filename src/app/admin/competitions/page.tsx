import Link from "next/link";
import { supabaseService } from "@/lib/supabase-server";
import { CompetitionsManager, type AdminCompetition, type AdminPrize } from "@/components/admin/CompetitionsManager";

export const metadata = { title: "Competitions — Admin", robots: { index: false } };
export const dynamic = "force-dynamic";

// TODO(auth): admin is deliberately unauthenticated for now (owner decision). Gate before launch.
export default async function AdminCompetitionsPage() {
  let competitions: AdminCompetition[] = [];
  let prizes: AdminPrize[] = [];
  let loadError: string | null = null;
  try {
    const db = supabaseService();
    const [c, p, t] = await Promise.all([
      db.from("competitions").select("*, competition_prizes(prize_id)").order("number"),
      db.from("prizes").select("id, slug, brand, model").order("brand"),
      db.from("tickets").select("competition_id"),
    ]);
    if (c.error) throw new Error(c.error.message);
    if (p.error) throw new Error(p.error.message);
    const tally = new Map<string, number>();
    for (const r of t.data ?? []) tally.set(r.competition_id, (tally.get(r.competition_id) ?? 0) + 1);
    prizes = p.data ?? [];
    competitions = (c.data ?? []).map((r) => ({
      id: r.id, number: r.number, slug: r.slug, title: r.title ?? "", status: r.status,
      opensAt: r.opens_at, closesAt: r.closes_at, archivedAt: r.archived_at,
      ticketPriceCents: Number(r.ticket_price_cents),
      maxPaidTicketsPerPerson: r.max_paid_tickets_per_person,
      maxFreeTicketsPerPerson: r.max_free_tickets_per_person,
      prizeIds: (r.competition_prizes ?? []).map((l: { prize_id: string }) => l.prize_id),
      tickets: tally.get(r.id) ?? 0,
    }));
  } catch (e) {
    loadError = e instanceof Error ? e.message : String(e);
  }

  return (
    <div className="min-h-screen bg-paper text-ink">
      <header className="border-b border-rule px-6 py-4 flex items-center gap-3">
        <Link href="/admin" className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted hover:text-ink">← Admin</Link>
        <span className="text-rule">|</span>
        <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink">Competitions</span>
      </header>
      <main className="max-w-6xl mx-auto px-6 py-10">
        {loadError ? (
          <p className="font-mono text-[12px] text-signal">Could not load competitions: {loadError}</p>
        ) : (
          <CompetitionsManager initial={competitions} prizes={prizes} />
        )}
      </main>
    </div>
  );
}
