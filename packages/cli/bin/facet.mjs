#!/usr/bin/env node
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

const reg = JSON.parse(readFileSync(new URL("../registry.json", import.meta.url), "utf8"));
const [cmd = "help", ...args] = process.argv.slice(2);
const flag = (n, d) => { const i = args.indexOf(`--${n}`); return i >= 0 ? args.splice(i, 2)[1] : d; };
const cfgPath = join(process.cwd(), "facet.json");
const write = (p, c) => { mkdirSync(dirname(p), { recursive: true }); writeFileSync(p, c); console.log("  +", p.replace(process.cwd(), ".").replaceAll("\\", "/")); };
const die = (m) => { console.error(`facet: ${m}`); process.exit(1); };
const cfg = () => existsSync(cfgPath) ? JSON.parse(readFileSync(cfgPath, "utf8")) : die("falta facet.json — ejecuta `facet init` primero");
const theme = (id) => reg.themes[id] ?? die(`tema desconocido «${id}». Disponibles: ${Object.keys(reg.themes).join(", ")}`);

const commands = {
  init() {
    const dir = flag("dir", "src/facet"), id = flag("theme", "aurora");
    theme(id);
    write(cfgPath, JSON.stringify({ dir, theme: id }, null, 2) + "\n");
    write(join(process.cwd(), dir, "facet.css"), reg.css);
    write(join(process.cwd(), dir, "lib/cx.ts"), reg.cx);
    console.log(`\nListo. Importa el CSS y activa un tema:\n  import "./${dir.replace(/^src\//, "")}/facet.css";\n  <div className="fx-root" data-fx-theme="${id}">…</div>\nAñade componentes con: facet add button card`);
  },
  add() {
    const { dir } = cfg();
    const want = args[0] === "all" ? Object.keys(reg.components) : args;
    if (!want.length) die("indica componentes: facet add button card (o `all`)");
    const seen = new Set(), visit = (n) => {
      const c = reg.components[n] ?? die(`componente desconocido «${n}». Usa \`facet list\``);
      if (seen.has(n)) return; seen.add(n); c.deps.forEach(visit);
      c.files.forEach((f) => write(join(process.cwd(), dir, f.path), f.content));
    };
    want.forEach(visit);
  },
  list() {
    console.log("Componentes:\n  " + Object.keys(reg.components).join("\n  ") + "\n\nTemas:\n  " + Object.entries(reg.themes).map(([k, v]) => `${k} (${v.scheme})`).join("\n  "));
  },
  theme() {
    const id = args[0] ?? die("uso: facet theme <id>"); theme(id);
    const c = cfg(); writeFileSync(cfgPath, JSON.stringify({ ...c, theme: id }, null, 2) + "\n");
    console.log(`Tema por defecto: ${id}. Úsalo con data-fx-theme="${id}" (todos los temas ya están en facet.css).`);
  },
  export() {
    const [kind, id = "aurora"] = args; const t = theme(id);
    if (kind === "antd") console.log(JSON.stringify(t.antd, null, 2));
    else if (kind === "shadcn") console.log(t.shadcn);
    else if (kind === "tailwind") console.log(reg.tailwind);
    else die("uso: facet export <antd|shadcn|tailwind> [tema]");
  },
  help() {
    console.log(`facet — temas y componentes premium\n\n  init [--dir src/facet] [--theme aurora]   copia facet.css (9 temas) y crea facet.json\n  add <componentes…|all>                     copia el código del componente (y sus dependencias)\n  list                                       componentes y temas\n  theme <id>                                 cambia el tema por defecto\n  export <antd|shadcn|tailwind> [tema]       imprime el adaptador para otro framework`);
  },
};
(commands[cmd] ?? commands.help)();
