import type { Metadata } from "next";
import Link from "next/link";
import { TextPage, Q } from "@/components/raster/TextPage";
import { ContactBlock } from "@/components/raster/ContactBlock";
import { SUPPORT_EMAIL } from "@/lib/site-config";
import { JsonLd } from "@/components/seo/JsonLd";
import { faqLd, graph } from "@/lib/seo";
import { FAQ } from "@/lib/faq";
import { getBrand } from "@/lib/skin";



export async function generateMetadata(): Promise<Metadata> {
  const { name } = await getBrand();
  return {
  title: "Help",
  description: `Answers on playing spot the ball, tickets, payment, refunds, winners and age rules at ${name}. Still stuck? Email the team, we reply in two days.`,
  alternates: { canonical: "/help" },
  openGraph: { images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: `${name} · Spot the Ball prize competitions in South Africa` }],  title: `Help · ${name}`, description: "Answers on playing spot the ball, tickets, payment, refunds, winners and age rules.", url: "/help", siteName: `${name}`, locale: "en_ZA", type: "website" },
  twitter: { card: "summary_large_image" },
};
}

export default function HelpPage() {
  return (
    <TextPage current="/help" label="Help" title="Questions, answered." lead={<>Short answers to what people ask most. Still stuck? Email <a href={`mailto:${SUPPORT_EMAIL}`} className="underline">{SUPPORT_EMAIL}</a>.</>}>
      <JsonLd data={graph(faqLd(FAQ))} />
      <h2>Playing</h2>
      <Q q="How do I play?">
        Pick a prize and add tickets to your basket. Each ticket is one pick. In the game you see a match photo with the ball taken out, and you place a mark where you think the centre of the ball was. Once every pick is placed, you pay. <Link href="/how-it-works">How it works</Link>
      </Q>
      <Q q="Is this gambling?">
        No. It is a competition of skill: your judgement of where the ball was decides the result, not chance. Even so, only spend what you can afford. <Link href="/responsible-play">Responsible play</Link>
      </Q>
      <Q q="When are my picks locked?">
        When your payment confirms. From then on, each pick is written to the entry ledger and cannot be changed. Until you pay, you can move or remove picks freely.
      </Q>
      <h2>Judging and winners</h2>
      <Q q="How is the winner decided?">
        Five independent football experts each mark where the ball was. The official position is the average of their five marks. The pick closest to it wins the prize its ticket was bought for. An independent attorney checks the process. <Link href="/judging">Judging</Link>
      </Q>
      <Q q="How do I know if I won?">
        We email winners and publish the full ranking on the <Link href="/winners">winners page</Link>. Before a prize is handed over we verify the winner&rsquo;s South African ID and phone number.
      </Q>
      <h2>Payment and refunds</h2>
      <Q q="How do I pay?">
        You pay inside the game, once all your picks are placed. Payments are processed over an encrypted connection; we never see or store your full card number.
      </Q>
      <Q q="Can I get a refund?">
        You get a full refund if the competition has closed, or the tickets have sold out, by the time your payment comes through. Once your picks are locked, tickets are non-refundable unless the competition is cancelled. <Link href="/terms">Rules</Link>
      </Q>
      <h2>Age and eligibility</h2>
      <Q q="Who can enter?">
        South African residents aged 18 or over. Under-18s may not enter, and we will void entries from anyone under 18.
      </Q>
      <Q q="Can I limit or pause my play?">
        Yes. Email us to set a spending limit or exclude yourself for a period. <Link href="/responsible-play">Responsible play</Link>
      </Q>

      <h2 id="contact">Contact</h2>
      <p>We reply to email within two working days.</p>
      <ContactBlock />
    </TextPage>
  );
}
