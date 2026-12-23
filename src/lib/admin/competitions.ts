import { adminAudit, adminFor } from "@/lib/admin-auth";
import type { SupabaseClient } from "@supabase/supabase-js";

// Admin only: gated by middleware.ts and requireAdmin() / the (secure) layout.
// Before launch, gate every /admin page and /api/admin route behind an admin session check.

export const ADMIN_STATUSES = ["draft", "scheduled", "live", "closed", "judging", "verifying", "published", "cancelled"] as const;
export type AdminStatus = (typeof ADMIN_STATUSES)[number] | "archived";

/** A prize in a competition period, with its own ticket price (and optional per-prize cap). */
export type PeriodPrizeInput = { prizeId: string; ticketPriceCents: number; maxPaidTicketsPerPerson?: number | null };
export type PeriodPrizeRow = { prize_id: string; ticket_price_cents: number; max_paid_tickets_per_person: number | null; sort_order: number };

/** A competition PERIOD: dates, title, status and the prizes on offer in it. */
export type CompetitionInput = {
  title?: string;
  slug?: string;
  number?: string;
  opensAt?: string;
  closesAt?: string;
  status?: string;
  maxPaidTicketsPerPerson?: number;
  maxFreeTicketsPerPerson?: number;
  prizes?: PeriodPrizeInput[];
};

export function slugify(s: string): string {
  return s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);
}

/** Validate and normalise a create/update payload. Returns an error message or the DB row. */
export function validate(input: CompetitionInput): { error: string } | { row: Record<string, unknown>; prizes: PeriodPrizeRow[] } {
  const title = (input.title ?? "").trim();
  const slug = slugify(input.slug?.trim() || title);
  if (!title) return { error: "Title is required" };
  if (!slug) return { error: "Slug is required" };
  const open = new Date(input.opensAt ?? "");
  const close = new Date(input.closesAt ?? "");
  if (isNaN(open.getTime()) || isNaN(close.getTime())) return { error: "Start and end date/time are required" };
  if (close <= open) return { error: "End must be after start" };
  const status = input.status ?? "draft";
  if (!(ADMIN_STATUSES as readonly string[]).includes(status)) return { error: `Invalid status: ${status}` };
  const maxPaid = Math.round(Number(input.maxPaidTicketsPerPerson ?? 100));
  const maxFree = Math.round(Number(input.maxFreeTicketsPerPerson ?? 0));
  if (!Number.isFinite(maxPaid) || maxPaid < 1) return { error: "Paid ticket cap must be at least 1" };
  if (!Number.isFinite(maxFree) || maxFree < 0) return { error: "Free ticket cap must be 0 or more" };
  const seen = new Set<string>();
  const prizes: PeriodPrizeRow[] = [];
  for (const p of input.prizes ?? []) {
    if (!p?.prizeId || seen.has(p.prizeId)) continue;
    seen.add(p.prizeId);
    const price = Math.round(Number(p.ticketPriceCents));
    if (!Number.isFinite(price) || price < 0) return { error: "Every prize needs a ticket price of 0 or more" };
    const cap = p.maxPaidTicketsPerPerson == null || (p.maxPaidTicketsPerPerson as unknown) === "" ? null : Math.round(Number(p.maxPaidTicketsPerPerson));
    if (cap !== null && (!Number.isFinite(cap) || cap < 1)) return { error: "A per-prize cap must be at least 1 (or empty)" };
    prizes.push({ prize_id: p.prizeId, ticket_price_cents: price, max_paid_tickets_per_person: cap, sort_order: prizes.length });
  }
  if (prizes.length === 0) return { error: "Add at least one prize to the period" };
  return {
    prizes,
    row: {
      title, slug, status,
      opens_at: open.toISOString(), closes_at: close.toISOString(),
      max_paid_tickets_per_person: maxPaid, max_free_tickets_per_person: maxFree,
    },
  };
}

export async function nextNumber(db: SupabaseClient): Promise<string> {
  const { data } = await db.from("competitions").select("number");
  const max = (data ?? []).reduce((m, r: { number: string }) => Math.max(m, Number(r.number.replace(/\D/g, "")) || 0), 0);
  return `N°${String(max + 1).padStart(3, "0")}`;
}

/**
 * Set the prizes in a period. Upserts the kept/new ones (price, cap, order) and removes the dropped ones.
 * A prize that already has tickets in the period cannot be removed (tickets reference it).
 */
export async function setPrizes(db: SupabaseClient, competitionId: string, prizes: PeriodPrizeRow[]) {
  const keep = prizes.map((p) => p.prize_id);
  const { data: existing, error: e0 } = await db.from("competition_prizes").select("prize_id").eq("competition_id", competitionId);
  if (e0) throw new Error(e0.message);
  const drop = (existing ?? []).map((r) => r.prize_id as string).filter((id) => !keep.includes(id));
  if (drop.length) {
    const { count } = await db.from("tickets").select("id", { count: "exact", head: true }).eq("competition_id", competitionId).in("prize_id", drop);
    if (count) throw new Error(`Cannot remove a prize that already has tickets in this period (${count} tickets)`);
    const del = await db.from("competition_prizes").delete().eq("competition_id", competitionId).in("prize_id", drop);
    if (del.error) throw new Error(del.error.message);
  }
  const up = await db.from("competition_prizes").upsert(prizes.map((p) => ({ competition_id: competitionId, ...p })), { onConflict: "competition_id,prize_id" });
  if (up.error) throw new Error(up.error.message);
}

/**
 * Make a period the one live period, atomically (Postgres function set_active_period): any other live
 * period becomes `others` ("closed" by default, or "scheduled").
 */
export async function setActive(db: SupabaseClient, id: string, others: "closed" | "scheduled" = "closed") {
  const { data, error } = await db.rpc("set_active_period", { p_id: id, p_others: others });
  if (error) throw new Error(error.message);
  return data as { live: string; deactivated: string[]; others_now: string };
}

export async function snapshot(db: SupabaseClient, id: string) {
  const { data } = await db.from("competitions").select("*, competition_prizes(prize_id, ticket_price_cents, max_paid_tickets_per_person, sort_order)").eq("id", id).maybeSingle();
  return data;
}

export async function audit(db: SupabaseClient, req: Request, action: string, entityId: string, before: unknown, after: unknown) {
  await adminAudit(db, req, action, entityId, after ?? before);
  const { error } = await db.from("audit_log").insert({
    actor_user_id: adminFor(req)?.id ?? null,
    action, entity: "competition", entity_id: entityId, before, after,
    ip: req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null,
    user_agent: req.headers.get("user-agent"),
  });
  if (error) console.error("audit_log insert failed", error);
}
