import { useEffect, useId, useMemo, useRef, useState } from "react";
import { Alert, Badge, Button } from "@facet/react";
import { ArrowLeft, ArrowRight, Check, ChevronDown, Copy, Info, Menu, Search, TriangleAlert, X } from "lucide-react";
import { useCopy } from "../../lib/site";
import { useToasts } from "../kit";
import { PAGES, TAGS, type Block, type Page } from "./content";
import "./dossier.css";

const LANGS: Record<string, string> = { curl: "cURL", js: "Node.js", py: "Python", json: "JSON" };
const TONE = { GET: "ok", POST: "accent", DELETE: "bad" } as const;
const TAG_TONE: Record<string, "accent" | "ok" | "neutral" | "warn" | "bad"> = { Nuevo: "accent", Mejora: "ok", Corrección: "neutral", Obsoleto: "warn", Incompatible: "bad" };
const GROUPS = [...new Set(PAGES.map((p) => p.group))];
const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const text = (b: Block) => (b.k === "code" ? "" : b.k === "ep" ? `${b.path} ${b.d} ${b.params.map((p) => p[0] + " " + p[3]).join(" ")}` : b.k === "ver" ? b.items.map((i) => i[1]).join(" ") : b.x);
const first = (screen: string) => PAGES.find((p) => p.screen === screen)?.id ?? PAGES[0].id;

type Cx = { lang: string; setLang: (l: string) => void; copied: (t: string) => void };

function Code({ c, cx }: { c: Record<string, string>; cx: Cx }) {
  const { done, copy } = useCopy(), id = useId(), langs = Object.keys(c), cur = langs.includes(cx.lang) ? cx.lang : langs[0];
  return (
    <figure className="dc-code">
      <div className="dc-code__bar">
        <div role="tablist" aria-label="Lenguaje del ejemplo">{langs.map((l) => <button key={l} type="button" role="tab" aria-selected={l === cur} onClick={() => cx.setLang(l)}>{LANGS[l]}</button>)}</div>
        <button type="button" className="dc-copy" onClick={() => { copy(c[cur], id); cx.copied("Código copiado"); }}>{done === id ? <Check size={15} aria-hidden /> : <Copy size={15} aria-hidden />}<span>{done === id ? "Copiado" : "Copiar"}</span></button>
      </div>
      <pre tabIndex={0}><code>{c[cur]}</code></pre>
    </figure>
  );
}

function Blocks({ b, cx, tag }: { b: Block[]; cx: Cx; tag: string }) {
  const { done, copy } = useCopy();
  return <>{b.map((x, i) => {
    if (x.k === "p") return <p key={i}>{x.x}</p>;
    if (x.k === "note") return <Alert key={i} icon={<Info size={18} aria-hidden />} title="Nota">{x.x}</Alert>;
    if (x.k === "warn") return <Alert key={i} tone="warn" icon={<TriangleAlert size={18} aria-hidden />} title="Atención">{x.x}</Alert>;
    if (x.k === "code") return <Code key={i} c={x.c} cx={cx} />;
    if (x.k === "ver") return <ul key={i} className="dc-ver">{x.items.filter((t) => !tag || t[0] === tag).map((t, j) => <li key={j}><Badge tone={TAG_TONE[t[0]]}>{t[0]}</Badge><span>{t[1]}</span></li>)}</ul>;
    return (
      <div key={i} className="dc-ep">
        <div className="dc-ep__head"><Badge tone={TONE[x.m]} variant="solid">{x.m}</Badge><code>{x.path}</code>
          <button type="button" className="dc-copy" onClick={() => { copy(x.path, x.path); cx.copied("Ruta copiada"); }} aria-label={`Copiar ${x.path}`}>{done === x.path ? <Check size={15} aria-hidden /> : <Copy size={15} aria-hidden />}</button></div>
        <p>{x.d}</p>
        {x.params.length > 0 && <><h4>Parámetros</h4><ul className="dc-params">{x.params.map(([n, t, req, d]) => <li key={n}><code>{n}</code><span className="fx-muted">{t}</span>{req ? <Badge tone="warn">obligatorio</Badge> : <span className="fx-muted">opcional</span>}<p>{d}</p></li>)}</ul></>}
        <h4>Respuesta</h4><Code c={{ json: x.res }} cx={cx} />
        <h4>Ejemplo</h4><Code c={x.c} cx={cx} />
      </div>
    );
  })}</>;
}

export function Dossier({ section, onSection }: { section: string; onSection: (s: string) => void }) {
  const { push, view } = useToasts();
  const root = useRef<HTMLDivElement>(null), pend = useRef<string | null>(null);
  const [pid, setPid] = useState(() => first(section)), [lang, setLang] = useState("curl"), [menu, setMenu] = useState(false);
  const [closed, setClosed] = useState<string[]>([]), [q, setQ] = useState(""), [tag, setTag] = useState(""), [active, setActive] = useState("");
  const idx = PAGES.findIndex((p) => p.id === pid), page: Page = PAGES[idx];
  const secs = page.s.filter((s) => !tag || s.b.some((b) => b.k === "ver" && b.items.some((t) => t[0] === tag)));
  const cx: Cx = { lang, setLang, copied: push };

  useEffect(() => { if (PAGES.find((p) => p.id === pid)?.screen !== section) setPid(first(section)); }, [section]); // eslint-disable-line react-hooks/exhaustive-deps
  const open = (id: string, sec?: string) => {
    const p = PAGES.find((x) => x.id === id)!;
    pend.current = sec ? `dc-${id}-${sec}` : null; setPid(id); setMenu(false); setQ(""); setTag("");
    if (p.screen !== section) onSection(p.screen);
  };
  useEffect(() => {
    const frame = root.current?.closest(".fx-frame"), el = pend.current && document.getElementById(pend.current);
    pend.current = null; if (el) el.scrollIntoView({ block: "start" }); else frame?.scrollTo({ top: 0 });
  }, [pid]);
  useEffect(() => {
    const hs = [...(root.current?.querySelectorAll<HTMLElement>(".dc-h2") ?? [])]; setActive(hs[0]?.id ?? "");
    if (!hs.length) return;
    const vis = new Set<string>(), io = new IntersectionObserver((es) => {
      es.forEach((e) => (e.isIntersecting ? vis.add(e.target.id) : vis.delete(e.target.id)));
      const h = hs.find((x) => vis.has(x.id)); if (h) setActive(h.id);
    }, { root: root.current?.closest(".fx-frame"), rootMargin: "-80px 0px -65% 0px" });
    hs.forEach((h) => io.observe(h)); return () => io.disconnect();
  }, [pid, tag]);

  const hits = useMemo(() => {
    const n = norm(q.trim()); if (n.length < 2) return [];
    return PAGES.flatMap((p) => [
      ...(norm(p.title + " " + p.lead).includes(n) ? [{ k: p.id, p, sec: undefined as string | undefined, label: p.title, sub: p.group }] : []),
      ...p.s.filter((s) => norm(s.title + " " + s.b.map(text).join(" ")).includes(n)).map((s) => ({ k: p.id + s.id, p, sec: s.id as string | undefined, label: s.title, sub: `${p.group} › ${p.title}` })),
    ]).slice(0, 8);
  }, [q]);

  const prev = PAGES[idx - 1], next = PAGES[idx + 1];
  return (
    <div className="dc" ref={root}>
      <header className="dc-top">
        <button type="button" className="dc-menu" aria-label={menu ? "Cerrar navegación" : "Abrir navegación"} aria-expanded={menu} onClick={() => setMenu(!menu)}>{menu ? <X size={22} /> : <Menu size={22} />}</button>
        <button type="button" className="dc-brand" onClick={() => open("inicio-rapido")}>Cauce <span>Docs</span></button>
        <Badge>API v2.4</Badge>
        <div className="dc-search">
          <Search size={16} aria-hidden />
          <input type="search" className="fx-input" placeholder="Buscar en la documentación" aria-label="Buscar en la documentación" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === "Escape" && setQ("")} />
          {q.trim().length >= 2 && (
            <ul className="dc-hits" aria-label="Resultados">
              {hits.map((h) => <li key={h.k}><button type="button" onClick={() => open(h.p.id, h.sec)}><b>{h.label}</b><span>{h.sub}</span></button></li>)}
              {!hits.length && <li className="dc-hits__none">Sin resultados para «{q.trim()}». Prueba con «clave», «webhook» o «cliente».</li>}
            </ul>
          )}
        </div>
      </header>
      <div className="dc-body">
        <nav className="dc-side" aria-label="Documentación" data-open={menu}>
          {GROUPS.map((g) => {
            const off = closed.includes(g);
            return (
              <div key={g} className="dc-grp">
                <button type="button" aria-expanded={!off} onClick={() => setClosed(off ? closed.filter((x) => x !== g) : [...closed, g])}>{g}<ChevronDown size={15} aria-hidden /></button>
                {!off && <ul>{PAGES.filter((p) => p.group === g).map((p) => <li key={p.id}><button type="button" aria-current={p.id === pid ? "page" : undefined} onClick={() => open(p.id)}>{p.title}</button></li>)}</ul>}
              </div>
            );
          })}
        </nav>
        <main className="dc-main" data-hide={menu}>
          <article>
            <p className="dc-crumb">{page.group}</p>
            <h1 className="dc-h1">{page.title}</h1>
            <p className="dc-lead">{page.lead}</p>
            {page.screen === "cambios" && (
              <div className="dc-tags" role="group" aria-label="Filtrar por tipo de cambio">
                {["", ...TAGS].map((t) => <button key={t} type="button" aria-pressed={tag === t} onClick={() => setTag(t)}>{t || "Todos"}</button>)}
              </div>
            )}
            {secs.map((s) => <section key={s.id}><h2 className="dc-h2" id={`dc-${page.id}-${s.id}`}>{s.title}</h2><Blocks b={s.b} cx={cx} tag={tag} /></section>)}
            {!secs.length && <p className="dc-empty">Ninguna versión incluye cambios de tipo «{tag}».</p>}
          </article>
          <nav className="dc-pn" aria-label="Página anterior y siguiente">
            {prev ? <button type="button" onClick={() => open(prev.id)}><small><ArrowLeft size={14} aria-hidden /> Anterior</small>{prev.title}</button> : <span />}
            {next ? <button type="button" data-next onClick={() => open(next.id)}><small>Siguiente <ArrowRight size={14} aria-hidden /></small>{next.title}</button> : <span />}
          </nav>
          <footer className="dc-foot"><span className="fx-muted">¿Algo no está claro?</span><Button size="sm" variant="outline" onClick={() => push("Gracias, tomamos nota de tu comentario")}>Enviar comentario</Button></footer>
        </main>
        <aside className="dc-toc" aria-label="En esta página">
          <b>En esta página</b>
          <ul>{secs.map((s) => { const id = `dc-${page.id}-${s.id}`; return <li key={s.id}><button type="button" aria-current={active === id ? "location" : undefined} onClick={() => document.getElementById(id)?.scrollIntoView({ block: "start" })}>{s.title}</button></li>; })}</ul>
        </aside>
      </div>
      {view}
    </div>
  );
}
