#!/usr/bin/env node
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { execSync } from "node:child_process";
import { check, printReport } from "./check.mjs";

const reg = JSON.parse(readFileSync(new URL("../registry.json", import.meta.url), "utf8"));
const [cmd = "help", ...args] = process.argv.slice(2);
const flag = (n, d) => { const i = args.indexOf(`--${n}`); return i >= 0 ? args.splice(i, 2)[1] : d; };
const cfgPath = join(process.cwd(), "facet.json");
const write = (p, c) => { mkdirSync(dirname(p), { recursive: true }); writeFileSync(p, c); console.log("  +", p.replace(process.cwd(), ".").replaceAll("\\", "/")); };
const die = (m) => { console.error(`facet: ${m}`); process.exit(1); };
const cfg = () => existsSync(cfgPath) ? JSON.parse(readFileSync(cfgPath, "utf8")) : die("falta facet.json — ejecuta `facet init` primero");
const theme = (id) => reg.themes[id] ?? die(`tema desconocido «${id}». Disponibles: ${Object.keys(reg.themes).join(", ")}`);


const suggest = (text) => {
  const norm = (x) => x.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const words = new Set(norm(text).split(/[^a-z0-9ñ]+/).filter(Boolean));
  return reg.profiles.map((p) => ({ ...p, hits: p.words.filter((w) => words.has(norm(w))) })).filter((p) => p.hits.length).sort((a, b) => b.hits.length - a.hits.length);
};

const commands = {
  init() {
    const dir = flag("dir", "src/facet"), forWhat = flag("for", ""), react = args.includes("--react"), noInstall = args.includes("--no-install");
    let id = flag("theme", "");
    if (!id) {
      const best = forWhat ? suggest(forWhat)[0] : null;
      id = best ? best.theme : "obsidian";
      console.log(best ? `Tema elegido para «${forWhat}»: ${id} (${best.kind}; coincide con: ${best.hits.join(", ")})` : `Tema por defecto: ${id}. Es solo un punto de partida: cambia fuentes, color y formas con intención. Describe tu producto con --for "…" y elegiré uno según el uso.`);
    }
    theme(id);
    write(cfgPath, JSON.stringify({ dir, theme: id }, null, 2) + "\n");
    write(join(process.cwd(), dir, "facet.css"), reg.css);
    const fonts = reg.themes[id].fonts ?? [];
    write(join(process.cwd(), dir, "fonts.css"), fonts.map((f) => `@import "${f}";`).join("\n") + "\n");
    if (react) write(join(process.cwd(), dir, "lib/cx.ts"), reg.cx);
    write(join(process.cwd(), "FACET.md"), reg.guide.replaceAll("{{theme}}", id));
    // Archivos que los asistentes de código leen solos: apuntan a FACET.md y al chequeo final.
    const nota = "## Facet\nAntes de escribir o cambiar UI lee FACET.md y sigue su proceso. Al terminar ejecuta `npx @zahidhm/facetui check` y corrige hasta que pase.\n";
    for (const f of ["AGENTS.md", "CLAUDE.md"]) {
      const fp = join(process.cwd(), f), cur = existsSync(fp) ? readFileSync(fp, "utf8") : "";
      if (!cur.includes("FACET.md")) write(fp, cur ? cur.trimEnd() + "\n\n" + nota : "# Instrucciones del proyecto\n\n" + nota);
    }
    const cr = join(process.cwd(), ".cursor/rules/facet.mdc");
    if (!existsSync(cr)) write(cr, "---\ndescription: Diseño con Facet\nalwaysApply: true\n---\n" + nota);
    let fontNote = `Instala las fuentes del tema: npm i ${fonts.join(" ")}`;
    if (!noInstall && existsSync(join(process.cwd(), "package.json")) && fonts.length) {
      try { execSync(`npm i ${fonts.join(" ")}`, { stdio: "ignore" }); fontNote = `Fuentes instaladas: ${fonts.join(", ")}`; } catch { /* sin red: queda el aviso */ }
    }
    const rel = dir.replace(/^src\//, "");
    console.log(`\nListo. Lee FACET.md antes de construir y, al terminar, ejecuta: npx @zahidhm/facetui check\n${fontNote}\n\nImporta el CSS y las fuentes, y activa el tema:\n  import "./${rel}/fonts.css";\n  import "./${rel}/facet.css";\n  <div class="fx-root" data-fx-theme="${id}">…</div>\n${react ? "" : "Sin React: usa las clases fx-* directamente (--react añade el helper cx.ts).\n"}Añade componentes con: facet add button card`);
  },
  add() {
    const { dir } = cfg();
    const want = args[0] === "all" ? Object.keys(reg.components) : args;
    if (!want.length) die("indica componentes: facet add button card (o `all`)");
    const seen = new Set(), visit = (n) => {
      const cap = n.replace(/(^|-)(\w)/g, (_, __, c) => c.toUpperCase());
      const k = reg.components[n] ? n : Object.keys(reg.components).find((x) => reg.components[x].files.some((f) => new RegExp(`export (?:function|const) ${cap}\\b`).test(f.content)));
      const c = reg.components[k] ?? die(`componente desconocido «${n}». Usa \`facet list\``);
      if (k !== n) n = k;
      if (seen.has(n)) return; seen.add(n); c.deps.forEach(visit);
      c.files.forEach((f) => write(join(process.cwd(), dir, f.path), f.content));
    };
    want.forEach(visit);
    const cx = join(process.cwd(), dir, "lib/cx.ts"); if (!existsSync(cx)) write(cx, reg.cx);
  },
  list() {
    console.log("Componentes:\n  " + Object.keys(reg.components).join("\n  ") + "\n\nTemas:\n  " + Object.entries(reg.themes).map(([k, v]) => `${k} (${v.scheme})`).join("\n  "));
  },
  theme() {
    const id = args[0] ?? die("uso: facetui theme <id>"); theme(id);
    const c = cfg(); writeFileSync(cfgPath, JSON.stringify({ ...c, theme: id }, null, 2) + "\n");
    console.log(`Tema por defecto: ${id}. Úsalo con data-fx-theme="${id}" (todos los temas ya están en facet.css).`);
  },
  export() {
    const [kind, id = "obsidian"] = args; const t = theme(id);
    if (kind === "antd") console.log(JSON.stringify(t.antd, null, 2));
    else if (kind === "shadcn") console.log(t.shadcn);
    else if (kind === "tailwind") console.log(reg.tailwind);
    else die("uso: facetui export <antd|shadcn|tailwind> [tema]");
  },
  suggest() {
    const text = args.join(" ") || die('uso: facetui suggest "app para leer libros y subrayar"');
    const r = suggest(text).slice(0, 3);
    if (!r.length) return console.log("Sin pistas claras. Ningún tema es el por defecto: elige el que mejor encaje con el uso y la luz del producto (o parte de uno y reescribe fuentes, color y formas); añade palabras sobre el uso: leer, reservar, contabilidad, chat…");
    r.forEach((p, i) => console.log(`${i + 1}. ${p.theme} — ${p.kind}\n   Tipografía: ${p.type}\n   Estructura: ${p.structure}\n   Evita: ${p.avoid}\n   (coincide con: ${p.hits.join(", ")})`));
    console.log(`\nUsa: facetui init --theme ${r[0].theme}`);
  },
  check() {
    const strict = args.includes("--strict"), json = args.includes("--json"), dir = args.find((a) => !a.startsWith("--")) ?? process.cwd();
    const r = check(dir, { strict });
    if (json) console.log(JSON.stringify(r, null, 2)); else printReport(r);
    process.exit(r.pass ? 0 : 1);
  },
  help() {
    console.log(`facetui — temas y componentes\n\n  init [--for "descripción"] [--theme id] [--react] [--no-install]   elige tema según el uso, copia facet.css, fuentes y FACET.md\n  suggest "descripción"                       propone tema, tipografía y estructura para tu producto\n  check [carpeta] [--strict] [--json]         detecta señales de diseño genérico (sale con 1 si hay errores)\n  add <componentes…|all>                     copia el código del componente (y sus dependencias)\n  list                                       componentes y temas\n  theme <id>                                 cambia el tema por defecto\n  export <antd|shadcn|tailwind> [tema]       imprime el adaptador para otro framework`);
  },
};
(commands[cmd] ?? commands.help)();
