import { Masthead } from "@/components/raster/Masthead";
import { Footer } from "@/components/raster/Footer";
import { MetaLabel } from "@/components/raster/MetaLabel";
import { Button, TextLink } from "@/components/raster/Button";
import { Lines } from "@/components/motion/Lines";
import { SearchFrame } from "@/components/graphics/SearchFrame";

export const metadata = { title: "Page not found · Edge Swiss" };

export default function NotFound() {
  return (
    <div className="min-h-screen">
      <Masthead />
      <section className="page flex flex-wrap items-end gap-x-6 gap-y-12 pb-24 pt-12">
        <div className="flex min-w-0 flex-[6_1_420px] flex-col gap-8">
          <MetaLabel>404 · Page not found</MetaLabel>
          <Lines as="h1" className="h-xl" lines={[{ text: "The ball" }, { text: "is not here.", className: "text-ink-faint" }]} />
          <p className="lead max-w-[40ch]">We looked across the whole frame. This page does not exist, or it has moved.</p>
          <div className="flex flex-wrap items-center gap-6">
            <Button href="/prizes" variant="signal">See the prizes →</Button>
            <TextLink href="/">Back to the start →</TextLink>
          </div>
        </div>
        <SearchFrame className="min-w-0 flex-[6_1_420px]" />
      </section>
      <Footer />
    </div>
  );
}
