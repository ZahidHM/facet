// Capturas de una o más plantillas en la demo (escritorio y móvil). Uso: node e2e/theme-shots.mjs tonal ledger emerald
import { chromium } from "playwright-core";
import { mkdirSync } from "node:fs";
const BASE = process.env.BASE ?? "http://localhost:5181/";
const OUT = new URL("../shots/", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
mkdirSync(OUT, { recursive: true });
const themes = process.argv.slice(2);
const browser = await chromium.launch({ executablePath: process.env.CHROME ?? "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true });
for (const theme of themes) {
  for (const [kind, opts, routes] of [
    ["d", { viewport: { width: 1440, height: 900 } }, ["resumen/web", "clientes/web", "ajustes/web"]],
    ["m", { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }, ["resumen/movil", "clientes/movil"]],
  ]) {
    const ctx = await browser.newContext(opts);
    await ctx.addInitScript((t) => { try { localStorage.setItem("facet-theme-v2", t); } catch {} }, theme);
    const page = await ctx.newPage();
    for (const r of routes) {
      await page.goto(`${BASE}#/demo/atlas/${r}`); await page.reload(); await page.waitForLoadState("networkidle"); await page.waitForTimeout(700);
      await page.screenshot({ path: `${OUT}th-${theme}-${kind}-${r.replace("/", "-")}.png` });
    }
    await ctx.close();
  }
  console.log("listo", theme);
}
await browser.close();
