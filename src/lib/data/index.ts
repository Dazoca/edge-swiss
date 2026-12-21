import { cache } from "react";
import { COMPETITIONS, PRIZES } from "./store";
import type { Competition, Prize } from "./types";

const URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

/** URL for game_images.public_image_path (seeded rows use site paths like /prizes/x.jpg). */
function gameImageUrl(path: string): string {
  if (path.startsWith("/") || path.startsWith("http")) return path;
  return `${URL}/storage/v1/object/public/game-images/${path}`;
}

export type Catalogue = { prizes: Prize[]; competitions: Competition[]; source: "database" | "fixtures" };

async function rest<T>(path: string): Promise<T[]> {
  const res = await fetch(`${URL}/rest/v1/${path}`, {
    headers: { apikey: KEY as string },
    next: { revalidate: 60, tags: ["catalogue"] },
  });
  if (!res.ok) throw new Error(`${path}: ${res.status}`);
  return res.json();
}

type PrizeRow = {
  id: string; slug: string; brand: string; model: string; body_type: string | null; category: string;
  rrp_cents: number; cash_alternative_cents: number; cash_alternative_pct: number; images: string[]; description: string;
  field_word: string | null; field_tone: string | null;
};
type CompetitionRow = {
  id: string; number: string; slug: string; lane: string; status: string; opens_at: string; closes_at: string;
  ticket_price_cents: number; max_paid_tickets_per_person: number; game_type: string; rules_version: string;
};

/**
 * The prize catalogue. Read from Supabase with the publishable key (read-only by row level security),
 * refreshed every minute. Falls back to the fixtures when the database is not configured or not reachable.
 */
export const catalogue = cache(async (): Promise<Catalogue> => {
  const fixtures: Catalogue = { prizes: PRIZES, competitions: COMPETITIONS, source: "fixtures" };
  if (!URL || !KEY) return fixtures;
  try {
    const [prizeRows, compRows, links, images, counts] = await Promise.all([
      // Archived prizes are hidden from the public site.
      rest<PrizeRow>("prizes?select=*&archived_at=is.null"),
      // Players never see draft or archived competitions.
      rest<CompetitionRow>("competitions?select=*&status=not.in.(draft,archived)&archived_at=is.null&order=number"),
      rest<{ competition_id: string; prize_id: string }>("competition_prizes?select=competition_id,prize_id"),
      rest<{ competition_id: string; public_image_path: string; width_px: number; height_px: number }>("game_images_public?select=competition_id,public_image_path,width_px,height_px"),
      rest<{ competition_id: string; tickets_sold: number }>("competition_ticket_counts?select=*"),
    ]);
    if (prizeRows.length === 0 || compRows.length === 0) return fixtures;

    const prizes: Prize[] = prizeRows.map((p) => ({
      slug: p.slug,
      brand: p.brand,
      model: p.model,
      bodyType: p.body_type ?? "",
      category: p.category as Prize["category"],
      rrpCents: Number(p.rrp_cents),
      cashAlternativeCents: Number(p.cash_alternative_cents),
      cashAlternativePct: p.cash_alternative_pct,
      description: p.description,
      image: p.images?.[0] ?? "",
      images: p.images ?? [],
      fieldWord: p.field_word ?? undefined,
      fieldTone: (p.field_tone ?? undefined) as Prize["fieldTone"],
    }));
    const slugById = new Map(prizeRows.map((p) => [p.id, p.slug]));
    const competitions: Competition[] = compRows.flatMap((c) => {
      const prizeSlug = slugById.get(links.find((l) => l.competition_id === c.id)?.prize_id ?? "");
      if (!prizeSlug) return [];
      const img = images.find((i) => i.competition_id === c.id);
      return [{
        slug: c.slug,
        number: c.number,
        lane: c.lane as Competition["lane"],
        status: c.status as Competition["status"],
        prizeSlug,
        ticketPriceCents: Number(c.ticket_price_cents),
        maxPaidTicketsPerPerson: c.max_paid_tickets_per_person,
        opensAt: c.opens_at,
        closesAt: c.closes_at,
        gameType: c.game_type,
        rulesVersion: c.rules_version,
        ticketsSold: counts.find((n) => n.competition_id === c.id)?.tickets_sold ?? 0,
        imageWidth: img?.width_px ?? 3200,
        imageHeight: img?.height_px ?? 2133,
        gameImage: img ? gameImageUrl(img.public_image_path) : undefined,
      }];
    });
    // Live prizes first, then by competition number
    competitions.sort((a, b) => Number(b.status === "live") - Number(a.status === "live") || a.number.localeCompare(b.number));
    return { prizes, competitions, source: "database" };
  } catch (e) {
    console.error("catalogue: database read failed, using fixtures", e);
    return fixtures;
  }
});

export async function listPrizes(): Promise<Prize[]> {
  return (await catalogue()).prizes;
}

export async function listCompetitions(): Promise<Competition[]> {
  return (await catalogue()).competitions;
}

export async function getCompetition(slug: string): Promise<Competition | undefined> {
  return (await catalogue()).competitions.find((c) => c.slug === slug);
}

export async function getPrize(slug: string): Promise<Prize | undefined> {
  return (await catalogue()).prizes.find((p) => p.slug === slug);
}

export async function liveCompetition(): Promise<Competition> {
  const { competitions } = await catalogue();
  return competitions.find((c) => c.status === "live") ?? competitions[0];
}
