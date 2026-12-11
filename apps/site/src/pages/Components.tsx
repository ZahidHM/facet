import { useEffect, useRef, useState, type ReactNode } from "react";
import { themes } from "@facet/core";
import { Button, Select, Theme, cx } from "@facet/react";
import { Check, Code2, LayoutGrid, Palette, RotateCw } from "lucide-react";
import { Code, PageHead } from "../sections/Shared";
import { GROUPS, GROUP_INFO, demos, slug } from "../lib/demos";
import { navigate, useRoute } from "../lib/site";

type Demo = (typeof demos)[number];
/** Nombre corto para el índice; si dos demos del tipo comparten nombre, se deja el título completo. */
const short = (d: Demo) => { const n = d.title.split(" · ")[0]; return demos.filter((x) => x.group === d.group && x.title.split(" · ")[0] === n).length > 1 ? d.title : n; };
/** Tipos cuyas demos van centradas en su lienzo (los de formulario y datos se leen mejor alineados a la izquierda). */
/** Solo las demos con animación propia tienen sentido de reiniciar. */
/** Demos demasiado anchas para ir de dos en dos al comparar temas. */
const WIDE = new Set(["kanban"]);
const MOVES = new Set(["Texto", "Efectos", "Fondos"]);
const CENTER = new Set(["Texto", "Efectos", "Pagos", "Navegación", "Feedback", "Gestos", "Objetos", "Acciones", "Formularios", "Editor"]);
const CENTER_IDS = new Set(["activity-feed", "avatar", "badge", "sortable-list", "chat-composer", "picker-wheel"]);
const centered = (d: { group: string; id: string }) => CENTER.has(d.group) || CENTER_IDS.has(d.id);

/** Monta la demo solo cuando está cerca de la pantalla: los fondos WebGL gastan un contexto cada uno y el navegador solo admite ~16. */
function Lazy({ min, children }: { min: number; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null), [on, set] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => set(e.isIntersecting), { rootMargin: "300px 0px" });
    io.observe(ref.current!); return () => io.disconnect();
  }, []);
  return <div ref={ref} style={{ minHeight: min, display: "grid" }}>{on && children}</div>;
}

/** Selector visual de tema: una muestra por tema (fondo, acento y "Aa") en lugar de una lista de texto. */
function ThemePick({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  const [open, setOpen] = useState(false), ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const away = (e: Event) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); }, esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", away); document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("pointerdown", away); document.removeEventListener("keydown", esc); };
  }, [open]);
  const all = value.length === themes.length;
  const flip = (id: string) => onChange(value.includes(id) ? value.filter((x) => x !== id) : [...value, id]);
  const label = all ? "Todos" : value.length === 1 ? themes.find((t) => t.id === value[0])!.name : value.length ? `${value.length} temas` : "Temas";
  const row = (k: string, on: boolean, fn: () => void, dot: ReactNode, name: string) => (
    <li key={k} role="option" aria-selected={on} tabIndex={0} onClick={fn} onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), fn())}>{dot}<span>{name}</span><Check size={15} aria-hidden /></li>
  );
  return (
    <div className="s-tp" ref={ref}>
      <button type="button" aria-haspopup="listbox" aria-expanded={open} aria-label="Ver en otros temas" data-on={value.length ? "" : undefined} onClick={() => setOpen(!open)}>
        <Palette size={16} aria-hidden /><span>{label}</span>
      </button>
      {open && (
        <ul className="s-tp__pop" role="listbox" aria-multiselectable="true">
          {row("all", all, () => onChange(all ? [] : themes.map((t) => t.id)), <LayoutGrid size={20} aria-hidden className="s-tp__grid" />, "Todos los temas")}
          {themes.map((t) => row(t.id, value.includes(t.id), () => flip(t.id), <i className="s-tp__dot" style={{ background: `linear-gradient(135deg, ${t.color.bg} 50%, ${t.color.accent} 50%)` }} />, t.name))}
        </ul>
      )}
    </div>
  );
}

function Article({ d }: { d: Demo }) {
  const [code, setCode] = useState(false), [tema, setTema] = useState<string[]>([]), [run, setRun] = useState(0), [keep, setKeep] = useState(0), body = useRef<HTMLDivElement>(null);
  const demo = () => (d.group === "Fondos" ? <Lazy min={340}><d.Demo key={run} /></Lazy> : <d.Demo key={run} />);
  return (
    <article id={d.id} className="s-demo">
      <header className="s-demo__head">
        <div><h3 className="fx-display s-h3">{d.title}</h3><p className="fx-muted">{d.desc}</p></div>
        <div className="s-demo__tools" role="group" aria-label="Vistas del componente">
          <button type="button" aria-pressed={code} onClick={() => { setKeep(code ? 0 : body.current?.offsetHeight ?? 0); setCode(!code); }}><Code2 size={16} aria-hidden /><span>Código</span></button>
          <ThemePick value={tema} onChange={(v) => { setTema(v); setCode(false); }} />
          {MOVES.has(d.group) && <button type="button" onClick={() => setRun(run + 1)} aria-label={`Recargar ${d.title.split(" · ")[0]}`}><RotateCw size={16} aria-hidden /></button>}
        </div>
      </header>
      <div ref={body} style={{ minHeight: code ? keep : undefined }}>
      {code ? <Code code={d.code} title={`${d.id}.tsx`} /> : tema.length ? (
        <div className={cx("s-demo__all", centered(d) && "s-demo__all--c", `s-demo__all--n${WIDE.has(d.id) ? 1 : Math.min(tema.length, 3)}`)}>
          {themes.filter((t) => tema.includes(t.id)).map((t) => <Theme key={t.id} id={t.id} className="s-demo__cell"><span className="fx-label s-demo__tn">{t.name}</span>{demo()}</Theme>)}
        </div>
      ) : (
        <div className={cx("s-demo__live", centered(d) && "s-demo__live--c")}>{demo()}</div>
      )}
      </div>
    </article>
  );
}

export function Components() {
  const [cur, setCur] = useState("");
  // el índice marca el componente que se está leyendo; en móvil, su chip se desplaza a la vista
  useEffect(() => {
    let q = 0;
    // línea de lectura al 40 % de la pantalla (no pegada al borde): el activo es el último que ya la cruzó; al llegar al final de la página, el último
    const upd = () => { q = 0; const all = [...document.querySelectorAll<HTMLElement>(".s-demo")]; let id = ""; for (const el of all) { if (el.getBoundingClientRect().top <= innerHeight * 0.4) id = el.id; else break; } if (all.length && scrollY + innerHeight >= document.documentElement.scrollHeight - 4) id = all[all.length - 1].id; setCur(id); };
    const on = () => { if (!q) q = requestAnimationFrame(upd); };
    upd(); addEventListener("scroll", on, { passive: true }); addEventListener("resize", on);
    return () => { cancelAnimationFrame(q); removeEventListener("scroll", on); removeEventListener("resize", on); };
  }, []);
  const { sub } = useRoute();
  const groups = GROUPS.map((g) => ({ g, items: demos.filter((d) => d.group === g) })).filter((x) => x.items.length);
  // se muestra un solo grupo a la vez: el del componente abierto (/componentes/tabs), el que indica la ruta (/componentes/texto) o el primero
  const active = demos.find((d) => d.id === sub)?.group ?? groups.find((x) => slug(x.g) === sub)?.g ?? groups[0].g;
  const items = groups.find((x) => x.g === active)!.items;
  const [q, setQ] = useState(""), [shut, setShut] = useState<string[]>([]);
  const term = slug(q.trim()), hit = (d: Demo) => !term || slug(d.title + " " + d.id + " " + d.desc).includes(term);
  // mantiene visible el componente actual DENTRO del índice, sin mover la página (scrollIntoView arrastraba todo)
  useEffect(() => {
    const t = document.querySelector<HTMLElement>(".s-tree"), a = t?.querySelector<HTMLElement>('a[aria-current="true"]'); if (!t || !a) return;
    const r = a.getBoundingClientRect(), tr = t.getBoundingClientRect();
    if (r.top < tr.top + 40 || r.bottom > tr.bottom - 40) t.scrollTop += r.top - tr.top - tr.height / 3;
  }, [cur, active]);
  return (
    <div className="s-wrap s-page s-wrap--wide">
      <PageHead title="Componentes">Cada componente en vivo, con su código. Elige un tipo en el índice, busca por nombre o compáralo en los nueve temas.</PageHead>
      <div className="s-pick">
        <Select aria-label="Tipo de componente" value={active} onChange={(e) => navigate(`/componentes/${slug(e.target.value)}`)}>
          {groups.map((x) => <option key={x.g} value={x.g}>{x.g} · {x.items.length}</option>)}
        </Select>
        <Select aria-label="Componente" value={items.some((d) => d.id === cur) ? cur : items[0].id} onChange={(e) => navigate(`/componentes/${e.target.value}`)}>
          {items.map((d) => <option key={d.id} value={d.id}>{short(d)}</option>)}
        </Select>
      </div>
      <div className="s-docs">
        <nav className="s-tree" aria-label="Índice de componentes">
          <input type="search" className="fx-input s-tree__q" placeholder="Buscar componente…" aria-label="Buscar componente" value={q} onChange={(e) => setQ(e.target.value)} />
          {groups.map((x) => {
            const list = x.items.filter(hit); if (!list.length) return null;
            const on = term ? true : x.g === active && !shut.includes(x.g);
            return (
              <section key={x.g} className="s-tree__g" data-active={x.g === active || undefined}>
                <h3>
                  <a href={`/componentes/${slug(x.g)}`} title={GROUP_INFO[x.g]} aria-current={x.g === active ? "page" : undefined} aria-expanded={on}
                    onClick={(e) => { if (x.g === active && !term) { e.preventDefault(); setShut(on ? [...shut, x.g] : shut.filter((s) => s !== x.g)); } else setShut(shut.filter((s) => s !== x.g)); }}>
                    <span>{x.g}</span><small>{list.length}</small>
                  </a>
                </h3>
                {on && <><ul>{list.map((d) => <li key={d.id}><a href={`/componentes/${d.id}`} aria-current={cur === d.id ? "true" : undefined}>{short(d)}</a></li>)}</ul></>}
              </section>
            );
          })}
          {term && !demos.some(hit) && <p className="s-tree__none">Nada coincide con «{q}».</p>}
        </nav>
        <div className="s-docs__main">
          <section aria-labelledby={`g-${slug(active)}`}>
            <h2 id={`g-${slug(active)}`} className="s-group">{active}</h2>
            {items.map((d) => <Article key={d.id} d={d} />)}
          </section>
        </div>
      </div>
    </div>
  );
}
