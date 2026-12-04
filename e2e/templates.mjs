// Las 5 plantillas: todas las pantallas sin errores ni desborde (web y móvil) + sus interacciones reales + la isla (arrastre, lanzamiento, cambio web/móvil).
import { chromium } from "playwright-core";
import { mkdirSync } from "node:fs";

const BASE = process.argv[2] ?? "http://localhost:5181/";
const OUT = new URL("../shots/", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
mkdirSync(OUT, { recursive: true });
const problems = [];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const t = async (name, fn) => { try { await fn(); console.log(`  ✓ ${name}`); } catch (e) { problems.push(name); console.log(`  ✗ ${name} — ${String(e.message).split("\n")[0].slice(0, 150)}`); } };
const choose = async (pg, trigger, re) => { await trigger.click(); await pg.locator(".fx-select__opt", { hasText: re }).first().click(); }; // Select propio: botón + lista
const assert = (c, m) => { if (!c) throw new Error(m ?? "falló"); };
const browser = await chromium.launch({ executablePath: process.env.CHROME ?? "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true });
const DEV = { desktop: { viewport: { width: 1440, height: 900 } }, mobile: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true } };
const SCREENS = {
  atlas: ["resumen", "analitica", "clientes", "facturacion", "componentes", "ajustes", "acceso"], bazar: ["pedidos", "productos", "ventas"],
  sprint: ["tablero", "lista", "ciclo"], relay: ["bandeja", "destacados", "enviados"], lumen: ["inicio", "precios", "contacto"],
  meridian: ["panel", "equipo", "integraciones"], cobalt: ["pagos", "clientes", "balance"], kiosko: ["cobro", "turnos", "catalogo"], inventario: ["existencias", "entradas", "proveedores"],
  cronos: ["cronograma", "hitos", "carga"], hoja: ["tabla", "galeria", "resumen"], charla: ["canales", "directos", "hilos"], soporte: ["cola", "metricas", "base"], dossier: ["guia", "referencia", "cambios"], folio: ["portada", "proyectos", "contacto"],
};
async function session(kind, theme = "paper") {
  const ctx = await browser.newContext({ ...DEV[kind], acceptDownloads: true });
  await ctx.addInitScript((th) => { try { localStorage.setItem("facet-theme-v2", th); if (!sessionStorage.getItem("__init")) { localStorage.removeItem("facet-dock"); sessionStorage.setItem("__init", "1"); } } catch {} }, theme);
  const page = await ctx.newPage(); page.errs = [];
  page.on("pageerror", (e) => page.errs.push(e.message)); page.on("console", (m) => m.type() === "error" && !/ERR_ABORTED/.test(m.text()) && page.errs.push(m.text().slice(0, 140)));
  page.go = async (tpl, scr, dev = kind === "mobile" ? "movil" : "web") => { await page.goto(`${BASE}#/demo/${tpl}/${scr}/${dev}`); await page.reload(); await page.waitForLoadState("networkidle"); await sleep(500); };
  page.tap = (l) => (kind === "mobile" ? l.tap() : l.click());
  return page;
}
const toast = (p, text) => p.locator(".t-toasts").getByText(text, { exact: false }).first().waitFor({ timeout: 4000 });
const dlg = (p) => p.locator("dialog[open]");

for (const kind of ["desktop", "mobile"]) {
  console.log(`\n══ BARRIDO · ${kind.toUpperCase()}: todas las pantallas de las 5 plantillas ══`);
  const p = await session(kind);
  for (const [tpl, list] of Object.entries(SCREENS)) for (const scr of list) {
    await t(`${tpl}/${scr}`, async () => {
      await p.go(tpl, scr);
      const m = await p.evaluate(() => ({ doc: document.documentElement.scrollWidth - innerWidth, frame: Math.max(0, ...[...document.querySelectorAll(".t-frame")].map((f) => f.scrollWidth - f.clientWidth)), body: document.body.innerText.length }));
      assert(m.doc <= 1, `desborde de página ${m.doc}px`); assert(m.frame <= 1, `contenido cortado en la pantalla ${m.frame}px`); assert(m.body > 40, "pantalla vacía");
      assert(p.errs.length === 0, "errores: " + p.errs.slice(0, 2).join(" | "));
      await p.screenshot({ path: `${OUT}tp-${kind}-${tpl}-${scr}.png` });
    });
  }
  await p.context().close();
}

console.log("\n══ ATLAS · escritorio ══");
{
  const p = await session("desktop");
  await t("Exportar CSV descarga pedidos.csv", async () => { await p.go("atlas", "resumen"); const [d] = await Promise.all([p.waitForEvent("download"), p.getByRole("button", { name: "Exportar CSV" }).click()]); assert(d.suggestedFilename() === "pedidos.csv", d.suggestedFilename()); });
  await t("Nuevo informe valida y crea", async () => { await p.getByRole("button", { name: "Nuevo informe" }).click(); await dlg(p).getByRole("button", { name: "Crear informe" }).click(); await dlg(p).getByText("al menos 3 letras").waitFor(); await dlg(p).getByLabel("Nombre").fill("Ventas Q2"); await dlg(p).getByRole("button", { name: "Crear informe" }).click(); await toast(p, "Informe «Ventas Q2» creado"); });
  await t("Notificaciones: marcar todas como leídas", async () => { await p.getByRole("button", { name: /Notificaciones/ }).click(); assert(await p.locator(".t-dot").count() === 1, "sin punto"); await p.getByRole("button", { name: "Marcar todas como leídas" }).click(); await toast(p, "Todo leído"); assert(await p.locator(".t-dot").count() === 0, "punto sigue"); });
  await t("Búsqueda global lleva a Clientes y filtra", async () => { await p.getByLabel("Buscar clientes").first().fill("sofía"); await p.locator(".fx-table tbody tr").first().waitFor(); assert(await p.locator(".fx-table tbody tr").count() === 1, "filas"); assert(p.url().includes("/clientes/"), "ruta"); });
  await t("Alta de cliente: validación y creación", async () => { await p.getByLabel("Buscar clientes").first().fill(""); await p.getByRole("button", { name: "Nuevo cliente" }).click(); await dlg(p).getByRole("button", { name: "Crear cliente" }).click(); await dlg(p).getByText("nombre completo").waitFor(); await dlg(p).getByText("correo válido").waitFor(); await dlg(p).getByLabel("Nombre").fill("Pablo Mena"); await dlg(p).getByLabel("Correo").fill("pablo@mena.mx"); await dlg(p).getByRole("button", { name: "Crear cliente" }).click(); await toast(p, "Pablo Mena agregado"); await p.getByText("13 clientes").waitFor(); });
  await t("Detalle del cliente: suspender cuenta", async () => { await p.getByLabel("Buscar clientes").first().fill("pablo"); await p.getByRole("button", { name: /Pablo Mena/ }).first().click(); await dlg(p).getByRole("switch", { name: /Cuenta activa/ }).click(); await toast(p, "Cuenta suspendida"); });
  await t("Facturación: cambiar plan y descargar factura", async () => { await p.go("atlas", "facturacion"); await p.getByRole("button", { name: "Cambiar plan" }).click(); await dlg(p).getByText("Equipo", { exact: false }).first().click(); await dlg(p).getByRole("button", { name: "Confirmar" }).click(); await toast(p, "Plan cambiado a Equipo"); await p.getByText("$480").first().waitFor(); const [d] = await Promise.all([p.waitForEvent("download"), p.getByRole("button", { name: "Descargar F-2031" }).click()]); assert(d.suggestedFilename() === "F-2031.csv"); });
  await t("Analítica: el periodo cambia las cifras", async () => { await p.go("atlas", "analitica"); const a = await p.locator(".fx-stat__value").first().innerText(); await p.getByRole("tab", { name: "90 días" }).click(); await sleep(250); const b = await p.locator(".fx-stat__value").first().innerText(); assert(a !== b && b === "141k", `${a} → ${b}`); });
  await t("Acceso: valida y entra", async () => { await p.go("atlas", "acceso"); await p.getByRole("button", { name: "Entrar al panel" }).click(); await p.getByText("correo válido").waitFor(); await p.getByLabel("Correo").fill("zoe@empresa.com"); await p.getByLabel("Contraseña").fill("secreto123"); await p.getByRole("button", { name: "Entrar al panel" }).click(); await sleep(400); assert(p.url().includes("/resumen/"), p.url()); });
  await t("Menú de cuenta: cerrar sesión", async () => { await p.getByRole("button", { name: "Menú de cuenta" }).click(); await p.getByRole("button", { name: /Cerrar sesión/ }).click(); await sleep(300); assert(p.url().includes("/acceso/")); });
  await p.context().close();
}

console.log("\n══ ATLAS · móvil ══");
{
  const p = await session("mobile");
  await t("pestañas inferiores + hoja «Más»", async () => { await p.go("atlas", "resumen"); assert(await p.locator(".fx-tabbar").isVisible(), "sin barra"); await p.locator(".fx-tabbar").getByRole("button", { name: "Más" }).tap(); await dlg(p).getByRole("button", { name: "Ajustes" }).tap(); await sleep(400); assert(p.url().includes("/ajustes/"), p.url()); });
  await t("tabla de Clientes sin scroll horizontal", async () => { await p.go("atlas", "clientes"); const o = await p.evaluate(() => [...document.querySelectorAll(".fx-table-wrap")].some((w) => w.scrollWidth > w.clientWidth + 1)); assert(!o, "tabla desborda"); });
  await p.context().close();
}

console.log("\n══ BAZAR ══");
{
  const p = await session("desktop");
  await t("Pedidos: detalle, avanzar estado y contadores", async () => { await p.go("bazar", "pedidos"); await p.getByRole("heading", { name: "Pedido #4821" }).waitFor(); await p.locator(".bz-row", { hasText: "#4820" }).click(); await p.getByRole("heading", { name: "Pedido #4820" }).waitFor(); await p.getByRole("button", { name: "Marcar como enviado" }).click(); await toast(p, "#4820 marcado como enviado"); assert((await p.locator(".bz-tabs button", { hasText: "Pendientes" }).innerText()).includes("1"), "contador"); });
  await t("Pedidos: pestañas y búsqueda", async () => { await p.getByRole("tab", { name: /Entregados/ }).click(); assert(await p.locator(".bz-row").count() === 3, "entregados"); await p.getByRole("tab", { name: /Todos/ }).click(); await p.getByLabel("Buscar pedidos").fill("valeria"); assert(await p.locator(".bz-row").count() === 1, "búsqueda"); });
  await t("Productos: publicar, validar y guardar", async () => { await p.go("bazar", "productos"); const sw = p.getByRole("switch", { name: "Publicar Estante Brisa" }); await sw.click(); assert(await sw.getAttribute("aria-checked") === "true"); await p.getByRole("button", { name: "Editar" }).first().click(); await dlg(p).getByLabel("Precio (USD)").fill("abc"); await dlg(p).getByRole("button", { name: "Guardar" }).click(); await dlg(p).getByText("precio válido").waitFor(); await dlg(p).getByLabel("Precio (USD)").fill("95"); await dlg(p).getByRole("button", { name: "Guardar" }).click(); await toast(p, "Producto guardado"); await p.getByText("$95").first().waitFor(); });
  await t("Ventas: el periodo cambia los pedidos", async () => { await p.go("bazar", "ventas"); await choose(p, p.getByLabel("Periodo"), /14/); await p.getByText("281").first().waitFor(); });
  await p.context().close();
  const m = await session("mobile");
  await t("móvil: pestañas inferiores y detalle en modal", async () => { await m.go("bazar", "pedidos"); assert(await m.locator(".bz-tabbar").isVisible() && !(await m.locator(".bz-nav").isVisible()), "navegación"); await m.locator(".bz-row").first().tap(); await dlg(m).getByRole("heading", { name: /Pedido/ }).first().waitFor(); });
  await t("móvil: imanes abajo y arriba", async () => {
    const W = 390, H = 844; const mv = await m.evaluate(() => [innerWidth, innerHeight]);
    const drop = async (y) => { await m.evaluate(() => localStorage.removeItem("facet-dock")); await m.reload(); await m.waitForLoadState("networkidle"); await sleep(500);
      const b0 = await m.locator(".s-dock .fx-island").boundingBox(); const sx = b0.x + b0.width / 2, sy = b0.y + b0.height / 2;
      await m.mouse.move(sx, sy); await m.mouse.down(); await m.mouse.move(mv[0] / 2 + 60, y, { steps: 10 }); await sleep(120); await m.mouse.up(); await sleep(1800);
      const b = await m.locator(".s-dock .fx-island").boundingBox(); return { dx: Math.abs(b.x + b.width / 2 - mv[0] / 2), y: b.y + b.height / 2 }; };
    const top = await drop(100); assert(top.dx < 2 && top.y < 60, `no se pegó arriba: ${JSON.stringify(top)}`);
    const bot = await drop(mv[1] - 130); assert(bot.dx < 2 && bot.y > mv[1] - 110, `no se pegó abajo: ${JSON.stringify(bot)}`);
  });
  await m.context().close();
}

console.log("\n══ SPRINT ══");
{
  const p = await session("desktop");
  await t("Tablero: arrastrar una tarjeta a otra columna", async () => { await p.go("sprint", "tablero"); const card = p.locator(".sp-card", { hasText: "Documentar tokens" }); const col = p.locator("section.sp-col[aria-label=\"En curso\"]"); await card.dragTo(col); await toast(p, "Documentar tokens"); assert(await col.locator(".sp-card", { hasText: "Documentar tokens" }).count() === 1, "no se movió"); assert((await col.locator(".fx-badge").first().innerText()).includes("3 / 3"), "contador WIP"); });
  await t("Nueva tarea: valida y crea", async () => { await p.getByRole("button", { name: "Nueva tarea" }).click(); await dlg(p).getByRole("button", { name: "Guardar" }).click(); await dlg(p).getByText("al menos 3 letras").waitFor(); await dlg(p).getByLabel("Título").fill("Probar en iPhone"); await dlg(p).getByRole("button", { name: "Guardar" }).click(); await toast(p, "Tarea creada"); assert(await p.locator(".sp-card", { hasText: "Probar en iPhone" }).count() === 1); });
  await t("Detalle: eliminar tarea", async () => { await p.locator(".sp-card__open", { hasText: "Probar en iPhone" }).click(); await dlg(p).getByRole("button", { name: /Eliminar/ }).click(); await toast(p, "Tarea eliminada"); });
  await t("Lista: completar mueve a Hecho", async () => { await p.go("sprint", "lista"); const before = await p.locator(".sp-group", { hasText: "Hecho" }).locator("summary .fx-badge").innerText(); await p.locator(".sp-lrow", { hasText: "Documentar tokens" }).locator("input[type=checkbox]").check(); await sleep(300); const after = await p.locator(".sp-group", { hasText: "Hecho" }).locator("summary .fx-badge").innerText(); assert(Number(after) === Number(before) + 1, `${before} → ${after}`); });
  await t("Ciclo: avance calculado", async () => { await p.go("sprint", "ciclo"); await p.getByRole("img", { name: /Avance del ciclo: \d+%/ }).waitFor(); });
  await p.context().close();
  const m = await session("mobile");
  await t("móvil: «Mover a» desde el menú de la tarjeta + barra inferior", async () => { await m.go("sprint", "tablero"); const sel = m.getByLabel("Mover «Estados vacíos» a"); await choose(m, sel, /Revisión/); await toast(m, "Revisión"); assert(await m.locator(".sp-rail").isVisible(), "barra"); });
  await m.context().close();
}

console.log("\n══ RELAY ══");
{
  const p = await session("desktop");
  await t("Leer: abre el mensaje y baja el contador de no leídos", async () => { await p.go("relay", "bandeja"); const nav = p.locator(".rl-folders").getByRole("button", { name: /Bandeja/ }); assert((await nav.innerText()).includes("2")); await p.locator(".rl-item__b", { hasText: "Propuesta de plantilla" }).click(); await p.getByRole("heading", { name: "Propuesta de plantilla para el panel" }).waitFor(); assert((await nav.innerText()).includes("1"), "contador"); });
  await t("Responder: aparece en Enviados", async () => { await p.getByLabel("Responder a Ana Ruiz").fill("Perfecto, gracias"); await p.getByRole("button", { name: "Enviar", exact: true }).click(); await toast(p, "Mensaje enviado"); await p.locator(".rl-folders").getByRole("button", { name: "Enviados" }).click(); await p.locator(".rl-item", { hasText: "Re: Propuesta de plantilla" }).first().waitFor(); });
  await t("Destacar y archivar", async () => { await p.locator(".rl-folders").getByRole("button", { name: /Bandeja/ }).click(); await p.locator(".rl-item", { hasText: "Factura F-2031" }).getByRole("button", { name: "Destacar" }).click(); assert((await p.locator(".rl-folders").getByRole("button", { name: /Destacados/ }).innerText()).includes("3"), "destacados"); await p.locator(".rl-item__b", { hasText: "Bienvenida a Facet" }).click(); await p.getByRole("button", { name: "Archivar" }).click(); await toast(p, "archivada"); assert(await p.locator(".rl-item", { hasText: "Bienvenida a Facet" }).count() === 0); });
  await t("Redactar: valida y envía; la búsqueda filtra", async () => { await p.getByRole("button", { name: "Redactar" }).click(); await dlg(p).getByRole("button", { name: "Enviar" }).click(); await dlg(p).getByText("destinatario").waitFor(); await dlg(p).getByLabel("Para").fill("ana@norte.mx"); await dlg(p).getByLabel("Asunto").fill("Hola"); await dlg(p).getByLabel("Mensaje").fill("Mensaje de prueba"); await dlg(p).getByRole("button", { name: "Enviar" }).click(); await toast(p, "Mensaje enviado"); await p.getByLabel("Buscar mensajes").fill("factura"); assert(await p.locator(".rl-item").count() === 1, "filtro"); });
  await p.context().close();
  const m = await session("mobile");
  await t("móvil: lista → lectura → volver (navegación en pila)", async () => { await m.go("relay", "bandeja"); assert(await m.locator(".rl-list").isVisible() && !(await m.locator(".rl-read").isVisible()), "estado inicial"); await m.locator(".rl-item__b").first().tap(); await sleep(300); assert(await m.locator(".rl-read").isVisible() && !(await m.locator(".rl-list").isVisible()), "lectura"); await m.getByRole("button", { name: "Volver a la lista" }).tap(); await sleep(300); assert(await m.locator(".rl-list").isVisible(), "vuelta"); await m.locator(".rl-seg").getByRole("button", { name: "Enviados" }).tap(); await sleep(300); assert(m.url().includes("/enviados/"), "carpeta"); });
  await m.context().close();
}

console.log("\n══ LUMEN ══");
{
  const p = await session("desktop");
  await t("Precios: el interruptor anual/mensual cambia los importes", async () => { await p.go("lumen", "inicio"); await p.locator(".lm-nav").getByRole("button", { name: "Precios" }).click(); await p.getByText("$23").first().waitFor(); await p.getByRole("switch", { name: "Facturación anual" }).click(); await p.getByText("$29").first().waitFor(); await p.getByRole("button", { name: "Probar 14 días" }).click(); await toast(p, "Elegiste Pro"); });
  await t("Contacto: valida y confirma", async () => { await p.locator(".lm-nav").getByRole("button", { name: "Contacto" }).click(); await p.getByRole("button", { name: "Enviar mensaje" }).click(); await p.getByText("correo válido").waitFor(); await p.getByLabel("Nombre").fill("Zoe Vega"); await p.getByLabel("Correo").fill("zoe@empresa.com"); await p.getByLabel("Mensaje").fill("Quiero una demo para mi equipo"); await p.getByRole("button", { name: "Enviar mensaje" }).click(); await p.getByText("¡Gracias, Zoe!").waitFor(); });
  await t("Inicio: preguntas frecuentes y datos en vivo", async () => { await p.locator(".lm-nav").getByRole("button", { name: "Inicio" }).click(); await p.getByText("¿Hay periodo de prueba?").click(); await p.getByText("14 días de prueba sin tarjeta").waitFor(); const a = await p.getByText("$4,210").count(); await p.getByRole("switch", { name: "Actualización en vivo" }).click(); assert(a === 1 && await p.getByText("$3,900").count() === 1, "interruptor"); });
  await p.context().close();
  const m = await session("mobile");
  await t("móvil: menú desplegable navega y se cierra", async () => { await m.go("lumen", "inicio"); assert(!(await m.locator(".lm-nav").isVisible()), "nav visible"); await m.getByRole("button", { name: "Abrir menú" }).tap(); await m.locator(".lm-sheet").getByRole("button", { name: /Precios/ }).tap(); await sleep(300); assert(await m.locator(".lm-sheet").count() === 0, "sigue abierto"); await m.getByText("Planes simples").waitFor(); });
  await m.context().close();
}

console.log("\n══ ISLA ══");
{
  const p = await session("desktop");
  const box = () => p.locator(".s-dock .fx-island").boundingBox();
  await t("cambio web ⇄ móvil con un toque, sin abrir la isla", async () => { await p.go("atlas", "resumen", "web"); await p.locator(".s-dock__dev").click(); await sleep(500); assert(p.url().endsWith("/movil"), p.url()); assert(await p.locator(".phone").count() === 1, "marco"); assert(await p.locator(".s-dock .fx-island").getAttribute("data-open") === "false", "se abrió"); await p.locator(".s-dock__dev").click(); await sleep(400); assert(p.url().endsWith("/web")); });
  await t("expandida: Salir a la izquierda, Web/Móvil encima de las plantillas, sin repetir pantallas", async () => {
    await p.locator(".fx-island__main").click(); await sleep(500);
    const r = await p.evaluate(() => { const b = (s) => document.querySelector(s)?.getBoundingClientRect(); const e = b(".s-dock__exit"), ti = b(".s-dock__title"), cl = b(".s-dock__close"), sg = b(".s-dock__seg"), gr = b(".s-dock__grid"); return { exitLeft: e.left < ti.left && ti.left < cl.left, segAbove: sg.bottom <= gr.top, centered: Math.abs((ti.left + ti.width / 2) - (document.querySelector(".s-dock .fx-island").getBoundingClientRect().left + document.querySelector(".s-dock .fx-island").getBoundingClientRect().width / 2)) < 6, hasScreens: /Resumen|Clientes|Ajustes/.test(document.querySelector(".s-dock__e").innerText) }; });
    assert(r.exitLeft, "Salir no está a la izquierda"); assert(r.segAbove, "Web/Móvil no está sobre la cuadrícula"); assert(r.centered, "título descentrado"); assert(!r.hasScreens, "repite las pantallas");
    await p.screenshot({ path: `${OUT}dock-open.png`, clip: { x: 400, y: 0, width: 640, height: 420 } }); await p.keyboard.press("Escape"); await sleep(400);
  });
  await t("arrastrar mueve la isla y no la abre; la posición se recuerda", async () => {
    const b0 = await box(); const cx = b0.x + 40, cy = b0.y + b0.height / 2;
    await p.mouse.move(cx, cy); await p.mouse.down(); for (let i = 1; i <= 12; i++) { await p.mouse.move(cx - i * 20, cy + i * 30); await sleep(25); } await sleep(150); await p.mouse.up(); await sleep(1900); // la inercia tarda ~1 s en detenerse
    const b1 = await box(); assert(Math.hypot(b1.x - b0.x, b1.y - b0.y) > 150, `no se movió (${Math.round(b1.x - b0.x)}, ${Math.round(b1.y - b0.y)})`);
    assert(await p.locator(".s-dock .fx-island").getAttribute("data-open") === "false", "se abrió al soltar");
    await p.reload(); await p.waitForLoadState("networkidle"); await sleep(600); const b2 = await box(); assert(Math.abs(b2.x - b1.x) < 40 && Math.abs(b2.y - b1.y) < 40, `no persistió (${Math.round(b2.x)},${Math.round(b2.y)} vs ${Math.round(b1.x)},${Math.round(b1.y)})`);
  });
  await t("lanzar: continúa moviéndose tras soltar y no se sale de la pantalla", async () => {
    const b0 = await box(); const cx = b0.x + 30, cy = b0.y + b0.height / 2;
    await p.mouse.move(cx, cy); await p.mouse.down(); for (let i = 1; i <= 6; i++) { await p.mouse.move(cx + i * 55, cy - i * 10); await sleep(8); } await p.mouse.up();
    await sleep(60); const a = await box(); await sleep(700); const z = await box();
    assert(Math.abs(z.x - a.x) > 30, `no hubo inercia (${Math.round(a.x)} → ${Math.round(z.x)})`);
    assert(z.x >= 9 && z.x + z.width <= 1440 - 9 && z.y >= 9 && z.y + z.height <= 900 - 9, `fuera de pantalla ${JSON.stringify(z)}`);
  });
  await t("imán: web solo abajo-centro; móvil también arriba-centro", async () => {
    const drop = async (pg, x, y, W) => { await pg.evaluate(() => localStorage.removeItem("facet-dock")); await pg.reload(); await pg.waitForLoadState("networkidle"); await sleep(500);
      const b0 = await pg.locator(".s-dock .fx-island").boundingBox(); const sx = b0.x + b0.width / 2, sy = b0.y + b0.height / 2;
      await pg.mouse.move(sx, sy); await pg.mouse.down(); await pg.mouse.move(x, y, { steps: 10 }); await sleep(120); await pg.mouse.up(); await sleep(1800);
      const b = await pg.locator(".s-dock .fx-island").boundingBox(); return { dx: Math.abs(b.x + b.width / 2 - W / 2), y: b.y + b.height / 2 }; };
    const a = await drop(p, 720 + 90, 900 - 120, 1440); assert(a.dx < 2 && a.y > 900 - 60, `no se pegó abajo: ${JSON.stringify(a)}`);
    const u = await drop(p, 720 + 90, 110, 1440); assert(u.dx > 20 || u.y > 100, `en web no debía haber imán arriba: ${JSON.stringify(u)}`);
  });
  await t("abrir en una esquina: se reubica para caber entera", async () => {
    await p.evaluate(() => localStorage.setItem("facet-dock", JSON.stringify({ fx: 0.985, fy: 0.97 }))); await p.reload(); await p.waitForLoadState("networkidle"); await sleep(600);
    await p.locator(".fx-island__main").click(); await sleep(700); const z = await box();
    assert(z.x >= 9 && z.y >= 9 && z.x + z.width <= 1440 - 9 && z.y + z.height <= 900 - 9, `se sale: ${JSON.stringify(z)}`); assert(z.height > 200, "no se expandió");
    await p.keyboard.press("Escape"); await sleep(300);
  });
  await t("teclado: Mayús + flecha mueve la isla", async () => {
    await p.evaluate(() => localStorage.removeItem("facet-dock")); await p.reload(); await p.waitForLoadState("networkidle"); await sleep(600);
    const b0 = await box(); await p.locator(".fx-island__main").focus(); await p.keyboard.press("Shift+ArrowLeft"); await sleep(500); const b1 = await box(); assert(b0.x - b1.x > 15, `no se movió (${Math.round(b0.x - b1.x)})`);
  });
  await p.context().close();
  const m = await session("mobile");
  await t("móvil: el icono cambia web ⇄ móvil de una vez", async () => { await m.go("atlas", "resumen"); await m.locator(".s-dock__dev").tap(); await sleep(600); assert(m.url().endsWith("/web"), m.url()); assert(await m.locator(".demo-scaled").count() === 1, "versión web a escala"); await m.locator(".s-dock__dev").tap(); await sleep(500); assert(m.url().endsWith("/movil")); });
  await m.context().close();
}

await browser.close();
console.log(`\n${problems.length ? "PROBLEMAS: " + problems.length + "\n  - " + problems.join("\n  - ") : "SIN PROBLEMAS"}`);
process.exit(problems.length ? 1 : 0);
