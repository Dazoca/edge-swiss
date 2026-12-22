import { supabaseService } from "@/lib/supabase-server";
import { testProvider } from "./test";
import type { PaymentEvent, PaymentProvider } from "./types";

const PROVIDERS: Record<string, PaymentProvider> = { test: testProvider };

/** The configured provider (env PAYMENT_PROVIDER), or null when payments are switched off. */
export function paymentProvider(id = process.env.PAYMENT_PROVIDER): PaymentProvider | null {
  return (id && PROVIDERS[id]) || null;
}

/** Apply a verified provider event to the order. Idempotent: replays return the existing outcome. */
export async function applyPaymentEvent(ev: PaymentEvent) {
  const sb = supabaseService();
  const { data, error } =
    ev.outcome === "paid"
      ? await sb.rpc("checkout_confirm_paid", { p_order: ev.orderId, p_provider_ref: ev.providerRef, p_amount_cents: ev.amountCents })
      : await sb.rpc("checkout_mark_failed", { p_order: ev.orderId, p_status: ev.outcome, p_reason: ev.reason ?? null, p_provider_ref: ev.providerRef });
  if (error) throw new Error(error.message);
  return data as { status: string; already: boolean; tickets?: number; reason?: string };
}

export type { PaymentProvider, PaymentEvent } from "./types";
