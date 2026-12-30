import { StepDots } from "@/components/graphics/StepDots";

const STEPS = [
  { step: "choose", world: "aqua", title: "Choose a prize", text: "Every ticket is one pick, for one prize." },
  { step: "place", world: "blue", title: "Place your pick", text: "The ball is gone from a match photo. Mark where it was." },
  { step: "near", world: "lime", title: "Five judges decide", text: "They mark the ball. The closest pick wins the prize." },
] as const;

/** The three steps. Side by side on a computer, swiped on a phone. */
export function HowCards() {
  return (
    <ol className="hw" tabIndex={0} aria-label="How it works, in three steps">
      {STEPS.map((s) => <li key={s.step} data-world={s.world}><StepDots step={s.step} /><h3>{s.title}</h3><p>{s.text}</p></li>)}
    </ol>
  );
}
