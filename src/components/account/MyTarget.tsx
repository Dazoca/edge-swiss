import { Target } from "@/components/results/Target";
import type { MyRewards } from "@/lib/use-rewards";

/** The member's best pick in every judged round, on one target. Shown once there is a judged round. */
export function MyTarget({ r }: { r: MyRewards }) {
  const best = r.stats.rounds.filter((x) => x.judged && x.best_distance != null).map((x) => Number(x.best_distance));
  if (!best.length) return null;
  const top = Math.min(...best);
  return (
    <figure className="ac-target ac-target--mine lg:col-span-12">
      <figcaption><b>How close you have been</b>Your best pick in each judged round. The distance is exact. The direction is only there to spread the dots.</figcaption>
      <Target picks={best.map((px) => ({ px, me: px === top, label: px === top ? `Best, ${px.toFixed(1)} px` : undefined }))} title={`Your best pick in ${best.length} judged rounds. The closest was ${top.toFixed(1)} pixels.`} />
    </figure>
  );
}
