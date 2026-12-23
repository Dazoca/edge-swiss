import { chromium } from "playwright";
const shots = [
  ["/", "home"],
  ["/prizes", "prizes"],
  ["/prizes/vw-polo-gti", "prize"],
  ["/how-it-works", "how"],
  ["/winners", "winners"],
  ["/help", "help"],
  ["/judging", "judging"],
  ["/terms", "terms"],
];
const b = await chromium.launch();
for (const w of [1440, 390]) {
  const ctx = await b.newContext({ viewport: { width: w, height: w > 800 ? 1000 : 900 }, deviceScaleFactor: 1 });
  for (const [path, name] of shots) {
    const p = await ctx.newPage();
    await p.goto("http://localhost:3111" + path, { waitUntil: "networkidle" });
    await p.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 700) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 100)); }
      window.scrollTo(0, 0);
    });
    await p.waitForTimeout(900);
    await p.screenshot({ path: `/tmp/edge-v4-${name}-${w}.png`, fullPage: true });
    await p.close();
    console.log("shot", name, w);
  }
  await ctx.close();
}
await b.close();
