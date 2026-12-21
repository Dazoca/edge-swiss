import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { slug, images } = await req.json() as { slug?: string; images?: string[] };
    if (!slug || !Array.isArray(images)) return NextResponse.json({ error: "Missing slug or images" }, { status: 400 });
    // TODO: db.update(prizes).set({ images }).where(eq(prizes.slug, slug))
    console.log(`[admin] Prize ${slug} images updated:`, images);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
