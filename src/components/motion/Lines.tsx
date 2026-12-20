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
    <As className={className} data-sr="lines">
      {lines.map((l, i) => (
        <span key={i} className="ln">
          <span className={l.faint ? "text-ink-faint" : l.className}>{l.text}</span>
        </span>
      ))}
    </As>
  );
}
