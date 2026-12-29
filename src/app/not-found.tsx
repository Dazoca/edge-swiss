import { PressTitle } from "@/components/motion/PressTitle";
import Link from "next/link";
import { Masthead } from "@/components/raster/Masthead";
import { Footer } from "@/components/raster/Footer";

export const metadata = { title: "Page not found" };

/** design.md v2: calm 404. One message, one primary action. */
export default function NotFound() {
  return (
    <div className="min-h-screen">
      <Masthead />
      <section className="page">
        <div className="grid-12 pb-24 pt-12 md:pt-20">
          <p className="label col-span-4 md:col-span-6 lg:col-span-12">Page not found</p>
          <PressTitle className="col-span-4 mt-4 md:col-span-6 lg:col-span-12" lines={[{ text: "The ball is" }, { text: "not here", accent: true }]} />
          <p className="col-span-4 mt-5 max-w-[40ch] text-[16px] leading-[1.55] text-taupe md:col-span-6">
            This page does not exist, or it has moved.
          </p>
          <div className="col-span-4 mt-8 flex flex-col gap-5 md:col-span-6 md:flex-row md:items-center md:gap-8">
            <Link href="/prizes" className="edge-cta inline-flex h-[52px] items-center justify-center bg-ink px-8 text-[16px] font-medium text-bone">
              See the prizes
            </Link>
            <Link href="/" className="text-[15px] text-ink underline decoration-1 underline-offset-4">Back to the start →</Link>
          </div>
        </div>
      </section>
      <Footer />
    </div>
  );
}
