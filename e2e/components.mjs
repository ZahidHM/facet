// Componentes en las 9 plantillas (web y móvil táctil), identidad de marca, menú móvil y navegación de la portada.
import { chromium } from "playwright-core";
import { mkdirSync } from "node:fs";

const BASE = process.argv[2] ?? "http://localhost:5181/";
const OUT = new URL("../shots/", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
mkdirSync(OUT, { recursive: true });
const problems = [];
const check = (cond, msg) => { if (!cond) problems.push(msg); console.log(`  ${cond ? "✓" : "✗"} ${msg}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const browser = await chromium.launch({ executablePath: process.env.CHROME ?? "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true });
const DEV = { desktop: { viewport: { width: 1440, height: 900 } }, mobile: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true } };
const go = async (page, hash) => { await page.goto(BASE + hash); await page.reload(); await page.waitForLoadState("networkidle"); await sleep(600); };

for (const kind of ["desktop", "mobile"]) {
  console.log(`\n══ COMPONENTES EN LAS 9 PLANTILLAS · ${kind.toUpperCase()} ══`);
  const ctx = await browser.newContext(DEV[kind]); const page = await ctx.newPage();
  const tap = (loc) => (kind === "mobile" ? loc.tap() : loc.click());
  await go(page, "#/componentes/controls");
  await tap(page.locator("#controls").getByRole("button", { name: "Verlo en los 9 temas" })); await sleep(500);

  const sw = await page.evaluate(() => [...document.querySelectorAll("#controls .s-demo__cell")].map((c) => {
    const s = c.querySelector(".fx-switch"), r = s.getBoundingClientRect(), k = s.firstElementChild.getBoundingClientRect(), cs = getComputedStyle(s);
    return { t: c.dataset.fxTheme, w: Math.round(r.width), h: Math.round(r.height), radius: cs.borderTopLeftRadius, kw: Math.round(k.width), inside: k.left >= r.left - 0.5 && k.right <= r.right + 0.5 && k.top >= r.top - 0.5 && k.bottom <= r.bottom + 0.5 };
  }));
  const proportion = sw.filter((s) => s.w / s.h < 1.4 || s.w / s.h > 2.3 || s.h < 18 || s.h > 34);
  check(sw.length === 9 && proportion.length === 0, `switch: 9 plantillas, proporciones de control (nunca una bola)${proportion.length ? " ✗ " + proportion.map((s) => `${s.t} ${s.w}×${s.h}`).join(", ") : ""}`);
  check(sw.every((s) => s.inside), "switch: el tirador queda dentro de la pista en todas");
  const sigs = new Set(sw.map((s) => `${s.w}x${s.h}/${s.radius}`));
  check(sigs.size >= 6, `switch: ${sigs.size} formas distintas entre 9 plantillas (≥6) → ${[...sigs].join(" · ")}`);

  // se enciende: cambia fondo y el tirador viaja
  const sample = page.locator("#controls .s-demo__cell").nth(3).locator(".fx-switch");
  const before = await sample.evaluate((e) => ({ on: e.getAttribute("aria-checked"), bg: getComputedStyle(e).backgroundColor, x: e.firstElementChild.getBoundingClientRect().left }));
  await tap(sample); await sleep(450);
  const after = await sample.evaluate((e) => ({ on: e.getAttribute("aria-checked"), bg: getComputedStyle(e).backgroundColor, x: e.firstElementChild.getBoundingClientRect().left }));
  check(before.on !== after.on && before.bg !== after.bg && Math.abs(after.x - before.x) > 8, `switch: alterna estado, color (${before.bg} → ${after.bg}) y posición (${Math.round(after.x - before.x)}px)`);
  if (kind === "mobile") {
    const sw0 = page.locator("#controls .s-demo__cell").nth(0).locator(".fx-switch"); await sw0.scrollIntoViewIfNeeded();
    const hit = await sw0.evaluate((e) => { const r = e.getBoundingClientRect(); const el = document.elementFromPoint(r.left + r.width / 2, r.bottom + 6); return e === el || e.contains(el); });
    check(hit, "switch táctil: la zona de toque se amplía sin deformar el control");
  }

  const ctl = await page.evaluate(() => {
    const cb = document.querySelector("#controls .s-demo__cell input[type=checkbox]"), rd = document.querySelector("#controls .s-demo__cell input[type=radio]"), rg = document.querySelector("#controls .s-demo__cell .fx-range");
    const w = (e) => Math.round(e.getBoundingClientRect().width);
    return { cb: w(cb), cbApp: getComputedStyle(cb).appearance, rdRadius: getComputedStyle(rd).borderTopLeftRadius, rg: !!rg.style.getPropertyValue("--p"), rgApp: getComputedStyle(rg).appearance };
  });
  check(ctl.cb >= 20 && ctl.cbApp === "none", `checkbox propio (${ctl.cb}px, sin apariencia nativa del navegador)`);
  check(ctl.rdRadius === "50%" || parseFloat(ctl.rdRadius) >= 10, `radio circular (${ctl.rdRadius})`);
  check(ctl.rg && ctl.rgApp === "none", "slider propio con relleno de pista");
  const cbShapes = await page.evaluate(() => [...new Set([...document.querySelectorAll("#controls .s-demo__cell input[type=checkbox]")].map((e) => getComputedStyle(e).borderTopLeftRadius))]);
  check(cbShapes.length >= 3, `casillas: la esquina sigue a la plantilla (${cbShapes.join(", ")})`);
  await tap(page.locator("#controls .s-demo__cell").nth(6).locator("input[type=checkbox]").nth(1)); await sleep(300);
  const cbOn = await page.locator("#controls .s-demo__cell").nth(6).locator("input[type=checkbox]").nth(1).evaluate((e) => ({ on: e.checked, bg: getComputedStyle(e).backgroundColor }));
  check(cbOn.on && cbOn.bg !== "rgba(0, 0, 0, 0)", `casilla marcada se rellena con el acento (${cbOn.bg})`);
  await page.locator("#controls .s-demo__all").screenshot({ path: `${OUT}k-${kind}-controls.png` });

  // ningún demo desborda ni se corta en ninguna plantilla
  await go(page, "#/componentes");
  const ids = await page.$$eval(".s-demo", (a) => a.map((x) => x.id));
  const broken = [];
  for (const id of ids) {
    await page.locator(`#${id}`).getByRole("button", { name: "Verlo en los 9 temas" }).scrollIntoViewIfNeeded();
    await tap(page.locator(`#${id}`).getByRole("button", { name: "Verlo en los 9 temas" })); await sleep(120);
    const bad = await page.evaluate((id) => [...document.querySelectorAll(`#${id} .s-demo__cell`)].filter((c) => c.scrollWidth > c.clientWidth + 1 || [...c.querySelectorAll("*")].some((e) => { const r = e.getBoundingClientRect(), p = c.getBoundingClientRect(); if (!r.width || r.right <= p.right + 1) return false; for (let a = e.parentElement; a && a !== c; a = a.parentElement) if (getComputedStyle(a).overflowX !== "visible") return false; return true; })).map((c) => c.dataset.fxTheme), id);
    if (bad.length) broken.push(`${id}[${bad.join(",")}]`);
  }
  check(broken.length === 0, `${ids.length} demos × 9 plantillas sin contenido cortado${broken.length ? " ✗ " + broken.join(" ") : ""}`);
  for (const id of ["badge", "tabs", "input", "progress"]) { const l = page.locator(`#${id} .s-demo__all`); if (await l.count()) await l.screenshot({ path: `${OUT}k-${kind}-${id}.png` }); }
  await ctx.close();
}

console.log("\n══ IDENTIDAD ══");
{
  const ctx = await browser.newContext(DEV.desktop); const page = await ctx.newPage();
  await go(page, "#/");
  check(await page.locator(".s-nav .s-logo svg.s-mark path").count() === 3, "marca propia: «F» de tres facetas (no el cuadrado en diagonal)");
  check(await page.locator(".s-nav .s-mark").count() === 1, "la marca aparece en el header");
  await page.evaluate(() => scrollTo(0, document.body.scrollHeight)); await sleep(500);
  check(await page.locator(".s-foot .s-pv").count() === 9, "«Probar plantilla»: 9 vistas previas de interfaz");
  const grad = await page.evaluate(() => [...document.querySelectorAll(".s-sw *, .s-logo *")].filter((e) => /linear-gradient\(135deg/.test(e.getAttribute("style") || "")).length);
  check(grad === 0, "ya no queda el círculo/cuadrado diagonal de dos colores");
  await page.locator(".s-foot").screenshot({ path: `${OUT}k-footer.png` });
  await page.locator(".s-nav").screenshot({ path: `${OUT}k-header.png` });

  console.log("\n══ NAVEGACIÓN DE LA PORTADA ══");
  await go(page, "#/");
  await page.evaluate(() => scrollTo(0, 2000)); await sleep(500);
  const top = await page.evaluate(() => Math.round(document.querySelector(".s-lnav").getBoundingClientRect().top));
  check(top === 60, `la barra de secciones se queda fija bajo el header (top ${top}px)`);
  await page.locator(".s-lnav").getByRole("button", { name: "Aplicación" }).click(); await sleep(1400);
  const atlas = await page.evaluate(() => Math.round(document.getElementById("sec-atlas").getBoundingClientRect().top));
  check(Math.abs(atlas - 112) <= 40, `«Aplicación» salta a su sección (${atlas}px del borde)`);
  check(await page.locator(".s-lnav [aria-current=true]").innerText() === "Aplicación", "la sección actual queda resaltada");
  await page.evaluate(() => scrollTo(0, 1200)); await sleep(300);
  await page.locator(".s-jump button", { hasText: "Ledger" }).click(); await sleep(1600);
  const lg = await page.evaluate(() => Math.round(document.querySelector("[data-world=ledger]").getBoundingClientRect().top));
  check(Math.abs(lg - 112) <= 60, `el atajo «Ledger» lleva a su banda (${lg}px)`);
  await page.screenshot({ path: `${OUT}k-landing-nav.png` });
  await ctx.close();
}

console.log("\n══ MENÚ MÓVIL ══");
for (const [w, h] of [[390, 844], [360, 740], [320, 640]]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }); const page = await ctx.newPage();
  await go(page, "#/");
  await page.getByRole("button", { name: "Abrir menú" }).tap(); await sleep(400);
  const m = await page.evaluate(() => { const s = document.querySelector(".s-sheet"); return { fit: s.scrollHeight <= s.clientHeight + 1, over: s.scrollHeight - s.clientHeight, nav: s.querySelectorAll(".s-sheet__nav a").length, demo: s.querySelectorAll(".s-sheet__cta a").length, sw: s.querySelectorAll(".s-sw button").length, h: s.querySelectorAll("h2").length };});
  check(m.nav === 5 && m.demo === 2 && m.sw === 9 && m.h === 2, `${w}×${h}: 5 secciones + 2 accesos a la demo + 9 plantillas, 2 encabezados (antes ~25 enlaces)`);
  check(m.fit || h < 700, `${w}×${h}: el menú cabe sin scroll${m.fit ? "" : ` (sobran ${m.over}px)`}`);
  if (w === 390) await page.screenshot({ path: `${OUT}k-m-sheet.png` });
  await ctx.close();
}
await browser.close();
console.log(`\n${problems.length ? "PROBLEMAS: " + problems.length : "SIN PROBLEMAS"}`);
process.exit(problems.length ? 1 : 0);
