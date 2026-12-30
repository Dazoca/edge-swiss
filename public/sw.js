/* Edge Swiss service worker: web push + an offline app shell + cached prize imagery. */
const VERSION = "edge-swiss-v3";
const SHELL_URLS = ["/", "/manifest.webmanifest", "/icon-192.png", "/icon-512.png"];

/* Prize photos are cached at runtime (they are heavy, so we never precache them). */
const IMAGE_CACHE = "edge-swiss-images-v2";
/* Only real image files. /prizes/<slug> is a PAGE: saving one leaves returning visitors with an old
   copy whose scripts are gone after the next deploy (that happened on 2026-12-30). */
const isPrizeImage = (path) => /^\/(prizes|cut)\/[^/]+\.(jpe?g|png|webp|avif)$/i.test(path);
const IMAGE_MAX = 60;

/* iOS standalone splash screens (see app/splash/route.ts). */
const SPLASH_CHROME = "#071a1f";

self.addEventListener("install", (e) => {
  e.waitUntil((async () => {
    try {
      const cache = await caches.open(VERSION);
      await cache.addAll(SHELL_URLS);
    } catch (_) { /* the shell is best-effort; a failed precache must not block the worker */ }
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (e) => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    const hadOldPages = keys.includes("edge-swiss-images");
    await Promise.all(
      keys
        .filter((k) => k !== VERSION && k !== IMAGE_CACHE)
        .map((k) => caches.delete(k)),
    );
    await self.clients.claim();
    // Anyone looking at an old saved prize page right now gets the current one.
    if (hadOldPages) {
      const open = await self.clients.matchAll({ type: "window" });
      // Not awaited: the reload waits for this worker to finish starting, so waiting for it here would hang both.
      open.filter((c) => /^\/prizes\/[^/.]+\/?$/.test(new URL(c.url).pathname)).forEach((c) => { c.navigate(c.url).catch(() => {}); });
    }
  })());
});

/** Trim the image cache to the most recent IMAGE_MAX entries. */
async function trimImageCache() {
  const cache = await caches.open(IMAGE_CACHE);
  const keys = await cache.keys();
  if (keys.length <= IMAGE_MAX) return;
  for (const req of keys.slice(0, keys.length - IMAGE_MAX)) await cache.delete(req);
}

/** Cache-first for prize imagery: once a photo is seen it works offline. */
async function cachedImage(req) {
  const cache = await caches.open(IMAGE_CACHE);
  const hit = await cache.match(req);
  if (hit) return hit;
  try {
    const res = await fetch(req);
    if (res && res.ok) {
      cache.put(req, res.clone()).then(trimImageCache).catch(() => {});
    }
    return res;
  } catch (_) {
    return new Response("", { status: 504, statusText: "Offline" });
  }
}

/* Navigations: network first, fall back to the cached shell when offline.
   Prize imagery: cache first. Everything else: network first with a cache fallback. */
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/") || url.pathname.startsWith("/_next/data/")) return;

  // Prize photos + the Next image optimiser output for them.
  if (
    isPrizeImage(url.pathname) ||
    (url.pathname === "/_next/image" && isPrizeImage(url.searchParams.get("url") ?? ""))
  ) {
    e.respondWith(cachedImage(req));
    return;
  }

  e.respondWith((async () => {
    try {
      const res = await fetch(req);
      if (res && res.ok && req.mode === "navigate" && url.pathname === "/") {
        const cache = await caches.open(VERSION);
        cache.put("/", res.clone()).catch(() => {});
      }
      return res;
    } catch (_) {
      const cache = await caches.open(VERSION);
      if (req.mode === "navigate") {
        const shell = await cache.match("/");
        if (shell) return shell;
      }
      const hit = await cache.match(req);
      if (hit) return hit;
      return new Response("", { status: 504, statusText: "Offline" });
    }
  })());
});

/* ── Web push ── */
self.addEventListener("push", (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (_) { d = { body: e.data ? e.data.text() : "" }; }
  const title = d.title || "Edge Swiss";
  e.waitUntil(self.registration.showNotification(title, {
    body: d.body || "",
    icon: d.icon || "/icon-192.png",
    badge: "/icon-192.png",
    tag: d.tag || undefined,
    data: { url: d.url || "/" },
  }));
});

self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || "/", self.location.origin).href;
  e.waitUntil((async () => {
    const wins = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const w of wins) {
      if (w.url === url && "focus" in w) return w.focus();
    }
    for (const w of wins) {
      if (new URL(w.url).origin === self.location.origin && "navigate" in w) {
        await w.navigate(url);
        return w.focus();
      }
    }
    return self.clients.openWindow(url);
  })());
});
