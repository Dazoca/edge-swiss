import { chromium, webkit, devices } from "playwright";
const base = process.argv[2] || "http://localhost:3077";
const force = async (p) => { await p.evaluate(() => { document.querySelectorAll("[data-sr],[data-count]").forEach((e) => e.setAttribute("data-in", "true")); document.querySelectorAll(".edge-reveal").forEach((e) => e.setAttribute("data-play", "true")); }); await p.waitForTimeout(1600); };
// Mobile
{
  const b = await webkit.launch(); const ctx = await b.newContext({ ...devices["iPhone 13"], viewport: { width: 390, height: 844 } });
  const p = await ctx.newPage(); await p.goto(base + "/", { waitUntil: "load", timeout: 60000 }); await force(p);
  await p.screenshot({ path: "/tmp/edge-fresh-home-mobile.png" });
  const q = await ctx.newPage(); await q.goto(base + "/prizes/vw-polo-gti", { waitUntil: "load", timeout: 60000 }); await force(q);
  await q.screenshot({ path: "/tmp/edge-fresh-prize-mobile.png" });
  const r = await ctx.newPage(); await r.goto(base + "/prizes", { waitUntil: "load" });
  await r.locator('button[aria-label^="Add ticket"]').first().click(); await r.waitForTimeout(1200);
  await r.screenshot({ path: "/tmp/edge-fresh-quickadd-mobile.png" });
  await r.evaluate(() => localStorage.clear());
  await b.close();
}
