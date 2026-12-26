import Link from "next/link";
import { Button } from "@/components/raster/Button";
import { MetaLabel } from "@/components/raster/MetaLabel";

/**
 * The account before the first pick: the dashboard is a wall of zeros and a grey box.
 * Instead of leaving it blank, this points at the one thing to do — and the three
 * things the account will fill with. A deep green field, the way the marketing pages
 * use colour, so the page does not read as a settings screen.
 */
export function AccountEmpty({ pending = false }: { pending?: boolean }) {
  const willFill = pending
    ? [
        { k: "01", t: "Your accuracy ring", d: "Unlocks the moment the round you played is judged." },
        { k: "02", t: "Your best pick", d: "Measured against the panel's position, in pixels." },
        { k: "03", t: "Your points", d: "Earned on every judged pick, spendable on your next ticket." },
      ]
    : [
        { k: "01", t: "Your player card", d: "Your name, your rating, your accuracy ring." },
        { k: "02", t: "Your points wallet", d: "Every point you earn, and what it is worth in rands." },
        { k: "03", t: "Your best pick", d: "Your closest pick, measured against the judges." },
      ];
  return (
    <section className="page edge-acct-empty" aria-labelledby="acct-empty-h">
      <div className="grid-12 py-14">
        <div className="col-span-4 md:col-span-6 lg:col-span-12">
          <MetaLabel className="text-[rgba(243,240,232,.6)]">{pending ? "Locked in, awaiting judging" : "Nothing on the card yet"}</MetaLabel>
          <h2 id="acct-empty-h" className="mt-4 max-w-[18ch] font-display text-[34px] font-semibold leading-[0.95] tracking-[-0.04em] text-bone md:text-[52px]">
            {pending ? "Your picks are in. " : "Play one round, "}
            <span className="font-normal italic text-[var(--sage)]">{pending ? "Now the judges." : "and this fills up."}</span>
          </h2>
        </div>

        <ol className="col-span-4 mt-10 grid grid-cols-1 gap-8 md:col-span-6 md:grid-cols-3 lg:col-span-12">
          {willFill.map((w) => (
            <li key={w.k} className="border-t border-[rgba(243,240,232,.18)] pt-4">
              <span className="tabular font-mono text-[11px] tracking-[0.08em] text-[var(--sage)]">{w.k}</span>
              <p className="mt-2 text-[17px] font-semibold leading-tight text-bone">{w.t}</p>
              <p className="mt-1 max-w-[34ch] text-[14px] leading-[1.55] text-[rgba(243,240,232,.65)]">{w.d}</p>
            </li>
          ))}
        </ol>

        <div className="col-span-4 mt-10 flex flex-wrap items-center gap-5 md:col-span-6 lg:col-span-12">
          {pending ? (
            <Button href="/how-it-works" variant="ghost">How judging works →</Button>
          ) : (
            <Button href="/prizes" variant="signal">See the prizes →</Button>
          )}
          <Link href="/how-it-works" className="text-[14px] text-[rgba(243,240,232,.7)] underline underline-offset-4 hover:text-bone">
            How a round works
          </Link>
        </div>
      </div>
    </section>
  );
}
