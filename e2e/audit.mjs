// Auditoría con Playwright: errores de consola, desbordes, objetivos táctiles, funcionalidad de la isla/demos y consistencia de formas.
// Uso: npm run dev (otra terminal) → node e2e/audit.mjs [baseUrl]
import { chromium } from "playwright-core";
import { mkdirSync } from "node:fs";

const BASE = process.argv[2] ?? "http://localhost:5181/";
const CHROME = process.env.CHROME ?? "C:/Program Files/Google/Chrome/Application/chrome.exe";
const OUT = new URL("../shots/", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
mkdirSync(OUT, { recursive: true });

const ROUTES = ["#/", "#/componentes", "#/plantillas", "#/temas", "#/frameworks", "#/instalar", "#/demo/atlas/resumen/web", "#/demo/atlas/resumen/movil", "#/demo/atlas/clientes/web", "#/demo/atlas/componentes/web", "#/demo/atlas/ajustes/web", "#/demo/atlas/acceso/web"];
const problems = [];
const bad = (ctx, where, what) => { problems.push(`[${ctx}] ${where}: ${what}`); console.log(`  ✗ ${where}: ${what}`); };
const fail = (m) => { problems.push(m); console.log(`  ✗ ${m}`); };
const ok = (m) => console.log(`  ✓ ${m}`);

const browser = await chromium.launch({ executablePath: CHROME, headless: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function pageFor(kind) {
  const ctx = await browser.newContext(kind === "mobile"
    ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }
    : { viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  page.errors = [];
  page.on("console", (m) => { if (["error", "warning"].includes(m.type())) page.errors.push(`${m.type()}: ${m.text().slice(0, 160)}`); });
  page.on("pageerror", (e) => page.errors.push(`pageerror: ${e.message.slice(0, 160)}`));
  page.on("requestfailed", (r) => { if (!/ERR_ABORTED/.test(r.failure()?.errorText ?? "")) page.errors.push(`requestfailed: ${r.url().slice(0, 100)}`); }); // ERR_ABORTED = la recarga cancela descargas en vuelo
  return page;
}
const go = async (page, hash) => { await page.goto(BASE + hash); await page.reload(); await page.waitForLoadState("networkidle"); await sleep(700); };

async function structural(page, kind, hash) {
  const r = await page.evaluate((mobile) => {
    const vw = mobile ? 390 : innerWidth, out = { overflowX: document.documentElement.scrollWidth - vw, culprits: [], small: [], noname: [] };
    const clipped = (el) => { for (let p = el.parentElement; p; p = p.parentElement) { const o = getComputedStyle(p); if (/(auto|scroll|hidden|clip)/.test(o.overflowX) && p !== document.documentElement && p !== document.body) return true; } return false; };
    const visible = (el) => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && s.display !== "none" && !el.closest("[inert]") && !el.closest(".t-thumb") && !el.closest(".demo-scaled"); };
    for (const el of document.querySelectorAll("body *")) {
      if (!visible(el)) continue;
      const r = el.getBoundingClientRect();
      if (out.overflowX > 1 && r.right > vw + 1 && !clipped(el) && out.culprits.length < 6) out.culprits.push(`${el.tagName.toLowerCase()}.${String(el.className).split(" ")[0]} right=${Math.round(r.right)}`);
    }
    for (const el of document.querySelectorAll("button, a[href], input, select, textarea, [role=tab], [role=switch]")) {
      if (!visible(el) || el.closest(".s-antd")) continue;
      const r = el.getBoundingClientRect();
      // el switch amplía su zona táctil con un pseudo-elemento (inset -11px -6px)
      const hw = r.width + (el.classList.contains("fx-switch") ? 12 : 0), hh = r.height + (el.classList.contains("fx-switch") ? 22 : 0);
      if (mobile && (hh < 40 || hw < 40) && el.type !== "checkbox" && el.type !== "radio" && !/^(A)$/.test(el.tagName)) out.small.push(`${el.tagName.toLowerCase()} "${(el.getAttribute("aria-label") || el.textContent || "").trim().slice(0, 22)}" ${Math.round(r.width)}x${Math.round(r.height)}`);
      const nm = (el.getAttribute("aria-label") || el.textContent || el.getAttribute("title") || el.labels?.[0]?.textContent || el.placeholder || "").trim();
      if (!nm) out.noname.push(`${el.tagName.toLowerCase()}.${String(el.className).split(" ")[0]}`);
    }
    return out;
  }, kind === "mobile");
  const inner = await page.evaluate(() => [...document.querySelectorAll(".t-frame:not(.t-thumb *)")].map((f) => f.scrollWidth - f.clientWidth).filter((d) => d > 1));
  if (inner.length) bad(kind, hash, `contenido cortado dentro de la pantalla de la demo: +${inner[0]}px`);
  if (r.overflowX > 1) bad(kind, hash, `desborde horizontal ${r.overflowX}px · ${r.culprits.join(" | ")}`);
  if (r.small.length) bad(kind, hash, `${r.small.length} objetivos táctiles <40px: ${r.small.slice(0, 5).join(" | ")}`);
  if (r.noname.length) bad(kind, hash, `${r.noname.length} controles sin nombre accesible: ${[...new Set(r.noname)].slice(0, 5).join(", ")}`);
  if (page.errors.length) { bad(kind, hash, `consola: ${[...new Set(page.errors)].slice(0, 3).join(" || ")}`); page.errors.length = 0; }
}

for (const kind of ["desktop", "mobile"]) {
  console.log(`\n══ ${kind.toUpperCase()} ══`);
  const page = await pageFor(kind);
  for (const hash of ROUTES) {
    await go(page, hash);
    await structural(page, kind, hash);
    await page.screenshot({ path: `${OUT}${kind}-${hash.replace(/[#/]+/g, "_")}.png`, fullPage: !hash.includes("demo") });
  }

  console.log(`── isla (${kind}) ──`);
  await go(page, "#/");
  const cdp = await page.context().newCDPSession(page);
  if (kind === "mobile") await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 }); // teléfono de gama media
  const island = page.locator(".fx-island__main").first();
  // tiempo real hasta que la isla alcanza su tamaño final + cuadros perdidos durante la apertura
  await page.evaluate(() => { window.__f = []; let last = performance.now(); const t = (n) => { window.__f.push(n - last); last = n; window.__raf = requestAnimationFrame(t); }; window.__raf = requestAnimationFrame(t); });
  // se mide dentro de la página (clic → fin de la animación): medir desde Node añade latencia de CDP, sobre todo con CPU limitada
  const ms = Math.round(await page.evaluate(() => new Promise((res) => { const i = document.querySelector(".fx-island"), t0 = performance.now(); i.querySelector(".fx-island__main").click(); const tick = () => (i.getAnimations({ subtree: true }).some((x) => x.playState === "running") || performance.now() - t0 < 30) ? requestAnimationFrame(tick) : res(performance.now() - t0); requestAnimationFrame(tick); })));
  const frames = await page.evaluate(() => { cancelAnimationFrame(window.__raf); const f = window.__f; return { n: f.length, max: Math.max(...f), slow: f.filter((x) => x > 34).length }; });
  (ms > 450 ? fail : ok)(`${kind}${kind === "mobile" ? " (CPU 4×)" : ""} apertura de la isla: ${ms} ms (objetivo ≤ 450; la animación dura 260) · cuadros >34ms: ${frames.slow}/${frames.n}, peor ${Math.round(frames.max)}ms`);
  const chips = await page.evaluate(() => [...document.querySelectorAll(".s-dock__grid button, .s-dock__row button")].map((b) => { const s = getComputedStyle(b); return `${s.borderTopLeftRadius}/${Math.round(b.getBoundingClientRect().height)}`; }));
  const uniq = [...new Set(chips)];
  (uniq.length === 1 ? ok : fail)(`${kind} chips de la isla: forma ${uniq.length === 1 ? "unificada " + uniq[0] : "INCONSISTENTE → " + uniq.join(", ")}`.replace(/^/, ""));
  await page.screenshot({ path: `${OUT}${kind}-isla-abierta.png` });
  if (kind === "mobile") await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
  const before = await page.evaluate(() => document.documentElement.dataset.fxTheme);
  await page.locator(".s-dock__grid button").nth(3).click(); await sleep(300);
  const after = await page.evaluate(() => [document.documentElement.dataset.fxTheme, localStorage.getItem("facet-theme-v2")]);
  (after[0] !== before && after[0] === after[1] ? ok : fail)(`${kind} cambiar tema desde la isla: ${before} → ${after[0]} (persistido: ${after[1]})`);
  await page.keyboard.press("Escape"); await sleep(400);
  (await page.evaluate(() => document.querySelector(".fx-island").dataset.open) === "false" ? ok : fail)(`${kind} Esc cierra la isla`);

  console.log(`── formas coherentes: badges por tema (${kind}) ──`);
  await go(page, "#/temas");
  const shapes = await page.evaluate(() => [...document.querySelectorAll(".s-sample")].map((s) => { const b = s.querySelector(".fx-badge"), bt = s.querySelector(".fx-btn"); return [b && getComputedStyle(b).borderTopLeftRadius, bt && getComputedStyle(bt).borderTopLeftRadius]; }));
  console.log("  radio badge / botón por tema:", JSON.stringify(shapes));

  if (kind === "desktop") {
    console.log("── componentes ──");
    await go(page, "#/componentes");
    await page.getByRole("button", { name: "Código" }).first().click();
    (await page.locator(".s-code").count() ? ok : fail)("desktop Código muestra el bloque");
    await page.getByRole("button", { name: "Verlo en los 9 temas" }).first().click();
    const n = await page.locator(".s-demo__cell").count();
    (n === 9 ? ok : fail)(`desktop «Verlo en los 9 temas» renderiza ${n}/9`);
    await page.locator("#modal").scrollIntoViewIfNeeded(); await page.locator("#modal").getByRole("button", { name: "Abrir modal" }).click(); await sleep(400);
    (await page.locator("dialog[open]").count() ? ok : fail)("desktop Modal abre"); await page.keyboard.press("Escape"); await sleep(300);
    (await page.locator("dialog[open]").count() === 0 ? ok : fail)("desktop Modal cierra con Esc");
    await page.locator("#island .fx-island__main").click(); await sleep(700);
    (await page.locator("#island .fx-island").getAttribute("data-open") === "true" ? ok : fail)("desktop Island (demo del componente) abre");
    await page.screenshot({ path: `${OUT}desktop-componentes-island.png` });

    console.log("── demo Atlas ──");
    await go(page, "#/demo/atlas/resumen/web");
    for (const [label, hash] of [["Clientes", "clientes"], ["Componentes", "componentes"], ["Ajustes", "ajustes"], ["Resumen", "resumen"]]) {
      await page.locator(".fx-side").getByRole("button", { name: label }).click(); await sleep(300);
      (page.url().includes(`/${hash}/`) ? ok : fail)(`desktop navegación lateral → ${hash} (${new URL(page.url()).pathname})`);
    }
    await page.locator(".fx-side").getByRole("button", { name: "Clientes" }).click(); await sleep(300);
    await page.getByLabel("Buscar clientes").last().fill("sofía"); await sleep(200);
    const rows = await page.locator(".fx-table tbody tr").count();
    (rows === 1 ? ok : fail)(`desktop búsqueda «sofía» deja ${rows} fila(s)`);
    await page.getByLabel("Buscar clientes").last().fill("zzz"); await sleep(200);
    (await page.getByText("Ningún cliente coincide").count() ? ok : fail)("desktop estado vacío de la tabla");
    await page.getByLabel("Buscar clientes").last().fill("");
    await page.getByRole("button", { name: "Nuevo cliente" }).first().click(); await sleep(400);
    (await page.locator("dialog[open]").count() ? ok : fail)("desktop modal «Nuevo cliente»"); await page.keyboard.press("Escape"); await sleep(300);
    await page.locator(".fx-side").getByRole("button", { name: "Salir" }).click(); await sleep(400);
    await page.getByLabel("Correo").fill("zoe@empresa.com"); await page.getByLabel("Contraseña").fill("secreto123"); await page.getByRole("button", { name: "Entrar al panel" }).click(); await sleep(400);
    (page.url().includes("/resumen/") ? ok : fail)("desktop Acceso → Entrar al panel lleva a Resumen");
    await page.locator(".s-dock").getByRole("button").first().click(); await sleep(500);
    await page.getByRole("button", { name: "Móvil", exact: true }).click(); await sleep(900);
    (page.url().endsWith("/movil") && await page.locator(".phone").count() ? ok : fail)("desktop isla: Web→Móvil muestra el marco de teléfono");
    await page.screenshot({ path: `${OUT}desktop-demo-movil.png` });
  } else {
    console.log("── móvil: menú y demo ──");
    await go(page, "#/");
    await page.getByRole("button", { name: "Abrir menú" }).tap(); await sleep(400);
    (await page.locator(".s-sheet").count() ? ok : fail)("móvil menú abre");
    await page.locator(".s-sheet__nav a").filter({ hasText: /^Plantillas/ }).tap(); await sleep(500);
    (await page.locator(".s-sheet").count() === 0 && page.url().endsWith("/plantillas") ? ok : fail)("móvil menú navega y se cierra");
    await go(page, "#/demo/atlas/resumen/movil");
    for (const l of ["Clientes", "Analítica", "Facturación", "Resumen"]) { await page.locator(".fx-tabbar").getByRole("button", { name: l }).tap(); await sleep(300); (page.url().includes("/" + l.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase() + "/") ? ok : fail)(`móvil tab «${l}»`); }
    await go(page, "#/demo/atlas/componentes/movil");
    const hit = await page.evaluate(() => { const a = document.querySelector(".fx-island").getBoundingClientRect(), b = document.querySelector(".fx-top h1").getBoundingClientRect(), t = document.querySelector(".fx-tabbar").getBoundingClientRect(); return { overTitle: !(a.right < b.left || a.left > b.right || a.bottom < b.top || a.top > b.bottom), overTabbar: a.bottom > t.top + 1 }; });
    (!hit.overTitle ? ok : fail)("móvil la isla no tapa el título de la demo"); (!hit.overTabbar ? ok : fail)("móvil la isla no tapa la barra de pestañas");
    const scrollable = await page.evaluate(() => { const f = document.querySelector(".t-frame"); return f.scrollHeight > f.clientHeight; });
    (scrollable ? ok : fail)("móvil la pantalla de la demo hace scroll interno");
  }
  await page.context().close();
}
await browser.close();
console.log(`\n${problems.length ? "PROBLEMAS: " + problems.length : "SIN PROBLEMAS"}`);
process.exit(problems.length ? 1 : 0);
