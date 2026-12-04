import { useEffect, useState } from "react";
import { themes } from "@facet/core";
import { Button, Theme } from "@facet/react";
import { Code, PageHead } from "../sections/Shared";
import { GROUPS, demos, slug } from "../lib/demos";

type Demo = (typeof demos)[number];

function Article({ d }: { d: Demo }) {
  const [view, setView] = useState<"" | "code" | "all">("");
  const toggle = (v: "code" | "all") => setView(view === v ? "" : v);
  return (
    <article id={d.id} className="s-demo">
      <header><h3 className="fx-display s-h3">{d.title}</h3><p className="fx-muted">{d.desc}</p></header>
      <div className="s-demo__live"><d.Demo /></div>
      <div className="s-demo__bar">
        <Button size="sm" variant={view === "code" ? "soft" : "ghost"} aria-expanded={view === "code"} onClick={() => toggle("code")}>Código</Button>
        <Button size="sm" variant={view === "all" ? "soft" : "ghost"} aria-expanded={view === "all"} onClick={() => toggle("all")}>Verlo en los 9 temas</Button>
      </div>
      {view === "code" && <Code code={d.code} title={`${d.id}.tsx`} />}
      {view === "all" && (
        <div className="s-demo__all">
          {themes.map((t) => <Theme key={t.id} id={t.id} className="s-demo__cell"><span className="fx-label">{t.name}</span><d.Demo /></Theme>)}
        </div>
      )}
    </article>
  );
}

export function Components() {
  const [cur, setCur] = useState("");
  // el índice marca el componente que se está leyendo; en móvil, su chip se desplaza a la vista
  useEffect(() => {
    let q = 0;
    const upd = () => { q = 0; let id = ""; for (const el of document.querySelectorAll<HTMLElement>(".s-demo")) { if (el.getBoundingClientRect().top <= 170) id = el.id; else break; } setCur(id); };
    const on = () => { if (!q) q = requestAnimationFrame(upd); };
    upd(); addEventListener("scroll", on, { passive: true }); addEventListener("resize", on);
    return () => { cancelAnimationFrame(q); removeEventListener("scroll", on); removeEventListener("resize", on); };
  }, []);
  useEffect(() => { const a = document.querySelector<HTMLElement>('.s-index a[aria-current="true"]'), n = a?.closest(".s-index") as HTMLElement | null; if (a && n && n.scrollWidth > n.clientWidth) n.scrollTo({ left: a.offsetLeft - n.clientWidth / 2 + a.offsetWidth / 2, behavior: "smooth" }); }, [cur]);
  const groups = GROUPS.map((g) => ({ g, items: demos.filter((d) => d.group === g) })).filter((x) => x.items.length);
  return (
    <div className="s-wrap s-docs s-page">
      <nav className="s-index" aria-label="Índice de componentes">
        {groups.map(({ g, items }) => (
          <div key={g}><span className="fx-label">{g}</span>{items.map((d) => <a key={d.id} href={`#/componentes/${d.id}`} aria-current={cur === d.id ? "true" : undefined}>{d.title}</a>)}</div>
        ))}
      </nav>
      <div className="s-docs__main">
        <PageHead title="Componentes">{demos.length} demos en vivo con su código. Cambia el tema con la isla inferior, o compara cada demo en los nueve temas a la vez.</PageHead>
        {groups.map(({ g, items }) => (
          <section key={g} aria-labelledby={`g-${slug(g)}`}>
            <h2 id={`g-${slug(g)}`} className="s-group">{g}</h2>
            {items.map((d) => <Article key={d.id} d={d} />)}
          </section>
        ))}
      </div>
    </div>
  );
}
