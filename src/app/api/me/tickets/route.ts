import { errorResponse, requireMember } from "@/lib/auth-server";

export const dynamic = "force-dynamic";

/** The member's locked tickets (newest first) and recent orders. */
export async function GET(req: Request) {
  try {
    const me = await requireMember(req);
    const [{ data: tickets }, { data: orders }] = await Promise.all([
      me.sb.from("tickets").select("id, number, pick_x, pick_y, locked_at, voided, order_id, prizes(brand, model, slug), competitions(number, title, status, closes_at)")
        .eq("user_id", me.id).order("locked_at", { ascending: false }).limit(500),
      me.sb.from("orders").select("id, status, total_cents, created_at, paid_at, failure_reason").eq("user_id", me.id).order("created_at", { ascending: false }).limit(20),
    ]);
    return Response.json({ tickets: tickets ?? [], orders: orders ?? [] }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    return errorResponse(e);
  }
}
