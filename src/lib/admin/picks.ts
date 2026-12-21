import type { SupabaseClient } from "@supabase/supabase-js";
import { loadCompetition, loadGameImage, loadMarks, loadPeriodPrizes, loadResult, publicImageUrl } from "@/lib/admin/judging";

// TODO(auth): admin is deliberately unauthenticated for now (owner decision). Gate before launch.

export const PICK_SORTS = ["created", "ticket", "player", "x", "y", "distance", "rank", "prize"] as const;
export type PickSort = (typeof PICK_SORTS)[number];
export const PAGE_SIZES = [25, 50, 100, 200] as const;
/** Max individual points sent to the heat map (the density grid always covers every pick). */
export const POINT_LIMIT = 5000;
/** Legacy fixture size, used when a competition has no game image yet. */
export const FALLBACK_IMAGE = { width: 3200, height: 2133 };

export type PickRow = {
  id: string; number: string; userId: string; email: string | null; name: string;
  x: number; y: number; lockedAt: string; voided: boolean; distance: number | null; rank: number | null;
  /** The prize this ticket was bought for. Rank is always across the whole period. */
  prizeId: string; prizeName: string;
};
export type PickQuery = { q?: string; player?: string; prize?: string; sort?: PickSort; dir?: "asc" | "desc"; page?: number; size?: number };

const UUID = /^[0-9a-f-]{36}$/i;

export function parseQuery(sp: URLSearchParams): Required<Omit<PickQuery, "player" | "prize">> & { player?: string; prize?: string } {
  const sort = (PICK_SORTS as readonly string[]).includes(sp.get("sort") ?? "") ? (sp.get("sort") as PickSort) : "created";
  const size = Number(sp.get("size"));
  return {
    q: (sp.get("q") ?? "").slice(0, 200),
    player: UUID.test(sp.get("player") ?? "") ? sp.get("player")! : undefined,
    prize: UUID.test(sp.get("prize") ?? "") ? sp.get("prize")! : undefined,
    sort,
    dir: sp.get("dir") === "asc" ? "asc" : "desc",
    page: Math.max(1, Math.floor(Number(sp.get("page")) || 1)),
    size: (PAGE_SIZES as readonly number[]).includes(size) ? size : 50,
  };
}

type RpcRow = { id: string; number: string; user_id: string; email: string | null; first_name: string | null; last_name: string | null; pick_x: number; pick_y: number; locked_at: string; voided: boolean; distance: number | null; rank: number | null; prize_id: string; prize_name: string | null; total: number };

const toRow = (r: RpcRow): PickRow => ({
  id: r.id, number: r.number, userId: r.user_id, email: r.email, name: [r.first_name, r.last_name].filter(Boolean).join(" "),
  x: r.pick_x, y: r.pick_y, lockedAt: r.locked_at, voided: r.voided,
  distance: r.distance === null ? null : Number(r.distance), rank: r.rank === null ? null : Number(r.rank),
  prizeId: r.prize_id, prizeName: r.prize_name ?? "",
});

async function rpcPage(db: SupabaseClient, competitionId: string, args: { q?: string; player?: string; prize?: string; sort: string; dir: string; limit: number; offset: number }) {
  const { data, error } = await db.rpc("admin_ticket_picks", {
    p_competition: competitionId, p_search: args.q || null, p_user: args.player ?? null,
    p_sort: args.sort, p_dir: args.dir, p_limit: args.limit, p_offset: args.offset, p_prize: args.prize ?? null,
  });
  if (error) throw new Error(error.message);
  return (data ?? []) as RpcRow[];
}

/** One page of the picks table (search, sort and paging all happen in Postgres). */
export async function picksPage(db: SupabaseClient, competitionId: string, q: ReturnType<typeof parseQuery>) {
  const rows = await rpcPage(db, competitionId, { ...q, limit: q.size, offset: (q.page - 1) * q.size });
  let total = rows[0] ? Number(rows[0].total) : 0;
  if (!rows.length && q.page > 1) {
    const probe = await rpcPage(db, competitionId, { ...q, limit: 1, offset: 0 });
    total = probe[0] ? Number(probe[0].total) : 0;
  }
  return { rows: rows.map(toRow), total, page: q.page, size: q.size, pages: Math.max(1, Math.ceil(total / q.size)) };
}

/** Every pick, in pages, for the CSV export (sorted by ticket time, stable). */
export async function* allPicks(db: SupabaseClient, competitionId: string, batch = 1000, prize?: string) {
  for (let offset = 0; ; offset += batch) {
    const rows = await rpcPage(db, competitionId, { sort: "created", dir: "asc", limit: batch, offset, prize });
    for (const r of rows) yield toRow(r);
    if (rows.length < batch) break;
  }
}

const esc = (v: unknown) => {
  const s = v === null || v === undefined ? "" : String(v);
  // Quote, and neutralise spreadsheet formulas (=, +, -, @) in free-text fields.
  return /[",\n\r]|^[=+\-@\t]/.test(s) ? `"${(/^[=+\-@\t]/.test(s) ? "'" : "") + s.replace(/"/g, '""')}"` : s;
};
export const CSV_HEADER = "ticket,ticket_id,player_id,player_email,player_name,prize_id,prize,pick_x,pick_y,locked_at,voided,distance_px,rank\n";
export const csvLine = (r: PickRow) =>
  [r.number, r.id, r.userId, r.email, r.name, r.prizeId, r.prizeName, r.x, r.y, r.lockedAt, r.voided, r.distance === null ? "" : r.distance.toFixed(4), r.rank ?? ""].map(esc).join(",") + "\n";

export type PickStats = {
  total: number; voided: number; picks: number; players: number;
  mean: { x: number; y: number } | null; median: { x: number; y: number } | null; sd: { x: number; y: number } | null;
  rms: number; meanDistFromMean: number | null; range: { minX: number; maxX: number; minY: number; maxY: number } | null;
  cell: number; grid: [number, number, number][];
};

export type PicksData = {
  competition: { id: string; number: string; title: string | null; slug: string; status: string };
  /** Prizes in the period, for the prize filter and per-prize counts. */
  prizes: { id: string; name: string; tickets: number }[];
  image: { src: string | null; width: number; height: number; fallback: boolean };
  stats: PickStats;
  points: { id: string; x: number; y: number }[];
  pointsTruncated: boolean;
  judged: { x: number; y: number; status: string } | null;
  marks: { slot: number; name: string | null; x: number; y: number }[];
};

/** Everything the heat map + summary need. Grid cells are ~1/160 of the image width. */
export async function picksData(db: SupabaseClient, id: string): Promise<PicksData | null> {
  const comp = await loadCompetition(db, id);
  if (!comp) return null;
  const [img, marks, result, prizes] = await Promise.all([loadGameImage(db, comp.id), loadMarks(db, comp.id), loadResult(db, comp.id), loadPeriodPrizes(db, comp.id)]);
  const width = img?.width_px ?? FALLBACK_IMAGE.width;
  const height = img?.height_px ?? FALLBACK_IMAGE.height;
  const cell = Math.max(4, Math.round(width / 160));
  const [stats, pts] = await Promise.all([
    db.rpc("admin_ticket_pick_stats", { p_competition: comp.id, p_cell: cell }),
    db.from("tickets").select("id, pick_x, pick_y").eq("competition_id", comp.id).eq("voided", false).order("locked_at").limit(POINT_LIMIT + 1),
  ]);
  if (stats.error) throw new Error(stats.error.message);
  if (pts.error) throw new Error(pts.error.message);
  const s = stats.data as PickStats;
  const r = result as null | Record<string, any>;
  const complete = marks.length === 5;
  return {
    competition: { id: comp.id, number: comp.number, title: comp.title, slug: comp.slug, status: comp.status },
    prizes: prizes.map((x) => ({ id: x.id, name: x.name, tickets: x.tickets })),
    image: { src: img ? publicImageUrl(img.public_image_path) : null, width, height, fallback: !img },
    stats: { ...s, rms: Number(s.rms) },
    points: (pts.data ?? []).slice(0, POINT_LIMIT).map((p) => ({ id: p.id, x: p.pick_x, y: p.pick_y })),
    pointsTruncated: (pts.data ?? []).length > POINT_LIMIT,
    judged: r && r.judged_x !== null ? { x: Number(r.judged_x), y: Number(r.judged_y), status: r.status } : null,
    // Like the judging page: marks are only revealed once all 5 are in.
    marks: complete ? marks.map((m) => ({ slot: m.judge_slot, name: m.judge_name, x: Number(m.x), y: Number(m.y) })) : [],
  };
}
