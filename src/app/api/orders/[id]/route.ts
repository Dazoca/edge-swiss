import { errorResponse, HttpError, requireMember } from "@/lib/auth-server";

export const dynamic = "force-dynamic";

/** One of the member's orders with its lines and (once paid) tickets. */
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const me = await requireMember(req);
    const { data: o } = await me.sb.from("orders")
      .select("id, status, total_cents, provider, failure_reason, created_at, paid_at, competition_id, competitions(number, title)")
      .eq("id", id).eq("user_id", me.id).maybeSingle();
    if (!o) throw new HttpError(404, "Order not found.");
    const [{ data: lines }, { data: tickets }] = await Promise.all([
      me.sb.from("order_lines").select("line_no, prize_id, pick_x, pick_y, price_cents, prizes(brand, model, slug)").eq("order_id", id).order("line_no"),
      me.sb.from("tickets").select("id, number, prize_id, pick_x, pick_y, locked_at, prizes(brand, model, slug)").eq("order_id", id).order("number"),
    ]);
    return Response.json({ order: o, lines: lines ?? [], tickets: tickets ?? [] }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    return errorResponse(e);
  }
}
