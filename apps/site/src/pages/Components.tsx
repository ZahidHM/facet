import type { ComponentType } from "react";
import { useSite } from "../lib/site";
import { Code, SectionHead, ThemePills } from "../sections/Shared";

type Meta = { title: string; group: string; desc: string };
const mods = import.meta.glob<{ default: ComponentType; meta: Meta }>("../demos/*.tsx", { eager: true });
const raws = import.meta.glob<string>("../demos/*.tsx", { eager: true, query: "?raw", import: "default" });

const ORDER = ["Acciones", "Contenedores", "Formularios", "Datos", "Navegación", "Feedback", "Especiales"];
const demos = Object.entries(mods).map(([path, m]) => ({
  id: path.split("/").pop()!.replace(".tsx", ""), ...m.meta, Demo: m.default,
  code: raws[path].replace(/^export const meta = .*\n/, "").trim(),
}));
const slug = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export function Components() {
  const { theme, setTheme } = useSite();
  const groups = ORDER.map((g) => ({ g, items: demos.filter((d) => d.group === g) })).filter((x) => x.items.length);
  return (
    <div className="s-wrap s-docs">
      <aside className="s-index" aria-label="Índice de componentes">
        {groups.map(({ g, items }) => (
          <div key={g}><span className="fx-label">{g}</span>{items.map((d) => <a key={d.id} href={`#/components/${d.id}`}>{d.title}</a>)}</div>
        ))}
      </aside>
      <div className="s-docs__main">
        <SectionHead eyebrow="Componentes" title={<>{demos.length} demos en vivo, <span className="fx-gradient-text">cada variante</span></>}>Todo lo que ves cambia de aspecto con la plantilla. Elige una y recorre la página.</SectionHead>
        <div className="s-sticky"><ThemePills value={theme} onChange={setTheme} /></div>
        {groups.map(({ g, items }) => (
          <section key={g} aria-labelledby={`g-${slug(g)}`}>
            <h3 id={`g-${slug(g)}`} className="fx-label s-group">{g}</h3>
            {items.map(({ id, title, desc, Demo, code }) => (
              <article key={id} id={id} className="s-demo">
                <header><h4 className="fx-display fx-h3">{title}</h4><p className="fx-muted">{desc}</p></header>
                <div className="s-demo__live"><Demo /></div>
                <details className="s-demo__code"><summary>Ver código</summary><Code code={code} title={`${id}.tsx`} /></details>
              </article>
            ))}
          </section>
        ))}
      </div>
    </div>
  );
}
