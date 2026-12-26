import "server-only";
import { supabaseService } from "@/lib/supabase-server";
import { publicImageUrl } from "@/lib/admin/judging";
import { RECENT_RESULT } from "@/lib/data/store";

type Pt = { x: number; y: number };

/** A result as shown on the public site. Built from the DB (published only) or from the fixture. */
export type PublicResult = {
  source: "database" | "fixture";
  slug: string | null;
  href: string;
  number: string;
  prizeName: string;
  competition: string; // "N°041 · Volkswagen Golf R"
  published: string; // YYYY-MM-DD
  winner: string; // "Ticket N°000418"
  ticket: string; // "N°000418"
  distancePx: number;
  ticketsJudged: number;
  players: number;
  judges: number;
  tieBreak: string;
  judgesPosition: Pt;
  winningPick: Pt;
  samplePick?: Pt;
  samplePickDistancePx?: number;
  consensus: string;
  prizeTaken: string;
  imageHash: string;
  imageSrc: string | null;
  width?: number;
  height?: number;
  ranking: { ticket: string; distancePx: number }[];
  ledgerHeadHash: string | null;
  story: { displayName: string; town: string; headline: string; text: string; photos: string[] } | null;
  /** Handover video for the winner page (optional). */
  video: { url: string; poster?: string; caption?: string } | null;
};

export const FIXTURE_RESULT: PublicResult = {
  ...RECENT_RESULT,
  source: "fixture",
  slug: null,
  href: "/winners",
  number: RECENT_RESULT.competition.split(" · ")[0],
  prizeName: RECENT_RESULT.competition.split(" · ")[1],
  ticket: RECENT_RESULT.winner.replace("Ticket ", ""),
  imageSrc: null,
  story: null,
  video: null,
};

const TIE: Record<string, string> = { none: "None", lock_time: "Earlier pick lock", panel_vote: "Panel vote" };
const PRIZE_TAKEN: Record<string, string> = { prize: "Prize", cash: "Cash alternative" };
const round = (n: number) => Math.round(n * 100) / 100;

/**
 * Published results, newest first. ONLY rows with results.published_at set AND competition status 'published'
 * are returned; results/winners have no anon access (RLS, no policies), so this runs with the service key server-side
 * and returns only public fields (no user ids, emails, notes or verification data).
 */
async function loadPublished(slug?: string): Promise<PublicResult[]> {
  if (!process.env.SUPABASE_SECRET_KEY && !process.env.SUPABASE_SERVICE_ROLE_KEY) return [];
  const db = supabaseService();
  let q = db
    .from("competitions")
    .select("id, number, slug, title, status, results!inner(*)")
    .eq("status", "published")
    .not("results.published_at", "is", null)
    .eq("results.status", "confirmed");
  if (slug) q = q.eq("slug", slug);
  const { data: comps, error } = await q;
  if (error) throw error;
  if (!comps?.length) return [];
  const ids = comps.map((c) => c.id);
  // The prize won is the prize the winning ticket was bought for (results.prize_id).
  const wonIds = comps.map((c) => ((Array.isArray(c.results) ? c.results[0] : c.results) as Record<string, any>)?.prize_id).filter(Boolean);
  const [winners, images, links, tickets] = await Promise.all([
    db.from("winners").select("competition_id, ticket_id, display_name, headline, story, town, photos, publicity_consent, prize_choice, video_url, video_poster, video_caption").in("competition_id", ids),
    db.from("game_images").select("competition_id, public_image_path, width_px, height_px, sha256_public").in("competition_id", ids),
    db.from("prizes").select("id, brand, model").in("id", wonIds.length ? wonIds : ["00000000-0000-0000-0000-000000000000"]),
    db.from("tickets").select("competition_id, user_id").in("competition_id", ids),
  ]);
  const out: PublicResult[] = [];
  for (const c of comps) {
    const r = (Array.isArray(c.results) ? c.results[0] : c.results) as Record<string, any>;
    const w = winners.data?.find((x) => x.competition_id === c.id);
    if (!r || !w || !w.publicity_consent) continue; // never show a winner without consent
    const img = images.data?.find((x) => x.competition_id === c.id);
    const prize = links.data?.find((x) => x.id === r.prize_id) ?? null;
    const top = (r.ranking?.top ?? []) as { id: string; number: string; x: number; y: number; distance: number }[];
    const win = top.find((t) => t.id === r.winning_ticket_id) ?? top[0];
    const prizeName = prize ? `${prize.brand} ${prize.model}` : c.title ?? c.slug;
    const ticket = win ? `N°${win.number}` : "—";
    out.push({
      source: "database",
      slug: c.slug,
      href: `/winners/${c.slug}`,
      number: c.number,
      prizeName,
      competition: `${c.number} · ${prizeName}`,
      published: String(r.published_at).slice(0, 10),
      winner: `Ticket ${ticket}`,
      ticket,
      distancePx: round(Number(r.distance_px ?? win?.distance ?? 0)),
      ticketsJudged: r.ticket_count ?? 0,
      players: new Set((tickets.data ?? []).filter((t) => t.competition_id === c.id).map((t) => t.user_id)).size,
      judges: 5,
      tieBreak: TIE[r.tie_break_stage ?? "none"] ?? String(r.tie_break_stage),
      judgesPosition: { x: round(Number(r.judged_x)), y: round(Number(r.judged_y)) },
      winningPick: win ? { x: round(Number(win.x)), y: round(Number(win.y)) } : { x: 0, y: 0 },
      consensus: "Mean of 5 judges",
      prizeTaken: PRIZE_TAKEN[w.prize_choice ?? ""] ?? "—",
      imageHash: img?.sha256_public ?? "—",
      imageSrc: img ? publicImageUrl(img.public_image_path) : null,
      width: img?.width_px ?? undefined,
      height: img?.height_px ?? undefined,
      ranking: top.slice(0, 10).map((t) => ({ ticket: `N°${t.number}`, distancePx: Number(t.distance) })),
      ledgerHeadHash: r.ledger_head_hash ?? null,
      story: { displayName: w.display_name, town: w.town, headline: w.headline, text: w.story, photos: (w.photos as string[]) ?? [] },
      video: (w.video_url ?? "").trim()
        ? { url: w.video_url as string, poster: (w.video_poster as string) || undefined, caption: (w.video_caption as string) || undefined }
        : null,
    });
  }
  return out.sort((a, b) => b.published.localeCompare(a.published));
}

async function safe(slug?: string) {
  try {
    return await loadPublished(slug);
  } catch (e) {
    console.error("published results query failed", e);
    return [];
  }
}

export const publishedResults = () => safe();
export const publishedResult = async (slug: string) => (await safe(slug))[0] ?? null;
/** Latest published result, or the fixture when none exist. */
export const latestResult = async () => (await safe())[0] ?? FIXTURE_RESULT;
