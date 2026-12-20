import type { ReactNode } from "react";

export function Ticker({ items }: { items: ReactNode[] }) {
  return (
    <div className="rs-ticker" aria-hidden="true">
      <div className="rs-ticker__track">
        {[...items, ...items].map((item, i) => (
          <span className="rs-ticker__item" key={i}>
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}
