/**
 * One small drawing per step, in the same 1.5px line language as the rest of the site.
 * Each is a tiny diagram of the thing the step does — a ticket, a crosshair, a lock, five
 * marks converging, the measured line. Drawn, not photographed: they stay legible at
 * thumbnail size and cost nothing to load.
 */
export function StepVisual({ n, className = "" }: { n: string; className?: string }) {
  const common = {
    viewBox: "0 0 240 160",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.5,
    strokeLinecap: "square" as const,
    vectorEffect: "non-scaling-stroke" as const,
    "aria-hidden": true,
  };
  return (
    <svg {...common} className={`edge-step-visual ${className}`}>
      {n === "01" && (
        <>
          {/* a grid of prizes: one tile is live, the rest wait */}
          <path d="M18 16h62v44H18zM88 16h62v44H88zM158 16h62v44h-62z" />
          <path d="M18 70h62v44H18zM88 70h62v44H88zM158 70h62v44h-62z" opacity=".35" />
          <path d="M18 126h62v22H18zM88 126h62v22H88zM158 126h62v22h-62z" opacity=".2" />
          <rect x="86" y="14" width="66" height="48" strokeWidth="2.5" />
          <circle cx="119" cy="34" r="3" fill="currentColor" stroke="none" />
          <path d="M104 52h30" strokeWidth="1" opacity=".5" />
        </>
      )}
      {n === "02" && (
        <>
          {/* a perforated ticket */}
          <path d="M22 42h196v26a10 10 0 0 0 0 20v26H22v-26a10 10 0 0 0 0-20z" />
          <path d="M158 42v72" strokeDasharray="3 5" />
          <path d="M38 62h76M38 78h52" strokeWidth="1" opacity=".5" />
          <rect x="38" y="88" width="46" height="12" strokeWidth="1" />
          <circle cx="182" cy="78" r="11" />
          <path d="M177 78h10M182 73v10" strokeWidth="1" />
        </>
      )}
      {n === "03" && (
        <>
          {/* crosshair over a frame, with a magnified inset */}
          <path d="M30 22h180v98H30z" opacity=".35" />
          <path d="M120 22v98M30 71h180" strokeWidth="1" opacity=".35" />
          <circle cx="120" cy="71" r="24" />
          <path d="M120 40v18M120 84v18M89 71h18M133 71h18" />
          <circle cx="120" cy="71" r="3" fill="currentColor" stroke="none" />
          <rect x="170" y="96" width="54" height="54" strokeWidth="2" />
          <path d="M197 106v34M180 123h34" strokeWidth="1" />
        </>
      )}
      {n === "04" && (
        <>
          {/* a lock closing over the ledger */}
          <path d="M60 96h120v52H60z" />
          <path d="M82 96V78a38 38 0 0 1 76 0v18" />
          <circle cx="120" cy="118" r="8" />
          <path d="M120 126v10" strokeWidth="2" />
          <path d="M74 116h-30M74 130h-30M166 116h30M166 130h30" strokeWidth="1" opacity=".4" />
          <path d="M22 48h196" strokeWidth="1" opacity=".25" />
        </>
      )}
      {n === "05" && (
        <>
          {/* five marks converging on one position */}
          <circle cx="120" cy="80" r="46" opacity=".35" />
          <circle cx="120" cy="80" r="9" />
          <circle cx="120" cy="80" r="2.5" fill="currentColor" stroke="none" />
          {[
            [78, 38],
            [162, 38],
            [120, 112],
            [62, 96],
            [178, 96],
          ].map(([x, y], i) => (
            <g key={i}>
              <path d={`M${x} ${y - 8}v16M${x - 8} ${y}h16`} strokeWidth="1" />
              <path d={`M${x} ${y}L120 80`} strokeWidth="1" opacity=".25" strokeDasharray="2 4" />
            </g>
          ))}
        </>
      )}
      {n === "06" && (
        <>
          {/* the measured line: judges, pick, distance */}
          <path d="M24 132h192" strokeWidth="1" opacity=".25" />
          <circle cx="74" cy="64" r="9" />
          <path d="M74 55v18M65 64h18" strokeWidth="1" />
          <circle cx="168" cy="98" r="6" />
          <path d="M162 98h12M168 92v12" strokeWidth="1" />
          <path d="M80 69l82 27" strokeDasharray="4 4" />
          <path d="M96 48h54" strokeWidth="1" opacity=".5" />
          <path d="M96 48v6M150 48v6" strokeWidth="1" opacity=".5" />
          <text x="120" y="40" textAnchor="middle" fontSize="11" fontFamily="var(--font-mono)" fill="currentColor" stroke="none">
            3.2 px
          </text>
        </>
      )}
    </svg>
  );
}
