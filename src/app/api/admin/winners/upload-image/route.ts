import { requireAdmin } from "@/lib/admin-auth";
import { NextRequest, NextResponse } from "next/server";
import { supabaseService } from "@/lib/supabase-server";
import { MAX_IMAGE_BYTES, sniff } from "@/lib/admin/prizes";
import { WINNER_BUCKET } from "@/lib/admin/winners";
/**
 * Winner photo upload step 2: verify the real file signature (PNG/JPEG) and size; otherwise delete and reject.
 * Admin only: gated by middleware.ts and requireAdmin().
 */
export async function POST(req: NextRequest) {
  const admin = await requireAdmin(req);
  if (admin instanceof Response) return admin;
  try {
    const { path } = (await req.json()) as { path?: string };
    if (!path || !/^[0-9a-f-]{36}\/[0-9a-f-]{36}\.(png|jpg)$/.test(path)) return NextResponse.json({ error: "Invalid path" }, { status: 400 });
    const bucket = supabaseService().storage.from(WINNER_BUCKET);
    const { data, error } = await bucket.download(path);
    if (error || !data) return NextResponse.json({ error: "Upload not found" }, { status: 400 });
    const real = sniff(new Uint8Array(await data.slice(0, 16).arrayBuffer()));
    const declared = path.endsWith(".png") ? "image/png" : "image/jpeg";
    if (!real || real !== declared || data.size > MAX_IMAGE_BYTES) {
      await bucket.remove([path]);
      return NextResponse.json({ error: data.size > MAX_IMAGE_BYTES ? "Images must be 10 MB or smaller" : "File is not a valid PNG or JPEG" }, { status: 400 });
    }
    return NextResponse.json({ url: bucket.getPublicUrl(path).data.publicUrl });
  } catch (err) {
    return NextResponse.json({ error: String(err instanceof Error ? err.message : err) }, { status: 500 });
  }
}
