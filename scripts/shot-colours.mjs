import { chromium, webkit, devices } from "playwright";
const tag=process.argv[2]; const base=process.argv[3]||"https://edge-swiss.vercel.app";
const pages=[["/","home"],["/prizes","prizes"],["/prizes/vw-polo-gti","prize"],["/prizes","quickadd"],["/cart","basket"],["/winners","winners"],["/how-it-works","how"]];
for (const [eng,name,opts] of [[chromium,"desktop",{viewport:{width:1440,height:1000}}],[webkit,"mobile",{...devices["iPhone 13"],viewport:{width:390,height:844}}]]) {
  const b=await eng.launch(); const ctx=await b.newContext(opts);
  for (const [path,n] of pages) { const p=await ctx.newPage();
    try { await p.goto(base+path,{waitUntil:"networkidle",timeout:45000}); await p.waitForTimeout(1500);
      if(n==="quickadd"){ await p.locator('button[aria-label^="Add ticket"]').first().click(); await p.waitForTimeout(1200); await p.screenshot({path:`/tmp/edge-col-${tag}-${n}-${name}.png`}); }
      else await p.screenshot({path:`/tmp/edge-col-${tag}-${n}-${name}.png`,fullPage:true});
      console.log("ok",n,name);} catch(e){console.log("FAIL",n,name,e.message.slice(0,120));}
    await p.close(); }
  await b.close(); }