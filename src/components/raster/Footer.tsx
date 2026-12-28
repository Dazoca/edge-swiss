import Link from "next/link";
import { Logo } from "./Logo";
import { SoundToggle } from "@/components/motion/SoundToggle";
import { FOOTER } from "@/lib/copy";
import { SUPPORT_EMAIL, COMPANY_NAME, COMPANY_REG, ADDRESS } from "@/lib/site-config";
import { getBrand } from "@/lib/skin";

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

const MOBILE_LINKS = [
  { label: "How it works", href: "/how-it-works" },
  { label: "Judging", href: "/judging" },
  { label: "Winners", href: "/winners" },
  { label: "Help", href: "/help" },
  { label: "Play responsibly", href: "/responsible-play" },
  { label: "Terms", href: "/terms" },
  { label: "Privacy", href: "/legal/privacy" },
  { label: "Cookies", href: "/legal/cookies" },
  { label: "PAIA", href: "/legal/paia" },
];

/** design.md v2 · footer: Bone, a hairline above, plain sans links in taupe. Quiet. */
export async function Footer() {
  const brand = await getBrand();
  return (
    <footer className="page border-t border-rule bg-bone text-ink">
      {/* Phone: compact. Tab bar already covers Prizes/Play/Basket/Account. */}
      <div className="py-8 md:hidden">
        <div className="flex items-center justify-between">
          <Link href="/" className="inline-flex items-center gap-2" aria-label={brand.homeLabel}>
            <Logo className="h-4 w-4 text-ink" label={brand.name} />
            <span className="font-display text-[17px] font-semibold leading-none tracking-[-0.04em]">{brand.name}</span>
          </Link>
          <span className="label">18+ only</span>
        </div>
        <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-1">
          {MOBILE_LINKS.map((l) => (
            <li key={l.label}>
              <Link href={l.href} className="inline-flex min-h-[36px] items-center text-[14px] text-taupe">{l.label}</Link>
            </li>
          ))}
        </ul>
        <p className="mt-5 border-t border-rule pt-4 text-[11px] leading-[1.5] text-taupe">
          {FOOTER.legal} <a href={`mailto:${SUPPORT_EMAIL}`} className="text-ink underline underline-offset-2">{SUPPORT_EMAIL}</a>
        </p>
        <p className="mt-2 text-[11px] text-taupe">© 2026 {brand.name} · {COMPANY_REG}</p>
        <div className="mt-3"><SoundToggle /></div>
      </div>

      <div className="hidden md:block">
      <div className="grid-12 pb-16 pt-14 md:pb-20">
        <div className="col-span-4 md:col-span-6 lg:col-span-3">
          <Link href="/" className="inline-flex items-center gap-2" aria-label={brand.homeLabel}>
            <Logo className="h-5 w-5 text-ink" label={brand.name} />
            <span className="font-display text-[20px] font-semibold leading-none tracking-[-0.04em]">{brand.name}</span>
          </Link>
          <p className="mt-4 max-w-[30ch] text-[15px] leading-[1.5] text-taupe">
            Spot the ball. Win the prize. Skill-judged competitions, decided by five independent experts.
          </p>
        </div>

        {COLS.map((col) => (
          <div key={col.title} className="col-span-2 mt-10 md:col-span-2 lg:col-span-3 lg:mt-0">
            <p className="label">{col.title}</p>
            <ul className="mt-4 flex flex-col">
              {col.links.map((l) => (
                <li key={l.label}>
                  <Link href={l.href} className="edge-flink inline-flex min-h-[40px] items-center text-[15px] text-taupe">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}

        <div className="col-span-4 mt-12 border-t border-rule pt-6 md:col-span-6 lg:col-span-12">
          <p className="max-w-[70ch] text-[13px] leading-[1.5] text-taupe">{FOOTER.legal}</p>
          <p className="mt-3 max-w-[70ch] text-[13px] leading-[1.5] text-taupe">
            Help: <a href={`mailto:${SUPPORT_EMAIL}`} className="text-ink underline underline-offset-2">{SUPPORT_EMAIL}</a> · {brand.name} · {COMPANY_REG} · {ADDRESS}
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
            <p className="text-[13px] text-taupe">© 2026 {brand.name}</p>
            <p className="text-[13px] text-taupe">
              18+ only ·{" "}
              <Link href="/responsible-play" className="text-ink underline underline-offset-2">Play responsibly</Link>
            </p>
          </div>
        </div>
      </div>
      </div>
    </footer>
  );
}
