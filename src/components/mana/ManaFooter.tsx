import Link from "next/link";
import { Logo } from "@/components/raster/Logo";
import { SoundToggle } from "@/components/motion/SoundToggle";
import { FOOTER } from "@/lib/copy";
import { SUPPORT_EMAIL, COMPANY_NAME, COMPANY_REG, ADDRESS } from "@/lib/site-config";
import { ManaClouds, ManaHorizon } from "./ManaArt";

const COLS = [
  {
    title: "Compete",
    links: [
      { label: "Prizes", href: "/prizes" },
      { label: "How it works", href: "/how-it-works" },
      { label: "Judging", href: "/judging" },
      { label: "Winners", href: "/winners" },
    ],
  },
  {
    title: "Play",
    links: [
      { label: "Practice", href: "/practice" },
      { label: "Daily challenge", href: "/daily" },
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
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy", href: "/legal/privacy" },
      { label: "Rules", href: "/terms" },
      { label: "Terms", href: "/terms" },
      { label: "Cookies", href: "/legal/cookies" },
    ],
  },
];

/**
 * Mana footer: clouds, a 1px horizon and the legal baseline below it. Trust and payment lines stay
 * deliberately small and quiet, under the fold of the illustrated scene.
 */
export function ManaFooter() {
  return (
    <footer className="man-playground" aria-label="Site footer">
      <div className="man-wrap" style={{ position: "relative", zIndex: 1 }}>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-end", justifyContent: "space-between", gap: "20px 40px" }}>
          <Link href="/" className="man-brand" aria-label="Edge Swiss home" style={{ fontSize: 26 }}>
            <Logo />
            <span>Edge Swiss</span>
          </Link>
          <p className="man-small m-0">Johannesburg · 26°12′S 28°03′E</p>
        </div>

        <nav aria-label="Footer" className="man-legal__grid" style={{ marginTop: 28 }}>
          {COLS.map((col) => (
            <div key={col.title}>
              <p className="man-caps m-0" style={{ marginBottom: 10, opacity: 0.6 }}>{col.title}</p>
              <ul className="m-0 p-0" style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: 4 }}>
                {col.links.map((l) => (
                  <li key={l.label}>
                    <Link href={l.href}>{l.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>

      <div className="man-wrap" style={{ position: "relative" }}>
        <ManaClouds className="" />
      </div>

      <ManaHorizon className="man-horizon" />

      <div className="man-wrap man-legal">
        <p className="man-legal__small">{FOOTER.legal}</p>
        <p className="man-legal__small">
          Help: <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a> · {COMPANY_NAME} · {COMPANY_REG} · {ADDRESS} · 18+ ·{" "}
          <Link href="/responsible-play">Play responsibly</Link>
        </p>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 16, marginTop: 14 }}>
          <p className="man-legal__small m-0">©2026 Edge Swiss · No purchase needed to play free modes</p>
          <SoundToggle />
        </div>
      </div>
    </footer>
  );
}
