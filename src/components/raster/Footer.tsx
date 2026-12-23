import Link from "next/link";
import { SoundToggle } from "@/components/motion/SoundToggle";
import { Logo } from "./Logo";
import { PaymentMarks } from "@/components/trust/PaymentTrust";
import { FOOTER } from "@/lib/copy";
import { SUPPORT_EMAIL, COMPANY_NAME, COMPANY_REG, ADDRESS } from "@/lib/site-config";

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
  return (
    <footer className="page edge-footer overflow-hidden">
      <div className="grid-12 py-16 md:py-20">
        <div className="col-span-4 md:col-span-6 lg:col-span-3">
          <Link href="/" className="flex items-baseline gap-2" aria-label="Edge Swiss home">
            <Logo className="h-5 w-5 self-center text-ink" />
            <span className="font-display text-[22px] leading-none">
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
            <ul className="mt-3 space-y-0 md:space-y-2">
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

        <div className="col-span-4 mt-12 border-t border-rule pt-6 md:col-span-6 lg:col-span-12">
          <div className="edge-footer__trust">
            <div className="edge-footer__trust-row">
              <PaymentMarks />
              <span>Secure payment · 256-bit encrypted</span>
              <span>18+ · SA residents</span>
            </div>
            <p className="mt-3 max-w-[86ch] normal-case tracking-normal">
              Refunded in full if the competition has closed or tickets have sold out by the time your payment lands.
              Once your picks are locked, tickets are non-refundable unless the competition is cancelled.{" "}
              <Link href="/terms" className="underline">Terms</Link>
            </p>
          </div>
          <p className="mt-6 max-w-[62ch] text-[13px] leading-[18px] text-ink-muted">
            {FOOTER.legal}
          </p>
          <p className="mt-2 text-[13px] leading-[18px] text-ink-muted">
            Help: <a href={`mailto:${SUPPORT_EMAIL}`} className="underline">{SUPPORT_EMAIL}</a> · {COMPANY_NAME} · {COMPANY_REG} · {ADDRESS} ·{" "}
            <Link href="/responsible-play" className="underline">Play responsibly</Link>
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-x-6">
            <p className="meta text-ink-muted">©2026 Edge Swiss</p>
            <SoundToggle />
          </div>
        </div>
      </div>
      <div className="edge-pearl-stage page" aria-hidden="true">
        <span className="edge-pearl-shadow" />
        <span className="edge-pearl" />
      </div>
      <p className="edge-wordmark page" aria-hidden="true">
        <span>Edge Swiss</span>
      </p>
    </footer>
  );
}
