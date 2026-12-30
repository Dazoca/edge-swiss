/** A number whose digits roll like a scoreboard when it changes. Screen readers get the plain number. */
export function Roll({ value, className = "" }: { value: string; className?: string }) {
  const chars = Array.from(value), n = chars.length;
  return (
    <span className={`roll ${className}`}>
      <span className="sr-only">{value}</span>
      <span className="roll-in" aria-hidden="true">
        {chars.map((c, i) => /\d/.test(c)
          ? <span key={n - i} className="roll-d"><span className="roll-s">{c}</span><span className="roll-c" style={{ transform: `translateY(${-10 * Number(c)}%)` }}>{"0123456789".split("").map((d) => <span key={d}>{d}</span>)}</span></span>
          : <span key={`${n - i}${c}`}>{c}</span>)}
      </span>
    </span>
  );
}
