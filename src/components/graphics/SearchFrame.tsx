/** An empty frame with a crosshair that keeps looking. Used where there is nothing to show. */
export function SearchFrame({ label = "Searching", className = "" }: { label?: string; className?: string }) {
  return (
    <div className={`edge-search ${className}`} role="img" aria-label="An empty frame. No ball found.">
      <span className="edge-search__x" aria-hidden="true"><i /><b /></span>
      <span className="meta absolute left-3 top-3 text-[#a3a29d]" aria-hidden="true">{label}<span className="edge-blink"> ●</span></span>
      <span className="meta absolute bottom-3 right-3 text-[#a3a29d]" aria-hidden="true">X ———— / Y ————</span>
    </div>
  );
}
