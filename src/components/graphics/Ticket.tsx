import type { ReactNode } from "react";

/** Perforated ticket stub: main value on the left, a tear-off side with a barcode strip. */
export function Ticket({
  meta,
  value,
  sideLabel,
  sideValue,
  className = "",
}: {
  meta: ReactNode;
  value: ReactNode;
  sideLabel?: ReactNode;
  sideValue?: ReactNode;
  className?: string;
}) {
  return (
    <div className={`edge-ticket ${className}`}>
      <div className="edge-ticket__main">
        <p className="meta text-ink-muted">{meta}</p>
        <p className="tabular mt-2 font-display whitespace-nowrap text-[clamp(20px,6.4vw,40px)] font-semibold leading-none tracking-[-0.04em]">
          {value}
        </p>
      </div>
      <div className="edge-ticket__side">
        <p className="meta text-right text-ink-muted">
          {sideLabel}
          {sideValue ? (
            <span className="tabular mt-1 block text-[15px] normal-case tracking-normal text-ink">{sideValue}</span>
          ) : null}
        </p>
        <span className="edge-ticket__code" aria-hidden="true" />
      </div>
    </div>
  );
}
