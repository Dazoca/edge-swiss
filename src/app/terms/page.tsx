import type { Metadata } from "next";
import Link from "next/link";
import { TextPage } from "@/components/raster/TextPage";
import { ContactBlock } from "@/components/raster/ContactBlock";
import { getBrand } from "@/lib/skin";

export async function generateMetadata(): Promise<Metadata> {
  const { name } = await getBrand();
  return {
  title: "Rules",
  description: `The ${name} competition rules in plain language: who may enter, how tickets and picks work, how we judge, payment, refunds and prize claims.`,
  alternates: { canonical: "/terms" },
  openGraph: { images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: `${name} · Spot the Ball prize competitions in South Africa` }],  title: `Rules · ${name}`, description: "Who may enter, how tickets and picks work, how we judge, payment, refunds and prize claims.", url: "/terms", siteName: `${name}`, locale: "en_ZA", type: "website" },
  twitter: { card: "summary_large_image" },
};
}

export default async function TermsPage() {
  const { name } = await getBrand();
  return (
    <TextPage current="/terms" label="Rules" title="Competition rules." lead={`A plain-language summary of how ${name} competitions run.`}>
      <h2>1. Who can enter</h2>
      <p>South African residents aged 18 or over. One account per person. We verify the winner&rsquo;s South African ID and phone number before a prize is handed over.</p>

      <h2>2. Tickets and picks</h2>
      <p>Each ticket is bought for one prize, at that prize&rsquo;s price, and gives you one pick on the competition&rsquo;s match photo. Bulk discounts apply across the whole basket, as shown at checkout.</p>

      <h2>3. Locking</h2>
      <p>Picks lock when your payment confirms. After that they are written to the entry ledger and cannot be changed.</p>

      <h2>4. Judging</h2>
      <p>Five independent football experts each mark the ball. The official position is the mean of their marks. Every ticket is ranked by its distance to that position, and the closest pick wins the prize its ticket was bought for. An independent attorney oversees the process. Full details: <Link href="/judging">Judging</Link>.</p>

      <h2>5. Payment and refunds</h2>
      <ul>
        <li>You pay once, inside the game, after placing every pick.</li>
        <li>If the competition has closed, or the ticket limit has been reached, by the time your payment is confirmed, your tickets are not issued and you are refunded in full.</li>
        <li>Once your picks are locked, tickets are non-refundable unless the competition is cancelled, in which case you are refunded in full.</li>
      </ul>

      <h2>6. Responsible play</h2>
      <p>Only spend what you can afford. You can ask us to set a limit or exclude you. <Link href="/responsible-play">Responsible play</Link></p>

      {/* LEGAL REVIEW: Rewards section drafted 2026-12-23 — needs review before launch. */}
      <h2 id="rewards">7. Rewards (points)</h2>
      <p>
        Members earn points for paid entries, for the accuracy of judged picks, for referring friends whose first paid order
        completes, and for playing consecutive rounds. Points can only be used as a discount on future tickets, up to the
        share of a basket shown at checkout. Points have no cash value, can&apos;t be exchanged for cash, and are
        non-transferable. Points expire 12 months after they are earned (the oldest points are used first). Points earned on an
        order that is refunded or reversed are removed, and points used on an order that doesn&apos;t complete are returned.
        Points obtained by self-referral, duplicate accounts or other abuse may be removed. {name} may change or end the
        programme at any time.
      </p>
      <h2>Contact</h2>
      <ContactBlock />
    </TextPage>
  );
}
