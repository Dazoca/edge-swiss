import type { Metadata } from "next";
import Link from "next/link";
import { TextPage } from "@/components/raster/TextPage";
import { SUPPORT_EMAIL, HELPLINE } from "@/lib/site-config";
import { getBrand } from "@/lib/skin";

export async function generateMetadata(): Promise<Metadata> {
  const { name } = await getBrand();
  return {
  title: "Responsible play",
  description: `${name} is for adults aged 18 and over in South Africa. Set spending limits, take breaks, self-exclude, or call the free 0800 006 008 helpline.`,
  alternates: { canonical: "/responsible-play" },
  openGraph: { images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: `${name} · Spot the Ball prize competitions in South Africa` }],  title: `Responsible play · ${name}`, description: `${name} is for adults aged 18 and over in South Africa. Set limits, take breaks and get help.`, url: "/responsible-play", siteName: `${name}`, locale: "en_ZA", type: "website" },
  twitter: { card: "summary_large_image" },
};
}

export default async function ResponsiblePlayPage() {
  const { name } = await getBrand();
  return (
    <TextPage current="/responsible-play" label="Responsible play" title="Play for fun. Spend what you can afford." lead={`${name} is a competition of skill, not luck. But a ticket still costs money, so keep it a game.`}>
      <h2>18+ only</h2>
      <p>You must be 18 or older and live in South Africa to enter. Under-18s are not allowed to play. We check ID before any prize is handed over, and we void entries from anyone under 18.</p>

      <h2>Keep it in check</h2>
      <ul>
        <li>Decide on a budget before you play, and stick to it.</li>
        <li>Never spend money meant for rent, food, bills or debt.</li>
        <li>Take breaks. Don&rsquo;t buy more tickets to make up for a loss.</li>
        <li>Don&rsquo;t play when you&rsquo;re stressed, upset or have been drinking.</li>
      </ul>

      <h2>Set a limit or take a break</h2>
      <p>
        Email <a href={`mailto:${SUPPORT_EMAIL}?subject=Limit%20or%20self-exclusion%20request`}>{SUPPORT_EMAIL}</a> from the address on your account to:
      </p>
      <ul>
        <li>set a monthly spending limit,</li>
        <li>pause your account for a set time, or</li>
        <li>exclude yourself from {name}. We will close your account and stop all marketing to you.</li>
      </ul>
      <p>We act on these requests within two working days.</p>

      <h2>Get help</h2>
      <p>
        If gambling-style spending is a concern for you or someone close to you, free and confidential help is available.
        The {HELPLINE.name} runs a toll-free helpline: <a href={`tel:${HELPLINE.tel}`}>{HELPLINE.phone}</a>. You can also visit{" "}
        <a href={HELPLINE.url} rel="noopener noreferrer" target="_blank">responsiblegambling.org.za</a>, which is run with the South African Responsible Gambling Foundation.
      </p>
      <p>
        Questions about how {name} works? See <Link href="/help">Help</Link> or the <Link href="/terms">rules</Link>.
      </p>
    </TextPage>
  );
}
