import Link from "next/link";

/** Simple text wordmarks (not the licensed logos). */
function Visa() {
  return (
    <span className="edge-trust__card" role="img" aria-label="Visa">
      <svg width="34" height="12" viewBox="0 0 34 12" aria-hidden="true">
        <text x="0" y="11" fontFamily="Arial, Helvetica, sans-serif" fontWeight="700" fontStyle="italic" fontSize="13" fill="#1a1f71" letterSpacing="0.5">VISA</text>
      </svg>
    </span>
  );
}
function Mastercard() {
  return (
    <span className="edge-trust__card" role="img" aria-label="Mastercard">
      <svg width="70" height="14" viewBox="0 0 70 14" aria-hidden="true">
        <circle cx="6" cy="7" r="6" fill="#eb001b" />
        <circle cx="14" cy="7" r="6" fill="#f79e1b" fillOpacity="0.85" />
        <text x="23" y="10.5" fontFamily="Arial, Helvetica, sans-serif" fontWeight="600" fontSize="9" fill="#111">mastercard</text>
      </svg>
    </span>
  );
}

/** Card marks only — reused by the footer trust row. */
export function PaymentMarks() {
  return (
    <>
      <Visa />
      <Mastercard />
    </>
  );
}

/** Payment trust block: card marks, encryption note, refund rule (matches orders.refund_due). */
export function PaymentTrust({ className = "" }: { className?: string }) {
  return (
    <div className={"edge-trust " + className}>
      <div className="edge-trust__row">
        <Visa />
        <Mastercard />
        <span className="inline-flex items-center gap-1">
          <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M3 5V3.5a3 3 0 0 1 6 0V5" fill="none" stroke="currentColor" strokeWidth="1.3" /><rect x="2" y="5" width="8" height="6.5" fill="currentColor" /></svg>
          Secure payment · 256-bit encrypted
        </span>
      </div>
      <p>
        Refunded in full if the competition has closed or tickets have sold out by the time your payment lands.
        Once your picks are locked, tickets are non-refundable unless the competition is cancelled.{" "}
        <Link href="/terms">Terms</Link>
      </p>
    </div>
  );
}
