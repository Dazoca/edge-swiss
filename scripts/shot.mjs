import { chromium } from "playwright";
const shots = [
  ["/", "home"],
  ["/prizes", "prizes"],
  ["/prizes/vw-polo-gti", "prize"],
  ["/play/polo-gti-n042", "play"],
];
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 });
for (const [path, name] of shots) {
  const p = await ctx.newPage();
  await p.goto("https://edge-swiss.vercel.app" + path, { waitUntil: "networkidle" });
  await p.waitForTimeout(1200);
  await p.screenshot({ path: `/tmp/edge-${name}.png`, fullPage: true });
  await p.close();
  console.log("shot", name);
}
await b.close();
