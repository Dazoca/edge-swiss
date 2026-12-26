import { Masthead } from "@/components/raster/Masthead";
import { Footer } from "@/components/raster/Footer";
import { HeroReveal } from "@/components/home/HeroReveal";
import { Countdown } from "@/components/raster/Countdown";

export const metadata = { title: "Hero reveal — prototype", robots: { index: false, follow: false } };

/** Standalone prototype of the scroll-driven masked hero. Not linked from the site. */
export default function HeroRevealProto() {
  return (
    <div className="min-h-screen">
      <Masthead />
      <HeroReveal
        word="SPOT THE BALL"
        film="/video/hero-desktop.mp4"
        poster="/video/hero-desktop-poster.jpg"
        caption={<>Volkswagen Polo GTI · Worth R300,000</>}
      >
        <p className="label" style={{ color: "rgba(243,240,232,.8)" }}>
          N°042 · <span className="edge-live-dot" aria-hidden="true" /> Live
        </p>
        <h2 className="display-xl mt-3" style={{ color: "var(--bone)" }}>
          Win the <span className="accent" style={{ color: "var(--sage)" }}>prize</span>
          <span className="edge-h1-cash">or take the cash</span>
        </h2>
      </HeroReveal>

      <section className="page border-b border-rule">
        <div className="grid-12 py-24">
          <p className="label col-span-4 text-ink md:col-span-6 lg:col-span-12">What we do</p>
          <h2 className="display-l col-span-4 mt-4 md:col-span-6 lg:col-span-8">
            The next section, <span className="accent">as it should</span>
          </h2>
        </div>
      </section>
      <Footer />
    </div>
  );
}
