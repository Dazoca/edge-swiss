import Link from "next/link";
import { Logo } from "./Logo";
import { BasketLink } from "@/components/basket/BasketLink";

const NAV = [
  { index: "{01}", label: "Prizes", href: "/prizes" },
  { index: "{02}", label: "How it works", href: "/how-it-works" },
  { index: "{03}", label: "Judging", href: "/judging" },
  { index: "{04}", label: "Results", href: "/results" },
];

export function Masthead({ current }: { current?: string }) {
  return (
    <header className="page border-b-2 border-ink">
      <div className="grid-12 items-baseline py-6">
        <Link
          href="/"
          className="col-span-2 flex items-baseline gap-2 md:col-span-3"
          aria-label="Edge Swiss home"
        >
          <Logo className="h-[22px] w-[22px] shrink-0 self-center text-ink" />
          <span className="font-display text-[22px] font-semibold leading-none tracking-[-0.04em]">
            Edge Swiss
          </span>
        </Link>

        <nav aria-label="Main" className="col-span-2 hidden md:col-span-6 md:block">
          <ul className="flex gap-6">
            {NAV.map((item) => {
              const active = current === item.href;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`edge-link meta leading-[14px] ${
                      active ? "text-signal-ink" : "text-ink"
                    }`}
                  >
                    <span className="mr-1 text-ink-muted">{item.index}</span>
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="col-span-2 flex items-center gap-2 justify-self-end md:col-span-3">
          <Link
            href="/join"
            className="edge-btn hidden h-8 items-center whitespace-nowrap border border-ink px-3 label text-[11px] [--wipe:var(--ink)] hover:text-paper sm:inline-flex"
          >
            Join free →
          </Link>
          <BasketLink />
        </div>
      </div>
    </header>
  );
}
