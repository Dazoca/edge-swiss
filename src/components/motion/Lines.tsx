import type { ReactNode } from "react";

/** Headline whose lines rise out of a mask when scrolled into view. */
export function Lines({
  as: As = "h2",
  className,
  lines,
}: {
  as?: "h1" | "h2" | "h3" | "p";
  className?: string;
  lines: { text: ReactNode; faint?: boolean; className?: string }[];
}) {
  return (
    // Page titles (h1) animate on load with pure CSS so they can never stay hidden waiting for JS.
    <As className={(As === "h1" ? "lines-load " : "") + (className ?? "")} data-sr={As === "h1" ? undefined : "lines"}>
      {lines.map((l, i) => (
        <span key={i} className="ln">
          <span className={l.faint ? "text-ink-faint" : l.className}>{l.text}</span>
        </span>
      ))}
    </As>
  );
}
