import type { ReactNode } from "react";

export function Ticker({ items, tone = "signal" }: { items: ReactNode[]; tone?: "signal" | "line" }) {
  return (
    <div className={`rs-ticker ${tone === "line" ? "rs-ticker--line" : ""}`} aria-hidden="true">
      <div className="rs-ticker__track">
        {[...items, ...items, ...items, ...items].map((item, i) => (
          <span className="rs-ticker__item" key={i}>
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}
