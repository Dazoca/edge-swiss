import { Masthead } from "@/components/raster/Masthead";
import { MetaLabel } from "@/components/raster/MetaLabel";
import { Footer } from "@/components/raster/Footer";
import { Lines } from "@/components/motion/Lines";
import { AccountPanel } from "@/components/auth/AccountPanel";
import { NotificationSettings } from "@/components/notify/NotificationSettings";
import { AUTH } from "@/lib/copy";

export const metadata = { title: "Account", robots: { index: false, follow: false } };

export default function AccountPage() {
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
      <section className="page border-b border-rule">
        <div className="pb-20 md:pb-28">
          <AccountPanel />
          <div className="px-4"><NotificationSettings /></div>
        </div>
      </section>
      <Footer />
    </div>
  );
}
