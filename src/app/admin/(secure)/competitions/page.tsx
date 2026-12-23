import { AdminWho } from "@/components/admin/AdminWho";
import Link from "next/link";
import { supabaseService } from "@/lib/supabase-server";
import { CompetitionsManager, type AdminCompetition, type AdminPrize } from "@/components/admin/CompetitionsManager";
import { DiscountTiersPanel, type TierPeriod } from "@/components/admin/DiscountTiersPanel";
import { parseTiers } from "@/lib/discount";

export const metadata = { title: "Competition periods — Admin", robots: { index: false } };
export const dynamic = "force-dynamic";

// Admin only: gated by middleware.ts and requireAdmin() / the (secure) layout.
export default async function AdminCompetitionsPage() {
  let competitions: AdminCompetition[] = [];
  let prizes: AdminPrize[] = [];
  let tierPeriods: TierPeriod[] = [];
  let loadError: string | null = null;
  try {
    const db = supabaseService();
    const [c, p, t] = await Promise.all([
      db.from("competitions").select("*, competition_prizes(prize_id, ticket_price_cents, max_paid_tickets_per_person, sort_order)").order("number"),
      db.from("prizes").select("id, slug, brand, model").order("brand"),
      db.from("tickets").select("competition_id, prize_id"),
    ]);
    if (c.error) throw new Error(c.error.message);
    if (p.error) throw new Error(p.error.message);
    const tally = new Map<string, number>();
    const perPrize = new Map<string, number>();
    for (const r of t.data ?? []) {
      tally.set(r.competition_id, (tally.get(r.competition_id) ?? 0) + 1);
      perPrize.set(`${r.competition_id}:${r.prize_id}`, (perPrize.get(`${r.competition_id}:${r.prize_id}`) ?? 0) + 1);
    }
    prizes = p.data ?? [];
    tierPeriods = (c.data ?? []).filter((r) => !r.archived_at).map((r) => ({ id: r.id, number: r.number, title: r.title ?? "", status: r.status, tiers: parseTiers(r.discount_tiers) }));
    competitions = (c.data ?? []).map((r) => ({
      id: r.id, number: r.number, slug: r.slug, title: r.title ?? "", status: r.status,
      opensAt: r.opens_at, closesAt: r.closes_at, archivedAt: r.archived_at,
      maxPaidTicketsPerPerson: r.max_paid_tickets_per_person,
      maxFreeTicketsPerPerson: r.max_free_tickets_per_person,
      prizes: [...(r.competition_prizes ?? [])]
        .sort((a: { sort_order: number }, b: { sort_order: number }) => a.sort_order - b.sort_order)
        .map((l: { prize_id: string; ticket_price_cents: number; max_paid_tickets_per_person: number | null }) => ({
          prizeId: l.prize_id, ticketPriceCents: Number(l.ticket_price_cents), maxPaidTicketsPerPerson: l.max_paid_tickets_per_person,
          tickets: perPrize.get(`${r.id}:${l.prize_id}`) ?? 0,
        })),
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
        <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink">Competition periods</span>
        <span className="ml-auto"><AdminWho /></span>
      </header>
      <main className="max-w-6xl mx-auto px-6 py-10">
        {loadError ? (
          <p className="font-mono text-[12px] text-signal">Could not load competition periods: {loadError}</p>
        ) : (
          <>
            <CompetitionsManager initial={competitions} prizes={prizes} />
            <DiscountTiersPanel periods={tierPeriods} />
          </>
        )}
      </main>
    </div>
  );
}
