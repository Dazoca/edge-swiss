import Link from "next/link";
import { SoundToggle } from "@/components/motion/SoundToggle";
import { FOOTER } from "@/lib/copy";
import { SUPPORT_EMAIL, COMPANY_NAME, COMPANY_REG, ADDRESS, isPlaceholder } from "@/lib/site-config";

const LINKS = [
  ["Prizes", "/prizes"], ["Free play", "/free-play"], ["How it works", "/how-it-works"], ["Winners", "/winners"],
  ["Your account", "/account"], ["Your entries", "/account/entries"], ["Help", "/help"], ["Play responsibly", "/responsible-play"],
  ["Rules", "/terms"], ["Privacy", "/legal/privacy"], ["Cookies", "/legal/cookies"], ["PAIA", "/legal/paia"],
] as const;

/** The end of every page: plain links, then the name as wide as the screen with the ball as the dot of the i. */
export function Footer() {
  const company = [COMPANY_NAME, COMPANY_REG, ADDRESS].filter((x) => !isPlaceholder(x)).join(", ");
  return (
    <footer className="ft">
      <ul className="ft-links">{LINKS.map(([label, href]) => <li key={href}><Link href={href}>{label}</Link></li>)}</ul>
      <Link href="/" className="ft-name" aria-label="Edge Swiss home"><span aria-hidden="true">Edge Sw<i>ı<u /></i>ss</span></Link>
      <div className="ft-small">
        <p>{FOOTER.legal}</p>
        <p>Help: <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a><br />© 2026 {company}</p>
        <p>18+ only. <Link href="/responsible-play">Play responsibly</Link></p>
        <SoundToggle />
      </div>
    </footer>
  );
}
