import { requireAdmin } from "@/lib/admin-auth";
import { NextRequest, NextResponse } from "next/server";
import { supabaseService } from "@/lib/supabase-server";
import { MAX_IMAGE_BYTES, PRIZE_BUCKET, sniff } from "@/lib/admin/prizes";

/**
 * Step 2 of a photo upload: verify the uploaded object really is a PNG/JPEG (file signature, not just
 * the MIME type) and within the size limit. Anything else is deleted from storage and rejected.
 * Admin only: gated by middleware.ts and requireAdmin().
 */
export async function POST(req: NextRequest) {
  const admin = await requireAdmin(req);
  if (admin instanceof Response) return admin;
  try {
    const { path } = (await req.json()) as { path?: string };
    if (!path || !/^[a-z0-9-]{1,80}\/[0-9a-f-]{36}\.(png|jpg)$/.test(path)) return NextResponse.json({ error: "Invalid path" }, { status: 400 });
    const bucket = supabaseService().storage.from(PRIZE_BUCKET);
    const { data, error } = await bucket.download(path);
    if (error || !data) return NextResponse.json({ error: "Upload not found" }, { status: 400 });
    const head = new Uint8Array(await data.slice(0, 16).arrayBuffer());
    const real = sniff(head);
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
