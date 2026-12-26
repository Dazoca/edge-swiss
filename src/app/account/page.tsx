import { Masthead } from "@/components/raster/Masthead";
import { MetaLabel } from "@/components/raster/MetaLabel";
import { Footer } from "@/components/raster/Footer";
import { Lines } from "@/components/motion/Lines";
import { AccountPanel } from "@/components/auth/AccountPanel";
import { AccountLiveStrip } from "@/components/account/AccountLiveStrip";
import { Button } from "@/components/raster/Button";
import { catalogue } from "@/lib/data";
import { AUTH } from "@/lib/copy";

export const metadata = { title: "Account", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function AccountPage() {
  const { period } = await catalogue();
  return (
    <div className="min-h-screen">
      <Masthead current="/account" />
      <section className="page edge-acct-head border-b border-rule">
        <div className="grid-12 pt-6 pb-10">
          <div className="col-span-4 flex items-baseline justify-between border-b border-rule pb-2 md:col-span-6 lg:col-span-12">
            <MetaLabel className="text-ink">{"Account"}</MetaLabel>
            <MetaLabel>Member</MetaLabel>
          </div>
          <Lines
            as="h1"
            className="col-span-4 mt-6 font-display text-[36px] font-bold leading-[0.95] tracking-[-0.035em] md:col-span-6 md:text-[48px] lg:col-span-9"
            lines={[{ text: AUTH.accountTitle }, { text: "Your numbers.", className: "text-ink-faint accent" }]}
          />
        </div>
      </section>

      {/* Why come back: the live round, its close time and a way in. */}
      {period ? <AccountLiveStrip closesAt={period.closesAt} number={period.number} /> : null}

      <section className="page">
        <div className="pb-20 md:pb-28">
          <AccountPanel />
          {/* Settings live on their own page so the dashboard stays numbers-first. */}
          <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-rule pt-6">
            <MetaLabel>Settings</MetaLabel>
            <Button href="/account/settings" variant="ghost" size="md">Email, name &amp; preferences →</Button>
          </div>
        </div>
      </section>
      <Footer />
    </div>
  );
}
