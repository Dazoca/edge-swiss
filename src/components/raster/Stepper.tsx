export function Stepper({ steps, current }: { steps: string[]; current: number }) {
  return (
    <ol
      className="rs-steps m-0 list-none p-0"
      style={{ ["--n" as string]: steps.length }}
    >
      {steps.map((step, i) => (
        <li
          key={step}
          aria-current={i === current ? "step" : undefined}
          className={i < current ? "done" : undefined}
        >
          {String(i + 1).padStart(2, "0")} · {step}
        </li>
      ))}
    </ol>
  );
}
