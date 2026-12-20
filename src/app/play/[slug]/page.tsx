import { notFound } from "next/navigation";
import { PlayShell } from "@/components/game/PlayShell";
import { listCompetitions, getCompetition } from "@/lib/data";

export const metadata = { title: "Play — Edge Swiss" };

export async function generateStaticParams() {
  return (await listCompetitions()).map((c) => ({ slug: c.slug }));
}

export default async function PlayPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!(await getCompetition(slug))) notFound();
  return <PlayShell focus={slug} />;
}
