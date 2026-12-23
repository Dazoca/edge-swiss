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
      <section className="page border-b border-rule">
        <div className="grid-12 pt-6 pb-6">
          <div className="col-span-4 flex items-baseline justify-between border-b border-rule pb-2 md:col-span-6 lg:col-span-12">
            <MetaLabel className="text-ink">{"Account"}</MetaLabel>
            <MetaLabel>Member</MetaLabel>
          </div>
          <Lines
            as="h1"
            className="h-xl col-span-4 mt-8 md:col-span-6 lg:col-span-9"
            lines={[{ text: AUTH.accountTitle }, { text: "Your numbers.", faint: true }]}
          />
        </div>
        <div className="pb-20">
          <AccountPanel />
          <div className="px-4"><NotificationSettings /></div>
        </div>
      </section>
      <Footer />
    </div>
  );
}
