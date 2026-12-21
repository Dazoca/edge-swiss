import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { slug, opensAt, closesAt, status } = await req.json() as {
      slug?: string; opensAt?: string; closesAt?: string; status?: string;
    };
    if (!slug || !opensAt || !closesAt || !status) return NextResponse.json({ error: "Missing required fields" }, { status: 400 });

    const open = new Date(opensAt);
    const close = new Date(closesAt);
    if (isNaN(open.getTime()) || isNaN(close.getTime())) return NextResponse.json({ error: "Invalid dates" }, { status: 400 });
    if (close <= open) return NextResponse.json({ error: "closesAt must be after opensAt" }, { status: 400 });

    // TODO: db.update(competitions).set({ opensAt: open, closesAt: close, status }).where(eq(competitions.slug, slug))
    console.log(`[admin] Competition ${slug} updated: status=${status} opens=${opensAt} closes=${closesAt}`);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
