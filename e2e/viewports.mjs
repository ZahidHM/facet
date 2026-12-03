// Sin scroll horizontal en ninguna página ni a ningún ancho (320 → 1920), y barras de desplazamiento con el estilo del tema.
import { chromium } from "playwright-core";
const BASE = process.argv[2] ?? "http://localhost:5181/";
const problems = [];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const browser = await chromium.launch({ executablePath: process.env.CHROME ?? "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true });
const WIDTHS = [320, 360, 390, 430, 600, 768, 820, 1024, 1180, 1280, 1440, 1920];
const ROUTES = ["#/", "#/componentes", "#/plantillas", "#/temas", "#/frameworks", "#/instalar"];
console.log("══ SCROLL HORIZONTAL POR ANCHO ══");
for (const w of WIDTHS) {
  const touch = w < 900;
  const ctx = await browser.newContext({ viewport: { width: w, height: 800 }, ...(touch ? { deviceScaleFactor: 2, isMobile: true, hasTouch: true } : {}) });
  const page = await ctx.newPage(); const bad = [];
  for (const hash of ROUTES) {
    await page.goto(BASE + hash); await page.reload(); await page.waitForLoadState("networkidle"); await sleep(450);
    const r = await page.evaluate((w) => {
      const over = document.documentElement.scrollWidth - w, who = [];
      if (over > 0) for (const el of document.querySelectorAll("body *")) { if (el.closest(".t-thumb")) continue; const b = el.getBoundingClientRect(); if (b.width && b.right > w + 1 && who.length < 3) { let clip = false; for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) if (getComputedStyle(p).overflowX !== "visible") { clip = true; break; } if (!clip) who.push(`${el.tagName.toLowerCase()}.${String(el.className).split(" ")[0]}→${Math.round(b.right)}`); } }
      return { over, who };
    }, w);
    if (r.over > 0) bad.push(`${hash} +${r.over}px ${r.who.join(" ")}`);
  }
  if (bad.length) problems.push(...bad.map((b) => `${w}px ${b}`));
  console.log(`  ${bad.length ? "✗" : "✓"} ${w}px${bad.length ? " → " + bad.join(" | ") : ""}`);
  await ctx.close();
}
console.log("\n══ BARRAS DE DESPLAZAMIENTO ══");
{
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } }); const page = await ctx.newPage();
  await page.goto(BASE + "#/instalar"); await page.reload(); await page.waitForLoadState("networkidle"); await sleep(500);
  const sb = await page.evaluate(() => { const pre = document.querySelector(".s-code pre"); const cs = getComputedStyle(pre); return { width: cs.scrollbarWidth, color: cs.scrollbarColor, html: getComputedStyle(document.documentElement).scrollbarWidth }; });
  const ok = sb.width === "thin" && sb.color !== "auto" && !/auto/.test(sb.color);
  if (!ok) problems.push("barras sin estilo " + JSON.stringify(sb));
  console.log(`  ${ok ? "✓" : "✗"} contenedores con barra fina y color del tema (${sb.width}, ${sb.color})`);
  await ctx.close();
}
await browser.close();
console.log(`\n${problems.length ? "PROBLEMAS: " + problems.length : "SIN PROBLEMAS"}`);
process.exit(problems.length ? 1 : 0);
