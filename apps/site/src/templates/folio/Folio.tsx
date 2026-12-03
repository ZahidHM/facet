import { useEffect, useRef, useState } from "react";
import { Alert, Button, Field, Input, Select, Textarea } from "@facet/react";
import { ArrowDownRight, ArrowLeft, ArrowRight, Check, CheckCircle2, Copy, Menu, X } from "lucide-react";
import { useCopy } from "../../lib/site";
import { useToasts } from "../kit";
import { Art, DISCS, PROJECTS, type Disc, type Project } from "./art";
import "./folio.css";

const NAV = [["portada", "Portada"], ["proyectos", "Proyectos"], ["contacto", "Contacto"]] as const;
const MAIL = "hola@tallernove.studio";
const PRINCIPLES = [["Menos, pero dicho con precisión", "Quitamos hasta que lo que queda no se pueda quitar. Lo que sobra casi siempre es miedo."], ["El detalle es el argumento", "Una cuadrícula bien resuelta convence más que cualquier presentación."], ["Hecho para usarse", "Entregamos sistemas que tu equipo puede aplicar sin nosotros al lado."]];
const num = (i: number) => String(i + 1).padStart(2, "0");

function Tile({ p, onOpen }: { p: Project; onOpen: (id: string) => void }) {
  return (
    <li className="fo-cell">
      <button type="button" className="fo-tile" onClick={() => onOpen(p.id)} aria-label={`Abrir el caso ${p.name}`}>
        <span className="fo-art"><Art id={p.id} /></span>
        <span className="fo-cap"><i>{num(PROJECTS.indexOf(p))}</i><b>{p.name}</b><em>{p.disc} · {p.year}</em></span>
      </button>
    </li>
  );
}

function Portada({ go, open, pick }: { go: (s: string) => void; open: (id: string) => void; pick: (d: Disc | "") => void }) {
  return (
    <>
      <section className="fo-hero">
        <p className="fo-eyebrow"><i className="fo-pulse" aria-hidden /> Disponibles desde enero de 2027</p>
        <h1 className="fo-mega">Diseñamos marcas y productos que parecen inevitables.</h1>
        <div className="fo-hero__row"><p className="fo-lead">Taller Nove es un estudio independiente de seis personas. Trabajamos con equipos que quieren menos ruido y más criterio.</p>
          <Button size="lg" onClick={() => go("proyectos")}>Ver proyectos <ArrowDownRight size={18} aria-hidden /></Button></div>
      </section>
      <section className="fo-sec fo-manifest" aria-labelledby="fo-m">
        <h2 id="fo-m" className="fo-label">Manifiesto</h2>
        <p className="fo-big">Creemos que el buen diseño se nota menos de lo que se siente. No hacemos más cosas: hacemos las correctas, y las hacemos bien.</p>
        <ol className="fo-pr">{PRINCIPLES.map(([t, d], i) => <li key={t}><i>{num(i)}</i><b>{t}</b><p>{d}</p></li>)}</ol>
      </section>
      <section className="fo-sec" aria-labelledby="fo-s">
        <h2 id="fo-s" className="fo-label">Trabajo selecto</h2>
        <ol className="fo-grid">{PROJECTS.slice(0, 3).map((p) => <Tile key={p.id} p={p} onOpen={open} />)}<li className="fo-note"><p className="fo-big">Seis casos recientes, cuatro disciplinas.</p><button type="button" className="fo-link" onClick={() => { pick(""); go("proyectos"); }}>Ver todos los proyectos <ArrowRight size={16} aria-hidden /></button></li></ol>
      </section>
      <section className="fo-sec" aria-labelledby="fo-d">
        <h2 id="fo-d" className="fo-label">Disciplinas</h2>
        <ul className="fo-disc">{DISCS.map((d) => <li key={d}><button type="button" onClick={() => { pick(d); go("proyectos"); }}><span>{d}</span><em>{PROJECTS.filter((p) => p.disc === d).length === 1 ? "1 caso" : `${PROJECTS.filter((p) => p.disc === d).length} casos`}</em><ArrowRight size={22} aria-hidden /></button></li>)}</ul>
      </section>
      <section className="fo-sec fo-cta"><h2 className="fo-mega fo-mega--s">¿Tienes un brief en mente?</h2><Button size="lg" onClick={() => go("contacto")}>Cuéntanoslo <ArrowRight size={18} aria-hidden /></Button></section>
    </>
  );
}

function Proyectos({ disc, pick, open }: { disc: Disc | ""; pick: (d: Disc | "") => void; open: (id: string) => void }) {
  const list = PROJECTS.filter((p) => !disc || p.disc === disc);
  return (
    <>
      <section className="fo-hero fo-hero--s"><h1 className="fo-mega">Proyectos</h1><p className="fo-lead">Seis casos recientes de identidad, producto, web y editorial.</p></section>
      <div className="fo-filter" role="group" aria-label="Filtrar por disciplina">
        {(["", ...DISCS] as const).map((d) => <button key={d} type="button" aria-pressed={disc === d} onClick={() => pick(d)}>{d || "Todos"}<i>{d ? PROJECTS.filter((p) => p.disc === d).length : PROJECTS.length}</i></button>)}
      </div>
      {list.length ? <ol className="fo-grid fo-grid--all" aria-live="polite">{list.map((p) => <Tile key={p.id} p={p} onOpen={open} />)}</ol> : <p className="fo-none">No hay casos en esta disciplina todavía.</p>}
    </>
  );
}

function Caso({ id, open, close }: { id: string; open: (id: string) => void; close: () => void }) {
  const i = PROJECTS.findIndex((p) => p.id === id), p = PROJECTS[i], next = PROJECTS[(i + 1) % PROJECTS.length];
  useEffect(() => { const k = (e: KeyboardEvent) => e.key === "Escape" && close(); document.addEventListener("keydown", k); return () => document.removeEventListener("keydown", k); }, [close]);
  return (
    <div className="fo-case">
      <header className="fo-bar"><button type="button" className="fo-link" onClick={close}><ArrowLeft size={18} aria-hidden /> Proyectos</button><span className="fo-bar__n">{num(i)} / {num(PROJECTS.length - 1)}</span><button type="button" className="fo-icon" aria-label="Cerrar caso" onClick={close}><X size={22} /></button></header>
      <article>
        <div className="fo-case__hero"><Art id={p.id} /></div>
        <div className="fo-case__body">
          <p className="fo-eyebrow">{p.disc} · {p.year}</p>
          <h1 className="fo-mega">{p.name}</h1>
          <p className="fo-big">{p.line}</p>
          <dl className="fo-meta"><div><dt>Cliente</dt><dd>{p.client}</dd></div><div><dt>Año</dt><dd>{p.year}</dd></div><div><dt>Servicios</dt><dd>{p.services.join(", ")}</dd></div></dl>
          <div className="fo-prose">{p.text.map((t) => <p key={t}>{t}</p>)}</div>
        </div>
        <div className="fo-detail"><div><Art id={p.id} z={1} /></div><div><Art id={p.id} z={2} /></div></div>
        <ul className="fo-res">{p.results.map(([n, l]) => <li key={l}><b>{n}</b><span>{l}</span></li>)}</ul>
      </article>
      <button type="button" className="fo-next" onClick={() => open(next.id)}>
        <span className="fo-eyebrow">Siguiente caso</span><span className="fo-mega fo-mega--s">{next.name} <ArrowRight size={40} aria-hidden /></span><span className="fo-next__art"><Art id={next.id} /></span>
      </button>
    </div>
  );
}

function Contacto({ toast }: { toast: (t: string) => void }) {
  const { done, copy } = useCopy();
  const [v, setV] = useState({ name: "", email: "", budget: "", msg: "" }), [kinds, setKinds] = useState<Disc[]>([]), [e, setE] = useState<Record<string, string>>({}), [sent, setSent] = useState(false);
  const submit = () => {
    const x: Record<string, string> = {};
    if (v.name.trim().length < 3) x.name = "Escribe tu nombre.";
    if (!/^\S+@\S+\.\S+$/.test(v.email)) x.email = "Escribe un correo válido (nombre@dominio.com).";
    if (!kinds.length) x.kinds = "Elige al menos un tipo de proyecto.";
    if (!v.budget) x.budget = "Elige un rango de presupuesto.";
    if (v.msg.trim().length < 20) x.msg = "Cuéntanos un poco más (mínimo 20 caracteres).";
    setE(x); if (!Object.keys(x).length) { setSent(true); toast("Brief enviado"); }
  };
  return (
    <section className="fo-sec fo-contact">
      <div className="fo-contact__t">
        <h1 className="fo-mega">Cuéntanos tu brief.</h1>
        <p className="fo-lead">Respondemos en dos días hábiles con preguntas, no con una cotización genérica.</p>
        <button type="button" className="fo-mail" onClick={() => { copy(MAIL); toast("Correo copiado"); }}>{MAIL} {done === MAIL ? <Check size={16} aria-hidden /> : <Copy size={16} aria-hidden />}<span className="fo-sr">Copiar correo</span></button>
        <p className="fo-muted">Ciudad de México y remoto · Lunes a viernes, 10:00 a 18:00</p>
      </div>
      {sent ? (
        <div className="fo-done"><Alert tone="ok" icon={<CheckCircle2 size={18} />} title={`Gracias, ${v.name.trim().split(" ")[0]}`}>Recibimos tu brief sobre {kinds.join(" y ").toLowerCase()} y te escribiremos a {v.email}.</Alert>
          <Button variant="outline" onClick={() => { setSent(false); setV({ name: "", email: "", budget: "", msg: "" }); setKinds([]); }}>Enviar otro brief</Button></div>
      ) : (
        <form className="fo-form" noValidate onSubmit={(ev) => { ev.preventDefault(); submit(); }}>
          <Field label="Nombre" error={e.name}>{(id) => <Input id={id} value={v.name} invalid={!!e.name} autoComplete="name" onChange={(ev) => setV({ ...v, name: ev.target.value })} />}</Field>
          <Field label="Correo" error={e.email}>{(id) => <Input id={id} type="email" value={v.email} invalid={!!e.email} autoComplete="email" onChange={(ev) => setV({ ...v, email: ev.target.value })} />}</Field>
          <fieldset className="fo-kinds"><legend>¿Qué necesitas?</legend>
            <div>{DISCS.map((d) => <button key={d} type="button" aria-pressed={kinds.includes(d)} onClick={() => setKinds(kinds.includes(d) ? kinds.filter((k) => k !== d) : [...kinds, d])}>{d}</button>)}</div>
            {e.kinds && <span className="fx-field__err" role="alert">{e.kinds}</span>}</fieldset>
          <Field label="Presupuesto" error={e.budget}>{(id) => <Select id={id} value={v.budget} onChange={(ev) => setV({ ...v, budget: ev.target.value })}><option value="">Elige un rango</option><option>Menos de 10 000 USD</option><option>10 000 a 30 000 USD</option><option>Más de 30 000 USD</option></Select>}</Field>
          <Field label="Cuéntanos el proyecto" error={e.msg}>{(id) => <Textarea id={id} rows={5} value={v.msg} onChange={(ev) => setV({ ...v, msg: ev.target.value })} />}</Field>
          <Button type="submit" size="lg">Enviar brief <ArrowRight size={18} aria-hidden /></Button>
        </form>
      )}
    </section>
  );
}

export function Folio({ section, onSection }: { section: string; onSection: (s: string) => void }) {
  const { push, view } = useToasts();
  const root = useRef<HTMLDivElement>(null);
  const [menu, setMenu] = useState(false), [caso, setCaso] = useState<string | null>(null), [disc, setDisc] = useState<Disc | "">("");
  const cur = NAV.find((n) => n[0] === section)?.[0] ?? "portada";
  useEffect(() => { setCaso(null); setMenu(false); }, [section]);
  useEffect(() => { root.current?.closest(".fx-frame")?.scrollTo({ top: 0 }); }, [section, caso, menu]);
  const go = (s: string) => { setMenu(false); setCaso(null); onSection(s); };

  return (
    <div className="fo" ref={root}>
      {caso ? <Caso id={caso} open={setCaso} close={() => setCaso(null)} /> : <>
      <header className="fo-bar">
        <button type="button" className="fo-brand" onClick={() => go("portada")}>Taller Nove</button>
        <nav className="fo-nav" aria-label="Principal">{NAV.map(([id, l]) => <button key={id} type="button" aria-current={id === cur ? "page" : undefined} onClick={() => go(id)}>{l}</button>)}</nav>
        <button type="button" className="fo-icon fo-burger" aria-label={menu ? "Cerrar menú" : "Abrir menú"} aria-expanded={menu} onClick={() => setMenu(!menu)}>{menu ? <X size={24} /> : <Menu size={24} />}</button>
      </header>
      {menu ? (
        <nav className="fo-menu" aria-label="Menú">
          {NAV.map(([id, l], i) => <button key={id} type="button" aria-current={id === cur ? "page" : undefined} onClick={() => go(id)}><i>{num(i)}</i>{l}</button>)}
          <p className="fo-muted">{MAIL}</p>
        </nav>
      ) : (
        <main className="fo-main">
          {cur === "portada" && <Portada go={go} open={setCaso} pick={setDisc} />}
          {cur === "proyectos" && <Proyectos disc={disc} pick={setDisc} open={setCaso} />}
          {cur === "contacto" && <Contacto toast={push} />}
        </main>
      )}
      <footer className="fo-foot"><b>Taller Nove</b><span className="fo-muted">© 2026 · Estudio de ejemplo de la plantilla</span></footer></>}
      {view}
    </div>
  );
}
