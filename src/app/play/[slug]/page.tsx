import { notFound } from "next/navigation";
import { PlayShell } from "@/components/game/PlayShell";
import { listOffers, getOffer } from "@/lib/data";

export const metadata = { title: "Play · Edge Swiss", robots: { index: false, follow: false } };

export async function generateStaticParams() {
  return (await listOffers()).map((c) => ({ slug: c.slug }));
}

export default async function PlayPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!(await getOffer(slug))) notFound();
  return <PlayShell focus={slug} />;
}
