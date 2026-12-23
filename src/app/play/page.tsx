import { PlayShell } from "@/components/game/PlayShell";

export const metadata = { title: "Play", robots: { index: false, follow: false } };

export default function PlayPage() {
  return <PlayShell />;
}
