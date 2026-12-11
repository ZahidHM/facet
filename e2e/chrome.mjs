// Pruebas del header, buscador, footer, isla (anchos pequeños), tablet y versión web en teléfono.
import { chromium } from "playwright-core";
import { mkdirSync } from "node:fs";

const BASE = process.argv[2] ?? "http://localhost:5181/";
const OUT = new URL("../shots/", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
mkdirSync(OUT, { recursive: true });
const problems = [];
const check = (cond, msg) => { if (!cond) problems.push(msg); console.log(`  ${cond ? "✓" : "✗"} ${msg}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const browser = await chromium.launch({ executablePath: process.env.CHROME ?? "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true });
const open = async (opts) => { const ctx = await browser.newContext(opts); const page = await ctx.newPage(); page.errs = []; page.on("pageerror", (e) => page.errs.push(e.message)); page.on("console", (m) => m.type() === "error" && page.errs.push(m.text())); return page; };
const go = async (page, hash) => { await page.goto(BASE + hash); await page.reload(); await page.waitForLoadState("networkidle"); await sleep(600); };
const KNOWN = ["", "componentes", "plantillas", "temas", "frameworks", "instalar", "demo"];

console.log("══ HEADER · ESCRITORIO ══");
let page = await open({ viewport: { width: 1440, height: 900 } });
await go(page, "#/");
await page.getByRole("button", { name: "Explorar" }).click(); await sleep(300);
check(await page.locator("#s-mega").isVisible(), "«Explorar» abre el menú");
const megaLinks = await page.locator("#s-mega a").count();
check(megaLinks >= 15, `el menú tiene contenido real (${megaLinks} enlaces: componentes, pantallas, temas)`);
await page.screenshot({ path: OUT + "d-mega.png" });
await page.keyboard.press("Escape"); await sleep(200);
check(!(await page.locator("#s-mega").count()), "Esc cierra el menú");
await page.mouse.move(700, 600); await sleep(200);
await page.getByRole("button", { name: "Explorar" }).hover(); await sleep(400);
check(await page.locator("#s-mega").count() === 1, "hover abre el menú (puntero fino)");
await page.mouse.move(700, 600); await sleep(500);
check(await page.locator("#s-mega").count() === 0, "al salir con el puntero se cierra");
await page.getByRole("button", { name: "Explorar" }).click(); await page.locator("#s-mega").getByRole("link", { name: /Navegación/ }).click(); await sleep(500);
check(page.url().includes("/componentes/"), `un grupo del menú lleva a su demo (${new URL(page.url()).pathname})`);
await page.evaluate(() => scrollTo(0, 400)); await sleep(300);
check(await page.locator(".s-nav[data-stuck=true]").count() === 1 && (await page.locator(".s-nav").boundingBox()).y === 0, "header sticky con borde al hacer scroll");
// buscador
await page.keyboard.press("Control+k"); await sleep(300);
check(await page.locator("dialog.s-pal[open]").count() === 1, "Ctrl+K abre el buscador");
await page.keyboard.type("isla"); await sleep(200);
const first = await page.locator(".s-pal__item").first().innerText();
check(/isla/i.test(first), `buscar «isla» → primer resultado: ${first.split("\n")[0]}`);
await page.screenshot({ path: OUT + "d-search.png" });
await page.keyboard.press("Enter"); await sleep(500);
check(page.url().includes("/componentes/island") && await page.locator("dialog.s-pal[open]").count() === 0, "Enter abre el resultado y cierra el buscador");
await page.keyboard.press("/"); await sleep(300);
await page.keyboard.type("usar obsidian"); await sleep(200); await page.keyboard.press("Enter"); await sleep(400);
check(await page.evaluate(() => document.documentElement.dataset.fxTheme) === "obsidian", "el buscador también aplica temas");
await page.keyboard.press("/"); await sleep(200); await page.keyboard.type("zzzzqq"); await sleep(200);
check(await page.getByText("Nada coincide").count() === 1, "estado vacío del buscador"); await page.keyboard.press("Escape");
// footer
console.log("══ FOOTER ══");
await go(page, "#/");
await page.evaluate(() => scrollTo(0, document.body.scrollHeight)); await sleep(400);
await page.screenshot({ path: OUT + "d-footer.png" });
const hrefs = await page.$$eval(".s-foot a[href]", (as) => as.map((a) => a.getAttribute("href")));
const badLinks = hrefs.filter((h) => !h.startsWith("#/") || !KNOWN.includes(h.slice(2).split("/")[0]));
check(hrefs.length >= 10 && badLinks.length === 0, `${hrefs.length} enlaces del footer, todos a rutas existentes${badLinks.length ? " ✗ " + badLinks.join(",") : ""}`);
check(await page.locator(".s-foot__soon").count() === 3 && await page.locator(".s-foot__soon a").count() === 0, "lo que aún no existe va marcado «Pronto» y no es enlace");
await page.locator(".s-foot .s-sw button").nth(1).click(); await sleep(300);
check(await page.evaluate(() => document.documentElement.dataset.fxTheme) === "obsidian", "el footer permite probar una plantilla");
await page.getByRole("button", { name: "Volver arriba" }).click(); await sleep(1800); // scroll suave
check(await page.evaluate(() => scrollY) < 5, "«Volver arriba» funciona");
check(page.errs.length === 0, `sin errores de consola (${page.errs.slice(0, 2).join(" | ")})`);
await page.context().close();

console.log("══ TABLET 820 ══");
page = await open({ viewport: { width: 820, height: 1100 }, hasTouch: true });
await go(page, "#/");
const tab = await page.evaluate(() => ({ menu: !!document.querySelector(".s-nav__menu")?.offsetParent, links: !!document.querySelector(".s-nav__links")?.offsetParent, over: document.documentElement.scrollWidth - 820 }));
check(tab.menu && !tab.links && tab.over <= 1, "tablet: menú compacto, sin desborde");
await page.getByRole("button", { name: "Abrir menú" }).tap(); await sleep(300);
check(await page.locator(".s-sheet").isVisible(), "tablet: la hoja de navegación abre");
await page.screenshot({ path: OUT + "t-sheet.png" });
await page.context().close();

console.log("══ MÓVIL 390 ══");
page = await open({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await go(page, "#/");
await page.getByRole("button", { name: "Abrir menú" }).tap(); await sleep(300);
await page.screenshot({ path: OUT + "m-sheet.png" });
check(await page.locator(".s-sheet .s-sw button").count() === 9, "móvil: la hoja incluye los 9 temas");
await page.locator(".s-sheet .s-find").tap(); await sleep(400);
check(await page.locator("dialog.s-pal[open]").count() === 1, "móvil: buscar desde la hoja");
await page.keyboard.press("Escape"); await sleep(200);
await go(page, "#/plantillas");
check(await page.locator(".s-tpl").count() === 5, "Plantillas: una tarjeta por tipo (5)");
check(await page.locator(".s-tpl").nth(4).locator(".s-var button").count() === 3, "…con tres variantes dentro de cada tarjeta");
await page.locator(".s-tpl").nth(4).locator(".s-var button", { hasText: "Dossier" }).click(); await sleep(300);
check(await page.locator(".s-tpl").nth(4).locator(".s-tpl__screens li").first().innerText().then((t) => /Guía/.test(t)), "…elegir Dossier cambia sus pantallas");
await page.locator(".s-tpl").nth(4).getByRole("link", { name: "Abrir versión web" }).first().click(); await sleep(500);
check(page.url().includes("/demo/dossier/guia/web"), "…y abre esa variante en la demo (" + new URL(page.url()).pathname + ")");
await go(page, "#/plantillas");
check(await page.locator(".s-tpl").first().locator(".s-tpl__screens li").count() === 7, "…Atlas con sus 7 pantallas dentro");
await page.screenshot({ path: OUT + "m-plantillas.png", fullPage: true });
// versión web en el teléfono
await go(page, "#/demo/atlas/resumen/web");
const web = await page.evaluate(() => ({ scaled: !!document.querySelector(".demo-scaled"), side: !!document.querySelector(".fx-side")?.offsetParent, tabbar: !!document.querySelector(".fx-tabbar")?.offsetParent, stats: getComputedStyle(document.querySelector(".fx-grid-4")).gridTemplateColumns.split(" ").length }));
check(web.scaled && web.side && !web.tabbar, `móvil → «Web»: se ve la versión de escritorio a escala (barra lateral ${web.side ? "sí" : "no"}, ${web.stats} columnas de indicadores)`);
await page.screenshot({ path: OUT + "m-web.png" });
await go(page, "#/demo/atlas/resumen/movil");
const mov = await page.evaluate(() => ({ scaled: !!document.querySelector(".demo-scaled"), tabbar: !!document.querySelector(".fx-tabbar")?.offsetParent }));
check(!mov.scaled && mov.tabbar, "móvil → «Móvil»: barra de pestañas, sin escalar");
await page.context().close();

console.log("══ 320px: ninguna página desborda ══");
for (const hash of ["#/", "#/componentes", "#/plantillas", "#/temas", "#/frameworks", "#/instalar", "#/demo/atlas/resumen/movil", "#/demo/atlas/componentes/movil", "#/demo/atlas/acceso/movil"]) {
  page = await open({ viewport: { width: 320, height: 700 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await go(page, hash);
  const o = await page.evaluate(() => document.documentElement.scrollWidth - 320);
  const inner = await page.evaluate(() => [...document.querySelectorAll(".t-frame:not(.t-thumb *)")].map((f) => f.scrollWidth - f.clientWidth).filter((d) => d > 1)[0] ?? 0);
  check(o <= 1 && inner === 0, `320px ${hash}: ${o <= 1 && inner === 0 ? "sin desborde" : `desborde ${o}px / interior ${inner}px`}`);
  await page.context().close();
}

console.log("══ ISLA: nada se corta a 320/360/390/430 (demo y sitio) ══");
for (const w of [320, 360, 390, 430]) for (const hash of ["#/", "#/demo/atlas/clientes/movil"]) {
  page = await open({ viewport: { width: w, height: 760 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await go(page, hash); await page.locator(".fx-island__main").tap(); await sleep(700);
  const r = await page.evaluate(() => {
    const i = document.querySelector(".fx-island").getBoundingClientRect(), bad = [];
    for (const el of document.querySelectorAll(".s-dock__e *")) {
      if (el.closest(".s-dock__row--scroll") && el.closest(".s-dock__row--scroll") !== el) continue;
      const b = el.getBoundingClientRect(); if (!b.width) continue;
      if (b.right > i.right + 1 || b.left < i.left - 1 || b.bottom > i.bottom + 1) bad.push(`${el.tagName}.${el.className || el.textContent.slice(0, 10)} ${Math.round(b.right - i.right)}/${Math.round(b.bottom - i.bottom)}`);
      if (el.scrollWidth > el.clientWidth + 1 && ["BUTTON", "SPAN", "B"].includes(el.tagName) && el.textContent.trim()) bad.push(`texto cortado «${el.textContent.trim()}»`);
    }
    return { bad, w: Math.round(i.width), h: Math.round(i.height), vw: innerWidth };
  });
  check(r.bad.length === 0 && r.w <= w, `isla ${w}px · ${hash.includes("demo") ? "demo" : "sitio"}: ${r.w}×${r.h}${r.bad.length ? " ✗ " + r.bad.slice(0, 3).join(" | ") : ""}`);
  if (w === 320 && hash.includes("demo")) await page.screenshot({ path: OUT + "m-isla-320.png" });
  await page.context().close();
}
console.log("══ LAS 9 PLANTILLAS: sin desborde en móvil (390) ══");
const IDS = ["aurora", "obsidian", "paper", "tonal", "liquid", "mesh", "ledger", "emerald", "nord"];
for (const id of IDS) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await ctx.addInitScript((t) => { try { localStorage.setItem("facet-theme-v2", t); } catch {} }, id);
  const pg = await ctx.newPage(); const errs = []; pg.on("pageerror", (e) => errs.push(e.message));
  let worst = 0;
  for (const hash of ["#/", "#/temas", "#/componentes", "#/demo/atlas/resumen/movil", "#/demo/atlas/clientes/movil"]) {
    await go(pg, hash);
    const o = await pg.evaluate(() => Math.max(document.documentElement.scrollWidth - 390, ...[...document.querySelectorAll(".t-frame:not(.t-thumb *)")].map((f) => f.scrollWidth - f.clientWidth)));
    worst = Math.max(worst, o);
  }
  const applied = await pg.evaluate(() => document.documentElement.dataset.fxTheme);
  check(worst <= 1 && errs.length === 0 && applied === id, `plantilla ${id}: ${applied === id ? "aplicada" : "NO aplicada (" + applied + ")"}, desborde máx ${Math.max(worst, 0)}px, errores ${errs.length}`);
  await ctx.close();
}
{ // un tema eliminado que quedó guardado en el navegador no debe romper nada
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  await ctx.addInitScript(() => { try { localStorage.setItem("facet-theme-v2", "terminal"); } catch {} });
  const pg = await ctx.newPage(); await go(pg, "#/");
  check(await pg.evaluate(() => document.documentElement.dataset.fxTheme) === "paper", "un tema eliminado guardado («terminal») cae al tema por defecto");
  await ctx.close();
}
await browser.close();
console.log(`\n${problems.length ? "PROBLEMAS: " + problems.length : "SIN PROBLEMAS"}`);
process.exit(problems.length ? 1 : 0);
