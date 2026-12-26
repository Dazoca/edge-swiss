import Link from "next/link";
import { MetaLabel } from "@/components/raster/MetaLabel";
import { Button } from "@/components/raster/Button";
import { AUTH } from "@/lib/copy";

/** A locked teaser of the player card: shows the shape of what a member gets, blurred and unnamed. */
function TeaserCard() {
  const stats = [
    { k: "Streak", v: "4" },
    { k: "Rounds", v: "12" },
    { k: "Picks", v: "12" },
  ];
  return (
    <div className="relative overflow-hidden rounded-[12px] border border-[rgba(243,240,232,0.16)] bg-[rgba(243,240,232,0.04)] p-6 md:p-8">
      {/* pitch-marking pattern, barely there */}
      <svg className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.07]" viewBox="0 0 400 460" preserveAspectRatio="xMidYMid slice" aria-hidden>
        <circle cx="200" cy="230" r="150" fill="none" stroke="currentColor" strokeWidth="1" className="text-bone" />
        <circle cx="200" cy="230" r="8" fill="currentColor" className="text-bone" />
        <line x1="0" y1="230" x2="400" y2="230" stroke="currentColor" strokeWidth="1" className="text-bone" />
        <rect x="120" y="360" width="160" height="100" fill="none" stroke="currentColor" strokeWidth="1" className="text-bone" />
      </svg>

      <div className="relative flex items-center justify-between gap-3">
        <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-[rgba(243,240,232,0.45)]">Edge Swiss · Player card</span>
        <span className="font-mono text-[11px] tracking-[0.1em] text-[rgba(243,240,232,0.45)]">N° ····</span>
      </div>

      <div className="relative mt-10 flex items-center justify-between gap-6">
        <div aria-hidden className="select-none">
          {/* redacted name block */}
          <div className="h-[34px] w-[180px] rounded-[4px] bg-[rgba(243,240,232,0.22)] blur-[3px] md:h-[46px] md:w-[230px]" />
          <div className="mt-2 h-[34px] w-[120px] rounded-[4px] bg-[rgba(243,240,232,0.13)] blur-[3px] md:h-[46px] md:w-[150px]" />
          <div className="mt-4 h-[10px] w-[120px] rounded-full bg-[rgba(243,240,232,0.14)] blur-[2px]" />
        </div>
        {/* empty accuracy ring */}
        <div className="relative shrink-0" aria-hidden>
          <svg viewBox="0 0 128 128" className="h-[110px] w-[110px] -rotate-90 md:h-[150px] md:w-[150px]">
            <circle cx="64" cy="64" r="54" fill="none" stroke="rgba(243,240,232,0.22)" strokeWidth="9" strokeDasharray="2 6" strokeLinecap="round" />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-display text-[26px] font-bold leading-none tracking-[-0.03em] text-[rgba(243,240,232,0.35)] md:text-[38px]">0%</span>
            <span className="mt-1.5 font-mono text-[10px] uppercase tracking-[0.08em] text-[rgba(243,240,232,0.4)]">Accuracy</span>
          </div>
        </div>
      </div>

      <dl className="relative mt-10 grid grid-cols-3 border-t border-[rgba(243,240,232,0.14)] pt-5">
        {stats.map((s) => (
          <div key={s.k} className="flex flex-col gap-1.5">
            <dt className="font-mono text-[11px] uppercase tracking-[0.06em] text-[rgba(243,240,232,0.45)]">{s.k}</dt>
            <dd className="font-display text-[26px] font-bold leading-none text-[rgba(243,240,232,0.55)] tabular md:text-[32px]">{s.v}</dd>
          </div>
        ))}
      </dl>

      <p className="relative mt-8 max-w-[34ch] text-[13px] leading-[19px] text-[rgba(243,240,232,0.55)]">
        Your name and number go here. So does your accuracy, the moment your first pick is judged.
      </p>
    </div>
  );
}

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
        <div className="field-ink relative overflow-hidden rounded-[14px] bg-ink p-5 text-bone md:p-8">
          <div className="mb-6 flex items-baseline justify-between">
            <MetaLabel className="text-[rgba(243,240,232,0.6)]">What a member sees</MetaLabel>
            <MetaLabel className="text-[rgba(243,240,232,0.6)]">Locked</MetaLabel>
          </div>
          <TeaserCard />
        </div>
      </div>
    </div>
  );
}
