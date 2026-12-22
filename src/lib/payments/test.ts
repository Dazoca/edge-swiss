import { createHmac, timingSafeEqual } from "node:crypto";
import type { PaymentEvent, PaymentOrder, PaymentProvider } from "./types";

function secret() {
  const s = process.env.PAYMENT_TEST_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!s) throw new Error("PAYMENT_TEST_SECRET not configured");
  return s;
}

export function testSignature(orderId: string, amountCents: number) {
  return createHmac("sha256", secret()).update(`test:${orderId}:${amountCents}`).digest("hex");
}

function validSig(orderId: string, amountCents: number, sig: string) {
  const want = Buffer.from(testSignature(orderId, amountCents));
  const got = Buffer.from(String(sig ?? ""));
  return want.length === got.length && timingSafeEqual(want, got);
}

/**
 * TEST provider: no money moves. The buyer lands on /checkout/test-pay/[id] and clicks Approve or Decline,
 * which posts a signed callback to /api/payments/webhook/test exactly like a real gateway would.
 */
export const testProvider: PaymentProvider = {
  id: "test",
  async createPayment(order: PaymentOrder) {
    const sig = testSignature(order.id, order.totalCents);
    return { redirectUrl: `/checkout/test-pay/${order.id}?amount=${order.totalCents}&sig=${sig}`, providerRef: `test_${order.id.slice(0, 8)}` };
  },
  async handleWebhook(req: Request): Promise<PaymentEvent> {
    const body = (await req.json().catch(() => null)) as { orderId?: string; amount?: number; sig?: string; outcome?: string } | null;
    if (!body?.orderId || typeof body.amount !== "number" || !body.sig) throw new Error("bad test callback");
    if (!validSig(body.orderId, body.amount, body.sig)) throw new Error("bad signature");
    const outcome = body.outcome === "approve" ? "paid" : body.outcome === "cancel" ? "cancelled" : "failed";
    return {
      orderId: body.orderId,
      outcome,
      amountCents: body.amount,
      providerRef: `test_${outcome}_${Date.now()}`,
      reason: outcome === "failed" ? "Declined (test)" : outcome === "cancelled" ? "Cancelled by buyer" : undefined,
    };
  },
};
