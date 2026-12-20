import { Masthead } from "@/components/raster/Masthead";
import { MetaLabel } from "@/components/raster/MetaLabel";
import { Stepper } from "@/components/raster/Stepper";
import { Field, TextInput, Checkbox } from "@/components/raster/Field";
import { Button } from "@/components/raster/Button";

export const metadata = { title: "Join free — Edge Swiss" };

export default function JoinPage() {
  return (
    <div className="min-h-screen">
      <Masthead current="/join" />
      <main className="px-5 py-12 md:px-12">
        <div className="flex items-baseline justify-between border-b-2 border-ink pb-2">
          <MetaLabel className="text-ink">{"{01} Free membership"}</MetaLabel>
          <MetaLabel>No ticket needed</MetaLabel>
        </div>

        <h1 className="mt-8 max-w-[24ch] font-display text-[56px] font-medium leading-[0.92] tracking-[-0.045em] md:text-[112px]">
          Join the members&apos;
          <span className="block text-ink-faint">monthly draw</span>
        </h1>

        <p className="mt-6 max-w-[48ch] text-[20px] leading-7 text-ink-muted">
          Free to join. Members enter the monthly draw automatically — no purchase, no ticket, no
          payment of any kind.
        </p>

        <div className="mt-12 max-w-[560px]">
          <Stepper steps={["Email", "Phone", "SA ID", "Name", "Consents"]} current={0} />

          <form className="mt-8 space-y-6">
            <Field label="Email address" id="join-email" hint="We send one magic link. No password.">
              <TextInput id="join-email" type="email" placeholder="you@example.co.za" />
            </Field>
            <Field label="Phone number" id="join-phone" hint="We send a one-time code by WhatsApp or SMS.">
              <TextInput id="join-phone" type="tel" placeholder="082 000 0000" />
            </Field>
            <Checkbox id="join-terms" label="I am 18 or older, I live in South Africa and I accept the rules and privacy notice." />
            <div>
              <Button variant="ink" type="submit">
                Join free →
              </Button>
            </div>
          </form>

          <p className="mt-8 max-w-[62ch] text-[13px] leading-[18px] text-ink-muted">
            The members&apos; draw is a free promotional competition, separate from the paid skill
            competitions. Winning a paid competition requires a correctly judged pick — not chance.
          </p>
        </div>
      </main>
    </div>
  );
}
