// Empaqueta en registry.json: componentes (código fuente real), CSS y adaptadores, para que la CLI funcione sin el monorepo.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { themes } from "../../core/src/themes.ts";
import { antdTheme } from "../../core/src/adapters.ts";
import { aiGuide } from "../../core/src/guide.ts";
import { profiles } from "../../core/src/profiles.ts";
import { themeFonts } from "../../core/src/fonts.ts";

const rd = (p: string) => readFileSync(new URL(p, import.meta.url), "utf8");
const dir = new URL("../../react/src/components/", import.meta.url);
const components: Record<string, { files: { path: string; content: string }[]; deps: string[] }> = {};
for (const f of readdirSync(dir).filter((x) => /\.tsx?$/.test(x))) {
  const src = readFileSync(new URL(f, dir), "utf8"), name = f.replace(/\.tsx?$/, "");
  const deps = [...src.matchAll(/from "\.\/([a-z-]+)"/g)].map((m) => m[1]);
  components[name] = { files: [{ path: `components/${f}`, content: src }], deps };
}
const dist = (p: string) => rd(`../../core/dist/${p}`);
const out = {
  version: "0.1.0",
  css: dist("facet.css"), tailwind: dist("tailwind.css"), cx: rd("../../react/src/lib/cx.ts"),
  guide: aiGuide("{{theme}}"), profiles,
  components,
  themes: Object.fromEntries(themes.map((t) => [t.id, { name: t.name, scheme: t.scheme, fonts: themeFonts(t), antd: antdTheme(t), shadcn: dist(`shadcn/${t.id}.css`) }])),
};
writeFileSync(new URL("../registry.json", import.meta.url), JSON.stringify(out));
console.log(`registry: ${Object.keys(components).length} componentes, ${themes.length} temas`);
