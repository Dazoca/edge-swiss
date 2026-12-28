import { NextResponse, type NextRequest } from "next/server";

const URL_ = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;
const COOKIE = "es_admin_at";

/** 401 = no / invalid session, 404 = signed in but not on the admin allowlist, 200 = admin. */
async function status(token: string | undefined): Promise<200 | 401 | 404> {
  if (!token) return 401;
  const h = { apikey: KEY, Authorization: `Bearer ${token}` };
  const u = await fetch(`${URL_}/auth/v1/user`, { headers: h, cache: "no-store" }).catch(() => null);
  if (!u?.ok) return 401;
  const r = await fetch(`${URL_}/rest/v1/rpc/is_admin`, { method: "POST", headers: { ...h, "Content-Type": "application/json" }, body: "{}", cache: "no-store" }).catch(() => null);
  return r?.ok && (await r.json()) === true ? 200 : 404;
}

const PREVIEW = (process.env.VERCEL_ENV ?? "production") !== "production";

async function handle(req: NextRequest) {
  const path = req.nextUrl.pathname;
  // Only admin routes need the session check; every other path passes straight through.
  if (!path.startsWith("/admin") && !path.startsWith("/api/admin")) return NextResponse.next();
  if (path === "/admin/login") {
    const res = NextResponse.next();
    res.headers.set("X-Robots-Tag", "noindex, nofollow");
    return res;
  }
  const isApi = path.startsWith("/api/admin");
  const token = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "") || req.cookies.get(COOKIE)?.value;
  const s = await status(token);
  if (s === 200) {
    const res = NextResponse.next();
    res.headers.set("X-Robots-Tag", "noindex, nofollow");
    res.headers.set("Cache-Control", "no-store");
    return res;
  }
  if (isApi) return NextResponse.json({ error: s === 401 ? "Sign in first." : "Not found" }, { status: s, headers: { "Cache-Control": "no-store" } });
  if (s === 401) {
    const to = new URL("/admin/login", req.url);
    to.searchParams.set("next", path + req.nextUrl.search);
    return NextResponse.redirect(to);
  }
  // Signed in but not an admin: plain 404, as if /admin did not exist.
  return NextResponse.rewrite(new URL("/__not-found", req.url), { status: 404 });
}

export async function middleware(req: NextRequest) {
  const res = await handle(req);
  // Preview and branch deployments must never be indexed, whatever the page metadata says.
  if (PREVIEW) res.headers.set("X-Robots-Tag", "noindex, nofollow");
  return res;
}

export const config = { matcher: ["/admin", "/admin/:path*", "/api/admin/:path*", "/((?!_next/static|_next/image|favicon.ico).*)"] };
