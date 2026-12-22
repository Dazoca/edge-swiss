import Link from "next/link";
import { TextPage } from "@/components/raster/TextPage";
import { ContactBlock } from "@/components/raster/ContactBlock";

export const metadata = {
  title: "Rules · Edge Swiss",
  description: "The competition rules: who can enter, how tickets, picks, judging, payment and refunds work.",
};

export default function TermsPage() {
  return (
    <TextPage current="/terms" label="Rules" title="Competition rules." lead="A plain-language summary of how Edge Swiss competitions run.">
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

      <h2>Contact</h2>
      <ContactBlock />
    </TextPage>
  );
}
