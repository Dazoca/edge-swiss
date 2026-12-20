import { Masthead } from "@/components/raster/Masthead";
import { MetaLabel } from "@/components/raster/MetaLabel";
import { Footer } from "@/components/raster/Footer";
import { Callback } from "@/components/auth/Callback";

export const metadata = { title: "Signing in · Edge Swiss", robots: { index: false } };

export default function AuthCallbackPage() {
  return (
    <div className="min-h-screen">
      <Masthead />
      <section className="page border-b border-rule">
        <div className="grid-12 pt-6 pb-24">
          <div className="col-span-4 border-b border-rule pb-2 md:col-span-6 lg:col-span-12">
            <MetaLabel className="text-ink">{"{01} Sign in"}</MetaLabel>
          </div>
          <div className="col-span-4 mt-10 md:col-span-6 lg:col-span-8">
            <Callback />
          </div>
        </div>
      </section>
      <Footer />
    </div>
  );
}
