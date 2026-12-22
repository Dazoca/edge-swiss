/** Provider-agnostic payment contract. A real gateway (PayFast, Peach, Stripe…) implements this and is selected by PAYMENT_PROVIDER. */
export type PaymentOrder = { id: string; totalCents: number; email: string; returnUrl: string; cancelUrl: string; notifyUrl: string };

export type PaymentStart = { redirectUrl: string; providerRef?: string };

/** What the provider tells us happened. amountCents is what the provider says it took (checked against the order). */
export type PaymentEvent = { orderId: string; outcome: "paid" | "failed" | "cancelled"; providerRef: string; amountCents: number; reason?: string };

export interface PaymentProvider {
  id: string;
  /** Start a payment for a pending order; returns where to send the buyer. */
  createPayment(order: PaymentOrder): Promise<PaymentStart>;
  /** Verify and parse a provider callback (webhook / ITN). Throws if the request is not authentic. */
  handleWebhook(req: Request): Promise<PaymentEvent>;
}
