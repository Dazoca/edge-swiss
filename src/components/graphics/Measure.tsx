/**
 * Measurement diagram: the judged centre, a pick, and the straight line between them.
 * The line draws itself when the diagram scrolls into view (see .edge-measure in globals.css).
 */
export function Measure({
  distance,
  accent = "signal",
  className = "",
}: {
  distance: string;
  accent?: "signal" | "lime";
  className?: string;
}) {
  const a = accent === "lime" ? "var(--lime)" : "var(--signal)";
  const mono = { fontFamily: "var(--font-mono)", fontSize: 11, letterSpacing: "0.04em" } as const;
  return (
    <div className={`edge-measure ${className}`} data-sr>
      <svg
        viewBox="0 0 480 240"
        role="img"
        aria-label={`A pick ${distance} from the judged centre of the ball, measured in a straight line.`}
        fill="none"
        stroke="currentColor"
        strokeWidth={1}
        className="block h-auto w-full"
      >
        {/* dx / dy guides */}
        <path d="M150 150H340V80" strokeDasharray="3 5" opacity={0.45} />
        <text x={245} y={168} textAnchor="middle" fill="currentColor" stroke="none" opacity={0.6} style={mono}>ΔX</text>
        <text x={352} y={119} fill="currentColor" stroke="none" opacity={0.6} style={mono}>ΔY</text>

        {/* judged centre */}
        <circle cx={150} cy={150} r={15} />
        <circle cx={150} cy={150} r={4} fill="currentColor" stroke="none" />
        <text x={150} y={190} textAnchor="middle" fill="currentColor" stroke="none" style={mono}>JUDGED CENTRE</text>

        {/* the measured line */}
        <path d="M150 150L340 80" stroke={a} strokeWidth={2} pathLength={1} data-draw />

        {/* the pick */}
        <g stroke={a} strokeWidth={1.5} className="edge-measure__late">
          <path d="M340 60V100M320 80H360" />
          <circle cx={340} cy={80} r={8} />
        </g>
        <g className="edge-measure__late">
          <text x={340} y={46} textAnchor="middle" fill="currentColor" stroke="none" style={mono}>YOUR PICK</text>
          <text
            x={245}
            y={103}
            textAnchor="middle"
            fill={a}
            stroke="none"
            transform="rotate(-20.2 245 115)"
            style={{ fontFamily: "var(--font-display)", fontSize: 20, fontWeight: 600, letterSpacing: "-0.02em" }}
          >
            {distance}
          </text>
        </g>
      </svg>
    </div>
  );
}
