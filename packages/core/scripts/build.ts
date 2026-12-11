// Genera dist/: facet.css (temas + componentes), themes.css, tailwind.css y shadcn/<id>.css
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { themes } from "../src/themes.ts";
import { shadcnCss, tailwindCss, themesCss } from "../src/adapters.ts";

const dist = new URL("../dist/", import.meta.url);
mkdirSync(new URL("shadcn/", dist), { recursive: true });
const comps = ["components", "text", "backgrounds", "effects", "shell", "motion", ...readdirSync(new URL("../src/", import.meta.url)).filter((f) => /^kit-.+\.css$/.test(f)).map((f) => f.slice(0, -4)).sort()].map((n) => readFileSync(new URL(`../src/${n}.css`, import.meta.url), "utf8")).join("\n");
const tcss = themesCss(themes);
writeFileSync(new URL("themes.css", dist), tcss);
writeFileSync(new URL("facet.css", dist), `/* Facet — temas + componentes */\n${tcss}\n${comps}`);
writeFileSync(new URL("tailwind.css", dist), tailwindCss());
for (const t of themes) writeFileSync(new URL(`shadcn/${t.id}.css`, dist), shadcnCss(t));
console.log(`core: ${themes.length} temas → dist/`);
