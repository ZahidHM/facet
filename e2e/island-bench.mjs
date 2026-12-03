// Banco de pruebas: ¿qué frena la apertura de la isla en un teléfono lento? Quita un factor a la vez (CPU 4×, 5 repeticiones, mediana).
import { chromium } from "playwright-core";
const BASE = process.argv[2] ?? "http://localhost:5181/";
const browser = await chromium.launch({ executablePath: process.env.CHROME ?? "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true });
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const page = await ctx.newPage();
const cdp = await ctx.newCDPSession(page);
const variants = {
  base: "",
  "sin sombra": ".fx-island{box-shadow:none!important}",
  "sin miniaturas": ".t-thumb{display:none!important}",
  "sin blur de la barra": ".s-nav,.fx-top,.fx-card,.fx-side{backdrop-filter:none!important}",
  "todo junto": ".fx-island{box-shadow:none!important}.t-thumb{display:none!important}.s-nav,.fx-top,.fx-card,.fx-side{backdrop-filter:none!important}",
};
async function once(css) {
  await page.goto(BASE + "#/"); await page.reload(); await page.waitForLoadState("networkidle"); await page.waitForTimeout(800);
  if (css) await page.addStyleTag({ content: css });
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  const ms = await page.evaluate(() => new Promise((res) => {
    const i = document.querySelector(".fx-island"), t0 = performance.now(); i.querySelector(".fx-island__c").click();
    const tick = () => (i.getAnimations().some((a) => a.playState === "running") || performance.now() - t0 < 30) ? requestAnimationFrame(tick) : res(performance.now() - t0);
    requestAnimationFrame(tick);
  }));
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
  return ms;
}
for (const [name, css] of Object.entries(variants)) {
  const xs = []; for (let k = 0; k < 5; k++) xs.push(await once(css));
  xs.sort((a, b) => a - b); console.log(`${name.padEnd(22)} mediana ${Math.round(xs[2])} ms  (min ${Math.round(xs[0])}, max ${Math.round(xs[4])})`);
}
await browser.close();
