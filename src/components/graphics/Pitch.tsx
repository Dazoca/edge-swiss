/** Football pitch plan that draws itself line by line when it scrolls into view. Decorative. */
export function Pitch({ className = "" }: { className?: string }) {
  const lines = [
    "M5 5H1045V675H5Z",
    "M525 5V675",
    "M5 138.5H170V541.5H5",
    "M1045 138.5H880V541.5H1045",
    "M5 248.5H60V431.5H5",
    "M1045 248.5H990V431.5H1045",
    "M170 267A91.5 91.5 0 0 1 170 413",
    "M880 267A91.5 91.5 0 0 0 880 413",
  ];
  return (
    <svg viewBox="0 0 1050 680" fill="none" stroke="currentColor" strokeWidth={1.5} aria-hidden="true" className={`edge-pitch ${className}`} data-sr>
      {lines.map((d, i) => (
        <path key={d} d={d} pathLength={1} data-draw style={{ ["--i" as string]: i }} />
      ))}
      <circle cx={525} cy={340} r={91.5} pathLength={1} data-draw style={{ ["--i" as string]: 8 }} />
      <g className="edge-pitch__late" stroke="var(--signal)" strokeWidth={2}>
        <path d="M742 204V260M714 232H770" />
        <circle cx={742} cy={232} r={14} />
      </g>
    </svg>
  );
}
