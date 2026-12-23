import Link from "next/link";
import { SoundToggle } from "@/components/motion/SoundToggle";
import { Logo } from "./Logo";
import { FOOTER } from "@/lib/copy";
import { SUPPORT_EMAIL, COMPANY_NAME, COMPANY_REG, ADDRESS } from "@/lib/site-config";
import { TRUST_STATS } from "@/lib/data/store";
import { PaymentTrust } from "@/components/trust/PaymentTrust";

const COLS = [
  {
    title: "Compete",
    links: [
      { label: "Prizes", href: "/prizes" },
      { label: "How it works", href: "/how-it-works" },
      { label: "Judging", href: "/judging" },
      { label: "Winners", href: "/winners" },
      { label: "Help", href: "/help" },
      { label: "Responsible play", href: "/responsible-play" },
    ],
  },
  {
    title: "Account",
    links: [
      { label: "Join free", href: "/join" },
      { label: "Account", href: "/account" },
      { label: "My entries", href: "/account/entries" },
      { label: "Basket", href: "/cart" },
      { label: "Play", href: "/play" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy", href: "/legal/privacy" },
      { label: "Rules", href: "/terms" },
      { label: "Terms", href: "/terms" },
      { label: "Cookies", href: "/legal/cookies" },
      { label: "PAIA", href: "/legal/paia" },
    ],
  },
];

export function Footer() {
  const s = TRUST_STATS;
  return (
    <footer className="page field-ink overflow-hidden">
      <div className="grid-12 pt-14 pb-10">
        <div className="col-span-4 md:col-span-6 lg:col-span-3">
          <Link href="/" className="flex items-baseline gap-2" aria-label="Edge Swiss home">
            <Logo className="h-5 w-5 self-center text-ink" />
            <span className="font-display text-[24px] font-normal leading-none tracking-[-0.01em]">
              Edge Swiss
            </span>
          </Link>
          <p className="meta mt-4 text-ink-muted">
            Johannesburg · 26°12′S 28°03′E
          </p>
        </div>

        {COLS.map((col) => (
          <div key={col.title} className="col-span-2 mt-8 md:col-span-2 lg:col-span-3 lg:mt-0">
            <p className="meta text-ink-muted">{col.title}</p>
            <ul className="mt-4 space-y-0 md:space-y-2">
              {col.links.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="edge-link edge-tap text-[13px] leading-[18px]"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}

        {/* Trust row: the counts and the payment marks, in the two-colour system. */}
        <div className="col-span-4 mt-12 md:col-span-6 lg:col-span-12">
          <div className="edge-trust border-t border-rule pt-5">
            <div className="edge-trust__row">
              <span className="meta text-ink">{s.competitionsCompleted} competitions completed</span>
              <span className="meta text-ink-muted">·</span>
              <span className="meta text-ink-muted">{s.judgeCount} expert judges per competition</span>
              <span className="meta text-ink-muted">·</span>
              <span className="meta text-ink-muted">Independent attorney oversight</span>
            </div>
            <PaymentTrust className="!border-t-0 !pt-0" />
          </div>
        </div>

        <div className="col-span-4 mt-8 border-t border-rule pt-5 md:col-span-6 lg:col-span-12">
          <p className="max-w-[62ch] text-[13px] leading-[18px] text-ink-muted">
            {FOOTER.legal}
          </p>
          <p className="mt-3 text-[13px] leading-[18px] text-ink-muted">
            Help: <a href={`mailto:${SUPPORT_EMAIL}`} className="underline">{SUPPORT_EMAIL}</a> · {COMPANY_NAME} · {COMPANY_REG} · {ADDRESS} · 18+ ·{" "}
            <Link href="/responsible-play" className="underline">Play responsibly</Link>
          </p>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-x-6">
            <p className="meta text-ink-muted">©2026 Edge Swiss</p>
            <SoundToggle />
          </div>
        </div>
      </div>
      <p className="edge-wordmark" aria-hidden="true">
        <span>Edge Swiss</span>
      </p>
    </footer>
  );
}
