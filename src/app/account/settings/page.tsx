import { Masthead } from "@/components/raster/Masthead";
import { Footer } from "@/components/raster/Footer";
import { Settings } from "@/components/account/Settings";

export const metadata = { title: "Settings", robots: { index: false, follow: false } };

export default function AccountSettingsPage() {
  return (
    <div className="min-h-screen">
      <Masthead current="/account" />
      <main className="ax"><Settings /></main>
      <Footer />
    </div>
  );
}
