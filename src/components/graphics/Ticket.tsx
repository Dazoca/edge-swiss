import type { ReactNode } from "react";
import { PunchStrip } from "./PunchStrip";

/** Perforated ticket stub: main value on the left, a tear-off side with a barcode strip. */
export function Ticket({
  meta,
  value,
  sideLabel,
  sideValue,
  punch,
  className = "",
}: {
  meta: ReactNode;
  value: ReactNode;
  sideLabel?: ReactNode;
  sideValue?: ReactNode;
  /** One hole per ticket, punched through the stub as each pick is placed. */
  punch?: { total: number; done: number };
  className?: string;
}) {
  return (
    <div className={`edge-ticket ${className}`}>
      <div className="edge-ticket__main">
        <p className="meta text-ink-muted">{meta}</p>
        <p className="tabular mt-2 font-display whitespace-nowrap text-[clamp(20px,6.4vw,40px)] font-semibold leading-none tracking-[-0.04em]">
          {value}
        </p>
        {punch ? <div className="mt-4"><PunchStrip total={punch.total} done={punch.done} /></div> : null}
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
