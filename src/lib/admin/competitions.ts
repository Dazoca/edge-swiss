import type { SupabaseClient } from "@supabase/supabase-js";

// TODO(auth): admin routes are deliberately unauthenticated for now (owner decision).
// Before launch, gate every /admin page and /api/admin route behind an admin session check.

export const ADMIN_STATUSES = ["draft", "scheduled", "live", "closed", "judging", "verifying", "published", "cancelled"] as const;
export type AdminStatus = (typeof ADMIN_STATUSES)[number] | "archived";

export type CompetitionInput = {
  title?: string;
  slug?: string;
  number?: string;
  opensAt?: string;
  closesAt?: string;
  status?: string;
  ticketPriceCents?: number;
  maxPaidTicketsPerPerson?: number;
  maxFreeTicketsPerPerson?: number;
  prizeIds?: string[];
};

export function slugify(s: string): string {
  return s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);
}

/** Validate and normalise a create/update payload. Returns an error message or the DB row. */
export function validate(input: CompetitionInput): { error: string } | { row: Record<string, unknown>; prizeIds: string[] } {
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
  const price = Math.round(Number(input.ticketPriceCents));
  if (!Number.isFinite(price) || price < 0) return { error: "Ticket price must be 0 or more" };
  const maxPaid = Math.round(Number(input.maxPaidTicketsPerPerson ?? 100));
  const maxFree = Math.round(Number(input.maxFreeTicketsPerPerson ?? 0));
  if (!Number.isFinite(maxPaid) || maxPaid < 1) return { error: "Paid ticket cap must be at least 1" };
  if (!Number.isFinite(maxFree) || maxFree < 0) return { error: "Free ticket cap must be 0 or more" };
  const prizeIds = Array.from(new Set((input.prizeIds ?? []).filter(Boolean)));
  if (prizeIds.length === 0) return { error: "Link at least one prize" };
  return {
    prizeIds,
    row: {
      title, slug, status,
      opens_at: open.toISOString(), closes_at: close.toISOString(),
      ticket_price_cents: price, max_paid_tickets_per_person: maxPaid, max_free_tickets_per_person: maxFree,
    },
  };
}

export async function nextNumber(db: SupabaseClient): Promise<string> {
  const { data } = await db.from("competitions").select("number");
  const max = (data ?? []).reduce((m, r: { number: string }) => Math.max(m, Number(r.number.replace(/\D/g, "")) || 0), 0);
  return `N°${String(max + 1).padStart(3, "0")}`;
}

export async function setPrizes(db: SupabaseClient, competitionId: string, prizeIds: string[], priceCents: number) {
  const del = await db.from("competition_prizes").delete().eq("competition_id", competitionId);
  if (del.error) throw new Error(del.error.message);
  const ins = await db.from("competition_prizes").insert(prizeIds.map((prize_id) => ({ competition_id: competitionId, prize_id, ticket_price_cents: priceCents })));
  if (ins.error) throw new Error(ins.error.message);
}

export async function snapshot(db: SupabaseClient, id: string) {
  const { data } = await db.from("competitions").select("*, competition_prizes(prize_id)").eq("id", id).maybeSingle();
  return data;
}

export async function audit(db: SupabaseClient, req: Request, action: string, entityId: string, before: unknown, after: unknown) {
  const { error } = await db.from("audit_log").insert({
    actor_user_id: null, // TODO(auth): set to the admin user id once admin auth exists
    action, entity: "competition", entity_id: entityId, before, after,
    ip: req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null,
    user_agent: req.headers.get("user-agent"),
  });
  if (error) console.error("audit_log insert failed", error);
}
