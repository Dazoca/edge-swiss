import { PressTitle } from "@/components/motion/PressTitle";
import { LostBall } from "@/components/graphics/LostBall";
import { Masthead } from "@/components/raster/Masthead";
import { Footer } from "@/components/raster/Footer";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <div className="min-h-screen">
      <Masthead />
      <main className="ax">
        <PressTitle lines={[{ text: "The ball is" }, { text: "not here", accent: true }]} />
        <p className="ax-lead" style={{ margin: "18px 0 22px" }}>This page does not exist, or it has moved. While you are here, can you find the ball?</p>
        <LostBall />
      </main>
      <Footer />
    </div>
  );
}
