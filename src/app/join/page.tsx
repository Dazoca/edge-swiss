import { Masthead } from "@/components/raster/Masthead";
import { MetaLabel } from "@/components/raster/MetaLabel";
import { Stepper } from "@/components/raster/Stepper";
import { JoinForm } from "@/components/auth/JoinForm";
import { signInMethods } from "@/lib/data/auth";
import { Footer } from "@/components/raster/Footer";
import { Lines } from "@/components/motion/Lines";
import { JOIN } from "@/lib/copy";

export const metadata = { title: "Join free · Edge Swiss", robots: { index: false, follow: false } };

const POINTS = [
  { n: "01", title: "Free to join", body: "No purchase, no ticket, no payment of any kind." },
  { n: "02", title: "Entered every month", body: "Members go into the monthly draw automatically." },
  { n: "03", title: "One link, no password", body: "We email a sign-in link. The same link signs you in next time." },
];

export default async function JoinPage() {
  const { google } = await signInMethods();
  return (
    <div className="min-h-screen">
      <Masthead current="/join" />

      <section className="page field-lilac">
        <div className="grid-12 pt-6 pb-16">
          <div className="col-span-4 flex items-baseline justify-between border-b border-rule pb-2 md:col-span-6 lg:col-span-12">
            <MetaLabel className="text-ink">{"Free membership"}</MetaLabel>
            <MetaLabel>{JOIN.label}</MetaLabel>
          </div>

          <Lines
            as="h1"
            className="h-xl col-span-4 mt-8 md:col-span-6 lg:col-span-8"
            lines={[{ text: JOIN.title }, { text: `${JOIN.turn}.`, faint: true }]}
          />

          <div className="col-span-4 mt-8 md:col-span-6 lg:col-span-4 lg:flex lg:items-end">
            <p className="max-w-[42ch] text-[17px] leading-[26px] text-ink-muted">{JOIN.lead}</p>
          </div>
        </div>
      </section>

      <section className="page border-b border-rule">
        <div className="grid-12 py-16">
          <div className="col-span-4 md:col-span-6 lg:col-span-6" data-sr>
            <Stepper steps={["Email", "Sign-in link", "Your details"]} current={0} />

            <JoinForm google={google} />

            <p className="mt-8 max-w-[62ch] text-[13px] leading-[18px] text-ink-muted">{JOIN.note}</p>
          </div>

          <ol className="col-span-4 mt-14 md:col-span-6 lg:col-span-5 lg:col-start-8 lg:mt-0">
            {POINTS.map((p) => (
              <li key={p.n} className="edge-step grid grid-cols-[56px_1fr] gap-4 border-t border-rule py-6 last:border-b" data-sr>
                <span className="edge-step__n font-mono text-[28px] font-medium leading-none tracking-[-0.04em]">{p.n}</span>
                <div>
                  <h2 className="font-display text-[22px] font-medium leading-[1.15] tracking-[-0.02em]">{p.title}</h2>
                  <p className="mt-2 text-[15px] leading-6 text-ink-muted">{p.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <Footer />
    </div>
  );
}
