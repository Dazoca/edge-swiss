export function Stepper({
  steps,
  current,
}: {
  steps: string[];
  current: number;
}) {
  return (
    <ol
      className="grid border-t-2 border-rule"
      style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}
    >
      {steps.map((step, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <li
            key={step}
            aria-current={active ? "step" : undefined}
            className={`border-t-2 px-0 py-3 font-mono text-[11px] uppercase leading-[14px] tracking-[0.04em] ${
              done
                ? "-mt-[2px] border-ink text-ink"
                : active
                  ? "-mt-[2px] border-cobalt text-ink"
                  : "border-rule text-ink-faint"
            }`}
          >
            {String(i + 1).padStart(2, "0")} {step}
          </li>
        );
      })}
    </ol>
  );
}
