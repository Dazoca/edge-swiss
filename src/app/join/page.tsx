import { Masthead } from "@/components/raster/Masthead";
import { Footer } from "@/components/raster/Footer";
import { FrontDoor } from "@/components/account/FrontDoor";
import { signInMethods } from "@/lib/data/auth";

export const metadata = { title: "Join free", robots: { index: false, follow: false } };

export default async function JoinPage() {
  const { google } = await signInMethods();
  return (
    <div className="min-h-screen">
      <Masthead current="/join" />
      <main className="ax"><FrontDoor google={google} title={["Join free", "and play"]} /></main>
      <Footer />
    </div>
  );
}
