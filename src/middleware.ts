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

/**
 * Two skins, one site: the Edge Swiss look and the Jol white-label look.
 * The skin is chosen by hostname — the Jol host gets Jol, every other host gets Edge Swiss —
 * and forwarded on the REQUEST so the root layout can read it with headers().
 */
const JOL_HOSTS = (process.env.NEXT_PUBLIC_JOL_HOSTS ?? "edge-jol.vercel.app")
  .split(",")
  .map((h) => h.trim().toLowerCase())
  .filter(Boolean);

function skinFor(req: NextRequest): "jol" | "edge" {
  const host = (req.headers.get("host") ?? "").toLowerCase().split(":")[0];
  return JOL_HOSTS.includes(host) ? "jol" : "edge";
}

/** Admin-only session gate. Returns null for any non-admin path (pass straight through). */
async function adminGate(req: NextRequest): Promise<NextResponse | null> {
  const path = req.nextUrl.pathname;
  if (!path.startsWith("/admin") && !path.startsWith("/api/admin")) return null;
  if (path === "/admin/login") return NextResponse.next();

  const isApi = path.startsWith("/api/admin");
  const token = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "") || req.cookies.get(COOKIE)?.value;
  const s = await status(token);

  if (s === 200) return NextResponse.next();
  if (isApi) return NextResponse.json({ error: s === 401 ? "Sign in first." : "Not found" }, { status: s, headers: { "Cache-Control": "no-store" } });
  if (s === 401) {
    const to = new URL("/admin/login", req.url);
    to.searchParams.set("next", path + req.nextUrl.search);
    return NextResponse.redirect(to);
  }
  // Signed in but not an admin: plain 404, as if /admin did not exist.
  return NextResponse.rewrite(new URL("/__not-found", req.url), { status: 404 });
}

/**
 * The Jol host is a white-label shopfront: it must not expose any trace of the old Edge Swiss
 * design system — the design pages, the design-system download, the token/style docs.
 * Blocked paths on the Jol host return a plain 404, as if they never existed.
 */
const JOL_BLOCKED = [
  /^\/design(\/|$)/,                 // the design system pages + the dark-home / hero-reveal previews
  /^\/edge-swiss-design-system\.zip$/, // the downloadable design system bundle
  /^\/docs(\/|$)/,                  // any docs served statically (design.md, journey pack, …)
  /^\/jol\/tokens\.css$/,            // the raw Jol token file (the skin loads it itself)
];

function isBlockedOnJol(path: string): boolean {
  return JOL_BLOCKED.some((re) => re.test(path));
}

export async function middleware(req: NextRequest) {
  const skin = skinFor(req);
  // The skin is a request header so server components (the root layout) can read it.
  const h = new Headers(req.headers);
  h.set("x-edge-skin", skin);

  // The Jol host never shows the original design system or its docs.
  if (skin === "jol" && isBlockedOnJol(req.nextUrl.pathname)) {
    const nf = new NextResponse("Not found", { status: 404, headers: { "content-type": "text/plain; charset=utf-8" } });
    nf.headers.set("x-edge-skin", skin);
    nf.headers.set("X-Robots-Tag", "noindex, nofollow");
    return nf;
  }

  const pass = NextResponse.next({ request: { headers: h } });

  // Admin gate runs on admin paths; when it returns null the plain pass-through is used.
  const gate = req.nextUrl.pathname.startsWith("/admin") || req.nextUrl.pathname.startsWith("/api/admin")
    ? await adminGate(req)
    : null;

  const res = gate ?? pass;
  res.headers.set("x-edge-skin", skin);
  // The Jol host is a working preview: keep it out of search whatever the page metadata says.
  if (skin === "jol" || PREVIEW) res.headers.set("X-Robots-Tag", "noindex, nofollow");
  return res;
}

export const config = { matcher: ["/admin", "/admin/:path*", "/api/admin/:path*", "/((?!_next/static|_next/image|favicon.ico).*)"] };
