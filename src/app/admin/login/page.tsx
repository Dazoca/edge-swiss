import { Masthead } from "@/components/raster/Masthead";
import { MetaLabel } from "@/components/raster/MetaLabel";
import { Footer } from "@/components/raster/Footer";
import { AdminLogin } from "@/components/admin/AdminLogin";

export const metadata = { title: "Sign in · Edge Swiss", robots: { index: false, follow: false } };

export default function AdminLoginPage() {
  return (
    <div className="min-h-screen">
      <Masthead />
      <section className="page border-b border-rule">
        <div className="grid-12 pt-6 pb-24">
          <div className="col-span-4 border-b border-rule pb-2 md:col-span-6 lg:col-span-12">
            <MetaLabel className="text-ink">{"Sign in"}</MetaLabel>
          </div>
          <div className="col-span-4 mt-10 md:col-span-6 lg:col-span-6">
            <AdminLogin />
          </div>
        </div>
      </section>
      <Footer />
    </div>
  );
}
