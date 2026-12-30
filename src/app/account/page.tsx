import { Masthead } from "@/components/raster/Masthead";
import { Footer } from "@/components/raster/Footer";
import { Overview } from "@/components/account/Overview";
import { catalogue } from "@/lib/data";
import { signInMethods } from "@/lib/data/auth";
import { playRows } from "@/lib/data/rows";

export const metadata = { title: "Account", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function AccountPage() {
  const [{ period }, rows, { google }] = await Promise.all([catalogue(), playRows(), signInMethods()]);
  return (
    <div className="min-h-screen">
      <Masthead current="/account" />
      <main className="ax"><Overview rows={rows} google={google} round={period ? { number: period.number, closesAt: period.closesAt, live: period.status === "live" } : null} /></main>
      <Footer />
    </div>
  );
}
