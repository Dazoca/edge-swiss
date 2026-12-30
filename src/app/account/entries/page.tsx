import { Masthead } from "@/components/raster/Masthead";
import { Footer } from "@/components/raster/Footer";
import { Tickets } from "@/components/account/Tickets";
import { activePeriod } from "@/lib/data";
import { playRows } from "@/lib/data/rows";

export const metadata = { title: "Your tickets", robots: { index: false, follow: false } };

export default async function EntriesPage() {
  const [period, rows] = await Promise.all([activePeriod(), playRows()]);
  return (
    <div className="min-h-screen">
      <Masthead current="/account" />
      <main className="ax"><Tickets rows={rows} round={period?.number ?? null} /></main>
      <Footer />
    </div>
  );
}
