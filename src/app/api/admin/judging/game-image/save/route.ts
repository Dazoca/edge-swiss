import { requireAdmin } from "@/lib/admin-auth";
import { NextRequest, NextResponse } from "next/server";
import { supabaseService } from "@/lib/supabase-server";
import { sniff } from "@/lib/admin/prizes";
import { GAME_BUCKET, GAME_IMAGE_MAX_BYTES, audit, imageSize, loadCompetition, loadGameImage, loadMarks, loadResult, sha256Hex } from "@/lib/admin/judging";

/**
 * Step 2: verify the uploaded file (signature, size), read its pixel size and SHA-256, and store it as the
 * competition's game image (one per competition). The previous file is removed.
 * Locked once a result is confirmed, and once any judge mark exists (marks are coordinates on this image).
 * Admin only: gated by middleware.ts and requireAdmin().
 */
export async function POST(req: NextRequest) {
  const admin = await requireAdmin(req);
  if (admin instanceof Response) return admin;
  try {
    const { competitionId, path } = (await req.json()) as { competitionId?: string; path?: string };
    const db = supabaseService();
    const comp = await loadCompetition(db, competitionId ?? "");
    if (!comp) return NextResponse.json({ error: "Competition not found" }, { status: 404 });
    if (!path || !new RegExp(`^${comp.id}/[0-9a-f-]{36}\\.(png|jpg)$`).test(path)) return NextResponse.json({ error: "Invalid path" }, { status: 400 });
    const bucket = db.storage.from(GAME_BUCKET);
    const reject = async (msg: string, status = 400) => { await bucket.remove([path]); return NextResponse.json({ error: msg }, { status }); };

    const result = await loadResult(db, comp.id);
    if (result?.status === "confirmed") return reject("The result is confirmed; the game image is locked", 409);
    if ((await loadMarks(db, comp.id)).length > 0) return reject("Judges have already marked this image; reset all marks before replacing it", 409);
    const before = await loadGameImage(db, comp.id);

    const { data, error } = await bucket.download(path);
    if (error || !data) return NextResponse.json({ error: "Upload not found" }, { status: 400 });
    const buf = await data.arrayBuffer();
    const bytes = new Uint8Array(buf);
    const real = sniff(bytes.subarray(0, 16));
    if (!real || real !== (path.endsWith(".png") ? "image/png" : "image/jpeg")) return reject("File is not a valid PNG or JPEG");
    if (buf.byteLength > GAME_IMAGE_MAX_BYTES) return reject("Images must be 25 MB or smaller");
    const dims = imageSize(bytes);
    if (!dims || dims.width < 100 || dims.height < 100) return reject("Could not read the image size");
    if (before && (dims.width !== before.width_px || dims.height !== before.height_px)) {
      // Picks are master-pixel coordinates; a different master size would silently move every pick.
      const { count } = await db.from("order_lines").select("id", { count: "exact", head: true }).eq("competition_id", comp.id);
      if ((count ?? 0) > 0) return reject(`Picks already exist in ${before.width_px}×${before.height_px} pixel space; a replacement must be the same size (got ${dims.width}×${dims.height})`, 409);
    }
    const sha = await sha256Hex(buf);

    const patch = { public_image_path: path, width_px: dims.width, height_px: dims.height, sha256_public: sha };
    const q = before
      ? db.from("game_images").update(patch).eq("id", before.id)
      : db.from("game_images").insert({ competition_id: comp.id, ...patch });
    const { error: upErr } = await q;
    if (upErr) return reject(upErr.message, 500);
    const old = before?.public_image_path;
    if (old && old !== path && !old.startsWith("/") && !old.startsWith("http")) await bucket.remove([old]);
    const after = await loadGameImage(db, comp.id);
    await audit(db, req, "game_image.upload_public", "game_image", after?.id ?? null, before, after);
    return NextResponse.json({ ok: true, gameImage: after });
  } catch (err) {
    return NextResponse.json({ error: String(err instanceof Error ? err.message : err) }, { status: 500 });
  }
}
