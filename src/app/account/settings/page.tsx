import { Masthead } from "@/components/raster/Masthead";
import { MetaLabel } from "@/components/raster/MetaLabel";
import { Footer } from "@/components/raster/Footer";
import { Lines } from "@/components/motion/Lines";
import { AccountPanel } from "@/components/auth/AccountPanel";
import { NotificationSettings } from "@/components/notify/NotificationSettings";
import { getBrand } from "@/lib/skin";

export const metadata = { title: "Settings", robots: { index: false, follow: false } };

/**
 * Account settings, off the dashboard: email, name, marketing and sample preferences.
 * The dashboard is for numbers; this is the form. AccountPanel renders the settings
 * block only (it reads `settingsOnly` so the dashboard can keep its cards).
 */
export default async function AccountSettingsPage() {
  const { name } = await getBrand();
  return (
    <div className="min-h-screen">
      <Masthead current="/account" />
      <section className="page border-b border-rule">
        <div className="grid-12 pt-6 pb-10">
          <div className="col-span-4 flex items-baseline justify-between border-b border-rule pb-2 md:col-span-6 lg:col-span-12">
            <MetaLabel className="text-ink">Account</MetaLabel>
            <MetaLabel>Settings</MetaLabel>
          </div>
          <Lines
            as="h1"
            className="col-span-4 mt-6 font-display text-[36px] font-bold leading-[0.95] tracking-[-0.035em] md:col-span-6 md:text-[48px] lg:col-span-9"
            lines={[{ text: "Your details." }, { text: "And your preferences.", className: "text-ink-faint accent" }]}
          />
        </div>
      </section>
      <section className="page">
        <div className="pb-20 md:pb-28">
          <AccountPanel settingsOnly />
          <div className="px-4"><NotificationSettings brandName={name} /></div>
        </div>
      </section>
      <Footer />
    </div>
  );
}
