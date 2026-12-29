import Link from "next/link";
import { Target } from "@/components/results/Target";
import { Button } from "@/components/raster/Button";
import { AUTH } from "@/lib/copy";

/** Signed-out account: a front door, not an error. Sells what the account is before asking for a sign-in. */
export function AccountFrontDoor() {
  const lines = [
    { t: "Every pick, in one place", d: "Your rounds, your distance from the ball, nothing lost." },
    { t: "Accuracy that climbs", d: "See each result in pixels and your rank beside it." },
    { t: "Points you can spend", d: "Earn on play, accuracy and streaks. Spend them on tickets." },
  ];
  return (
    <div data-auth="out" className="grid grid-cols-1 items-stretch gap-8 pb-4 lg:grid-cols-12 lg:gap-12">
      <div className="flex flex-col justify-center lg:col-span-5">
        <p className="max-w-[40ch] text-[17px] leading-[26px] text-ink-muted">
          {AUTH.frontDoorLead}
        </p>

        <ul className="mt-10 border-t border-rule">
          {lines.map((l, i) => (
            <li key={l.t} className="flex gap-5 border-b border-rule py-5">
              <span className="pt-1 font-mono text-[11px] text-ink-faint tabular">{String(i + 1).padStart(2, "0")}</span>
              <span>
                <span className="block text-[16px] font-semibold leading-[22px] tracking-[-0.01em]">{l.t}</span>
                <span className="mt-1 block max-w-[38ch] text-[14px] leading-[20px] text-ink-muted">{l.d}</span>
              </span>
            </li>
          ))}
        </ul>

        <div className="mt-10 flex flex-wrap items-center gap-4">
          <Button href="/join" variant="signal">{AUTH.newLink}</Button>
          <Link href="/how-it-works" className="meta text-ink-muted underline decoration-rule underline-offset-4 transition-colors hover:text-ink">
            How it works
          </Link>
        </div>
        <p className="mt-6 max-w-[42ch] text-[13px] leading-[18px] text-ink-muted">{AUTH.emailHint}</p>
      </div>

      <div className="lg:col-span-7">
        <figure className="ac-target"><Target picks={[{ px: 14, me: true, label: "Your best pick" }, { px: 38 }, { px: 61 }, { px: 97 }, { px: 140 }]} title="Example target: the ball in the middle and five picks around it" /><figcaption>Example only. Your own picks go here once they are judged.</figcaption></figure>
      </div>
    </div>
  );
}
