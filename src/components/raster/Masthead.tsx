import Link from "next/link";
import { Logo } from "./Logo";
import { Button } from "./Button";

const NAV = [
  { index: "{01}", label: "Prizes", href: "/prizes" },
  { index: "{02}", label: "How it works", href: "/how-it-works" },
  { index: "{03}", label: "Judging", href: "/judging" },
  { index: "{04}", label: "Results", href: "/results" },
];

export function Masthead({ current }: { current?: string }) {
  return (
    <header className="border-b-2 border-ink">
      <div className="flex items-center justify-between gap-6 px-5 py-4 md:px-12">
        <Link href="/" className="flex items-center gap-3" aria-label="Edge Swiss home">
          <Logo className="h-8 w-8 text-ink" />
          <span className="font-display text-[22px] font-semibold tracking-[-0.05em]">
            Edge Swiss
          </span>
        </Link>
        <nav aria-label="Main" className="hidden md:block">
          <ul className="flex items-center gap-8">
            {NAV.map((item) => {
              const active = current === item.href;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`text-[13px] font-medium uppercase tracking-[0.06em] hover:text-signal-ink ${
                      active ? "text-signal-ink" : ""
                    }`}
                  >
                    <span className="mr-1 font-mono text-[11px] text-ink-muted">{item.index}</span>
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="flex items-center gap-4">
          <Button href="/join" variant="ghost" size="sm">
            Join free →
          </Button>
        </div>
      </div>
    </header>
  );
}
