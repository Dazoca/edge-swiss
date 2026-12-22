import { errorResponse, HttpError, requireMember } from "@/lib/auth-server";
import { paymentProvider } from "@/lib/payments";

export const dynamic = "force-dynamic";

type Line = { prizeId?: string; x?: number; y?: number };

/** Create an order from the basket picks and start payment. Prices, caps and the period are checked in the DB. */
export async function POST(req: Request) {
  try {
    const provider = paymentProvider();
    if (!provider) throw new HttpError(503, "Payments are not switched on yet.");
    const me = await requireMember(req);
    const body = (await req.json().catch(() => null)) as { tickets?: Line[]; idempotencyKey?: string } | null;
    const tickets = Array.isArray(body?.tickets) ? body!.tickets : [];
    const idem = String(body?.idempotencyKey ?? "");
    if (!/^[A-Za-z0-9_-]{8,80}$/.test(idem)) throw new HttpError(400, "Missing idempotency key.");
    if (tickets.length === 0) throw new HttpError(400, "Your basket has no placed picks.");
    const uuid = /^[0-9a-f-]{36}$/i;
    const lines = tickets.map((t) => {
      if (!t.prizeId || !uuid.test(t.prizeId) || !Number.isInteger(t.x) || !Number.isInteger(t.y) || t.x! < 0 || t.y! < 0 || t.x! > 20000 || t.y! > 20000)
        throw new HttpError(400, "Every ticket needs a prize and a placed pick.");
      return { prize_id: t.prizeId, x: t.x, y: t.y };
    });

    const { data, error } = await me.sb.rpc("checkout_create_order", { p_user: me.id, p_idem: `${me.id}:${idem}`, p_provider: provider.id, p_lines: lines });
    if (error) {
      const m = error.message.match(/^(EMPTY|TOO_MANY|NOT_ALLOWED|CLOSED|BAD_LINE|CAP): (.*)$/);
      throw new HttpError(m ? (m[1] === "CLOSED" ? 409 : 400) : 500, m ? m[2] : error.message);
    }
    const o = data as { order_id: string; total_cents: number; status: string; reused: boolean };
    if (o.status !== "pending") return Response.json({ orderId: o.order_id, status: o.status, redirectUrl: `/checkout/${o.order_id}` });

    const origin = new URL(req.url).origin;
    const start = await provider.createPayment({
      id: o.order_id,
      totalCents: o.total_cents,
      email: me.email,
      returnUrl: `${origin}/checkout/${o.order_id}`,
      cancelUrl: `${origin}/checkout/${o.order_id}?cancelled=1`,
      notifyUrl: `${origin}/api/payments/webhook/${provider.id}`,
    });
    return Response.json({ orderId: o.order_id, status: o.status, totalCents: o.total_cents, redirectUrl: start.redirectUrl }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    return errorResponse(e);
  }
}
