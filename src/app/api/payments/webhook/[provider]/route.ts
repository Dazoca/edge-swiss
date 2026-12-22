import { applyPaymentEvent, paymentProvider } from "@/lib/payments";

export const dynamic = "force-dynamic";

/** Provider callback (webhook / ITN). Verified by the provider implementation, then applied idempotently. */
export async function POST(req: Request, { params }: { params: Promise<{ provider: string }> }) {
  const { provider: id } = await params;
  const provider = paymentProvider(id);
  if (!provider || provider.id !== process.env.PAYMENT_PROVIDER) return Response.json({ error: "Unknown provider" }, { status: 404 });
  let ev;
  try {
    ev = await provider.handleWebhook(req);
  } catch (e) {
    return Response.json({ error: e instanceof Error ? e.message : "Invalid callback" }, { status: 400 });
  }
  try {
    return Response.json(await applyPaymentEvent(ev));
  } catch (e) {
    return Response.json({ error: e instanceof Error ? e.message : "Could not apply payment" }, { status: 500 });
  }
}
