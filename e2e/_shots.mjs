import { chromium } from "playwright-core";
const b = await chromium.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true });
const jobs = JSON.parse(process.argv[2]);
for (const [dev, opts] of [["d", { viewport: { width: 1440, height: 900 } }], ["m", { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }]]) {
  const ctx = await b.newContext(opts); await ctx.addInitScript((t) => { try { localStorage.setItem("facet-theme-v2", t); } catch {} }, process.argv[3] || "paper");
  const p = await ctx.newPage(); const errs = []; p.on("pageerror", (e) => errs.push(e.message));
  for (const [tpl, scr] of jobs) {
    await p.goto("http://localhost:5181/#/demo/" + tpl + "/" + scr + "/" + (dev === "d" ? "web" : "movil")); await p.reload(); await p.waitForLoadState("networkidle"); await p.waitForTimeout(700);
    await p.screenshot({ path: "shots/t-" + tpl + "-" + scr + "-" + dev + ".png" });
  }
  if (errs.length) console.log(dev, "ERRORES:", errs.slice(0, 3));
  await ctx.close();
}
await b.close(); console.log("ok");
