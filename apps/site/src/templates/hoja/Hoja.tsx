import { useEffect, useMemo, useRef, useState } from "react";
import { Avatar, BarChart, Button, Donut, Field, Input, Modal, Select } from "@facet/react";
import { ChevronDown, Download, LayoutGrid, PieChart, Plus, Search, Table2, Trash2 } from "lucide-react";
import { download, toCsv, useToasts } from "../kit";
import "./hoja.css";

type St = "idea" | "curso" | "revision" | "hecho";
type Row = { id: string; name: string; st: St; who: string; due: string; p: number };
const STS: { id: St; l: string }[] = [{ id: "idea", l: "Idea" }, { id: "curso", l: "En curso" }, { id: "revision", l: "En revisión" }, { id: "hecho", l: "Hecho" }];
const PEOPLE = ["Ana Ruiz", "Luis Mora", "Sofía Paz", "Iván Cruz"], TODAY = "2026-11-25";
const r = (id: string, name: string, st: St, who: string, due: string, p: number): Row => ({ id, name, st, who, due, p });
const SEED: Row[] = [
  r("r1", "Pagos con Bizum", "curso", "Ana Ruiz", "2026-12-04", 60), r("r2", "Modo oscuro en la app", "revision", "Sofía Paz", "2026-11-27", 90), r("r3", "Informe mensual por correo", "idea", "Luis Mora", "2027-01-15", 0),
  r("r4", "Onboarding en tres pasos", "hecho", "Ana Ruiz", "2026-11-12", 100), r("r5", "Búsqueda con filtros guardados", "curso", "Iván Cruz", "2026-12-10", 40), r("r6", "Exportación a PDF", "revision", "Luis Mora", "2026-11-20", 85),
  r("r7", "Notificaciones push", "idea", "Sofía Paz", "2027-01-30", 0), r("r8", "Panel de facturación", "curso", "Luis Mora", "2026-12-18", 25), r("r9", "Accesibilidad AA en formularios", "hecho", "Sofía Paz", "2026-11-05", 100),
  r("r10", "Atajos de teclado", "idea", "Iván Cruz", "2027-02-12", 0), r("r11", "Migración a la nueva API", "curso", "Iván Cruz", "2026-12-22", 50), r("r12", "Centro de ayuda integrado", "idea", "Ana Ruiz", "2027-01-08", 0),
  r("r13", "Importar clientes desde CSV", "hecho", "Luis Mora", "2026-11-18", 100), r("r14", "Reportes programados", "revision", "Ana Ruiz", "2026-12-01", 75),
];
const NAV = [["tabla", "Tabla", Table2], ["galeria", "Galería", LayoutGrid], ["resumen", "Resumen", PieChart]] as const;
const SORTS: Record<string, string> = { manual: "Orden manual", "name+": "Nombre A–Z", "name-": "Nombre Z–A", "due+": "Fecha: próximas", "due-": "Fecha: lejanas", "p-": "Progreso: mayor", "p+": "Progreso: menor" };
const fmt = (d: string) => new Date(`${d}T00:00:00Z`).toLocaleDateString("es", { day: "numeric", month: "short", timeZone: "UTC" });
const late = (x: Row) => x.st !== "hecho" && x.due < TODAY;
const label = (s: St) => STS.find((x) => x.id === s)!.l;

/** Hoja: base de datos tipo hoja. Pestañas de vista bajo el título (tabla · galería · resumen) sobre un único estado compartido; en móvil, tarjetas y hoja inferior. */
export function Hoja({ section, onSection }: { section: string; onSection: (s: string) => void }) {
  const { push, view } = useToasts();
  const [rows, setRows] = useState(SEED), [q, setQ] = useState(""), [who, setWho] = useState("all"), [sf, setSf] = useState<"all" | St>("all"), [sort, setSort] = useState("manual");
  const [shut, setShut] = useState<St[]>([]), [ed, setEd] = useState<Row | null>(null), [isNew, setIsNew] = useState(false), [err, setErr] = useState(""), [focus, setFocus] = useState("");
  const root = useRef<HTMLDivElement>(null), cur = NAV.find((n) => n[0] === section) ?? NAV[0];
  const shown = useMemo(() => {
    const f = rows.filter((x) => (who === "all" || x.who === who) && (sf === "all" || x.st === sf) && x.name.toLowerCase().includes(q.trim().toLowerCase()));
    if (sort === "manual") return f;
    const k = sort.slice(0, -1), dir = sort.endsWith("+") ? 1 : -1;
    return [...f].sort((a, b) => (k === "name" ? a.name.localeCompare(b.name, "es") : k === "due" ? a.due.localeCompare(b.due) : a.p - b.p) * dir);
  }, [rows, q, who, sf, sort]);
  useEffect(() => { if (focus) { root.current?.querySelector<HTMLInputElement>(`[data-row="${focus}"] .hj-name`)?.select(); setFocus(""); } }, [focus]);
  const set = (id: string, f: Partial<Row>) => setRows((rs) => rs.map((x) => {
    if (x.id !== id) return x; const n = { ...x, ...f };
    if (f.p === 100) n.st = "hecho"; else if (f.st === "hecho") n.p = 100; else if (f.p !== undefined && x.st === "hecho") n.st = "curso";
    return n;
  }));
  const add = (st: St) => {
    const n = r(`r${Date.now()}`, "", st, PEOPLE[0], TODAY, st === "hecho" ? 100 : 0);
    if ((root.current?.offsetWidth ?? 999) <= 680) { setIsNew(true); setErr(""); return setEd(n); }
    setRows([{ ...n, name: "Sin título" }, ...rows]); setShut(shut.filter((s) => s !== st)); setFocus(n.id); push("Fila añadida");
  };
  const save = () => {
    if (!ed) return; if (ed.name.trim().length < 2) return setErr("El nombre necesita al menos 2 letras.");
    const n = { ...ed, name: ed.name.trim() }; if (isNew) setRows([n, ...rows]); else set(n.id, n); push(isNew ? "Fila añadida" : "Cambios guardados"); setEd(null);
  };
  const csv = () => { download("hoja.csv", toCsv([["Nombre", "Estado", "Responsable", "Fecha", "Progreso %"], ...shown.map((x) => [x.name, label(x.st), x.who, x.due, x.p])])); push("hoja.csv descargado"); };
  const open = (x: Row) => { setIsNew(false); setErr(""); setEd(x); };
  const del = (x: Row) => { setRows(rows.filter((y) => y.id !== x.id)); push(`«${x.name}» eliminada`); };
  const filtered = who !== "all" || sf !== "all" || q !== "";
  return (
    <div className="hj" ref={root}>
      <header className="hj-head">
        <div><h1 className="hj-h1">Lanzamientos de producto</h1><p className="fx-muted">{rows.length} filas · {rows.filter((x) => x.st === "hecho").length} hechas</p></div>
        <nav className="hj-views" aria-label="Vistas">{NAV.map(([id, l, Icon]) => <button key={id} type="button" aria-current={id === cur[0] ? "page" : undefined} onClick={() => onSection(id)}><Icon size={16} aria-hidden /> {l}</button>)}</nav>
      </header>
      <main className="hj-main">
        {cur[0] !== "resumen" && <div className="hj-tools">
          <div className="fx-input-wrap hj-find"><Search aria-hidden /><Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar" aria-label="Buscar filas" /></div>
          <Select aria-label="Filtrar por estado" value={sf} onChange={(e) => setSf(e.target.value as "all" | St)}><option value="all">Cualquier estado</option>{STS.map((s) => <option key={s.id} value={s.id}>{s.l}</option>)}</Select>
          <Select aria-label="Filtrar por responsable" value={who} onChange={(e) => setWho(e.target.value)}><option value="all">Todo el equipo</option>{PEOPLE.map((p) => <option key={p}>{p}</option>)}</Select>
          <Select aria-label="Ordenar por" value={sort} onChange={(e) => setSort(e.target.value)}>{Object.entries(SORTS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</Select>
          <span className="fx-spacer" />
          <Button variant="ghost" size="icon" aria-label="Descargar CSV" onClick={csv}><Download size={16} /></Button>
          <Button onClick={() => add("idea")}><Plus size={16} /> Nueva fila</Button>
        </div>}
        {cur[0] === "tabla" && (
          <div className="hj-sheet">
            <div className="hj-cols" aria-hidden><span>Nombre</span><span>Estado</span><span>Responsable</span><span>Fecha</span><span>Progreso</span><span /></div>
            {STS.map((g) => { const list = shown.filter((x) => x.st === g.id), off = shut.includes(g.id); return (
              <section key={g.id} className="hj-group" data-st={g.id} aria-label={g.l}>
                <div className="hj-gh">
                  <button type="button" aria-expanded={!off} onClick={() => setShut(off ? shut.filter((s) => s !== g.id) : [...shut, g.id])}><ChevronDown size={16} aria-hidden /><i className="hj-dot" /><b>{g.l}</b><span className="fx-muted">{list.length}</span></button>
                  <Button size="sm" variant="ghost" aria-label={`Añadir fila en ${g.l}`} onClick={() => add(g.id)}><Plus size={15} /></Button>
                </div>
                {!off && list.map((x) => (
                  <div key={x.id} className="hj-row" data-row={x.id}>
                    <input className="hj-in hj-name" aria-label="Nombre" value={x.name} onChange={(e) => set(x.id, { name: e.target.value })} onBlur={() => !x.name.trim() && set(x.id, { name: "Sin título" })} />
                    <select className="hj-in hj-pill" data-st={x.st} aria-label={`Estado de ${x.name}`} value={x.st} onChange={(e) => set(x.id, { st: e.target.value as St })}>{STS.map((s) => <option key={s.id} value={s.id}>{s.l}</option>)}</select>
                    <select className="hj-in" aria-label={`Responsable de ${x.name}`} value={x.who} onChange={(e) => set(x.id, { who: e.target.value })}>{PEOPLE.map((p) => <option key={p}>{p}</option>)}</select>
                    <input className="hj-in" type="date" data-late={late(x)} aria-label={`Fecha de ${x.name}`} value={x.due} onChange={(e) => e.target.value && set(x.id, { due: e.target.value })} />
                    <label className="hj-prog"><input type="range" min={0} max={100} step={5} aria-label={`Progreso de ${x.name}`} value={x.p} onChange={(e) => set(x.id, { p: +e.target.value })} /><span>{x.p}%</span></label>
                    <Button size="icon" variant="ghost" aria-label={`Eliminar ${x.name}`} onClick={() => del(x)}><Trash2 size={15} /></Button>
                    <button type="button" className="hj-mcard" onClick={() => open(x)}><b>{x.name}</b><span className="hj-pill" data-st={x.st}>{label(x.st)}</span><span className="fx-muted" data-late={late(x)}>{x.who} · {fmt(x.due)}</span><span className="hj-bar"><i style={{ width: `${x.p}%` }} /></span></button>
                  </div>))}
                {!off && list.length === 0 && <p className="hj-none fx-muted">{filtered ? "Ninguna fila coincide con los filtros." : "Sin filas en este grupo."}</p>}
              </section>); })}
          </div>)}
        {cur[0] === "galeria" && (shown.length ? <ul className="hj-gal">{shown.map((x) => (
          <li key={x.id} data-st={x.st}><button type="button" onClick={() => open(x)} aria-label={`Abrir ${x.name}`}>
            <span className="hj-pill" data-st={x.st}>{label(x.st)}</span><b>{x.name}</b>
            <span className="hj-big">{x.p}<small>%</small></span><span className="hj-bar"><i style={{ width: `${x.p}%` }} /></span>
            <span className="hj-meta"><Avatar name={x.who} size="sm" /><span>{x.who}</span><span className="fx-spacer" /><span data-late={late(x)}>{late(x) ? "Vencida · " : ""}{fmt(x.due)}</span></span>
          </button></li>))}</ul> : <p className="hj-none fx-muted">Ninguna fila coincide con los filtros.</p>)}
        {cur[0] === "resumen" && <Resumen rows={rows} go={(s) => { setSf(s); setWho("all"); setQ(""); onSection("tabla"); }} />}
      </main>
      <nav className="hj-tabbar" aria-label="Vistas">{NAV.map(([id, l, Icon]) => <button key={id} type="button" aria-current={id === cur[0] ? "page" : undefined} onClick={() => onSection(id)}><Icon size={20} aria-hidden />{l}</button>)}</nav>
      <Modal open={!!ed} onClose={() => setEd(null)} title={isNew ? "Nueva fila" : "Editar fila"}
        footer={<>{!isNew && ed && <Button variant="danger" onClick={() => { del(ed); setEd(null); }}><Trash2 size={15} /> Eliminar</Button>}<span className="fx-spacer" /><Button variant="ghost" onClick={() => setEd(null)}>Cancelar</Button><Button onClick={save}>Guardar</Button></>}>
        {ed && <div className="fx-stack">
          <Field label="Nombre" error={err}>{(id) => <Input id={id} value={ed.name} invalid={!!err} onChange={(e) => { setEd({ ...ed, name: e.target.value }); setErr(""); }} />}</Field>
          <Field label="Estado">{(id) => <Select id={id} value={ed.st} onChange={(e) => setEd({ ...ed, st: e.target.value as St, p: e.target.value === "hecho" ? 100 : ed.p })}>{STS.map((s) => <option key={s.id} value={s.id}>{s.l}</option>)}</Select>}</Field>
          <Field label="Responsable">{(id) => <Select id={id} value={ed.who} onChange={(e) => setEd({ ...ed, who: e.target.value })}>{PEOPLE.map((p) => <option key={p}>{p}</option>)}</Select>}</Field>
          <Field label="Fecha">{(id) => <Input id={id} type="date" value={ed.due} onChange={(e) => e.target.value && setEd({ ...ed, due: e.target.value })} />}</Field>
          <Field label={`Progreso: ${ed.p}%`}>{(id) => <input id={id} className="hj-range" type="range" min={0} max={100} step={5} value={ed.p} onChange={(e) => setEd({ ...ed, p: +e.target.value, st: +e.target.value === 100 ? "hecho" : ed.st === "hecho" ? "curso" : ed.st })} />}</Field>
        </div>}
      </Modal>
      {view}
    </div>
  );
}

function Resumen({ rows, go }: { rows: Row[]; go: (s: St) => void }) {
  const n = rows.length, done = rows.filter((x) => x.st === "hecho").length, avg = n ? Math.round(rows.reduce((a, x) => a + x.p, 0) / n) : 0;
  const months = ["2026-11", "2026-12", "2027-01", "2027-02"], by = (s: St) => rows.filter((x) => x.st === s).length;
  return (
    <div className="hj-sum">
      <dl className="hj-figs">{([["Filas", n], ["Hechas", `${n ? Math.round((done / n) * 100) : 0}%`], ["Vencidas", rows.filter(late).length], ["Progreso medio", `${avg}%`]] as const).map(([k, v]) => <div key={k}><dd>{v}</dd><dt>{k}</dt></div>)}</dl>
      <section className="hj-panel"><h2>Por estado</h2>
        <div className="hj-stack" role="img" aria-label={STS.map((s) => `${s.l}: ${by(s.id)}`).join(", ")}>{STS.map((s) => <i key={s.id} data-st={s.id} style={{ flexGrow: by(s.id) }} />)}</div>
        <ul className="hj-legend">{STS.map((s) => <li key={s.id} data-st={s.id}><button type="button" onClick={() => go(s.id)} aria-label={`Ver ${by(s.id)} filas en ${s.l}`}><i className="hj-dot" /> {s.l} <b>{by(s.id)}</b></button></li>)}</ul>
      </section>
      <section className="hj-panel"><h2>Por responsable</h2>
        <ul className="hj-who">{PEOPLE.map((p) => { const mine = rows.filter((x) => x.who === p); return (
          <li key={p}><span><Avatar name={p} size="sm" /> {p}</span>
            <div className="hj-stack" role="img" aria-label={`${p}: ${mine.length} filas`}>{STS.map((s) => <i key={s.id} data-st={s.id} style={{ flexGrow: mine.filter((x) => x.st === s.id).length }} />)}</div><b>{mine.length}</b></li>); })}</ul>
      </section>
      <section className="hj-panel hj-two"><div><h2>Avance global</h2><Donut value={avg} label="Progreso medio" size={132} /></div>
        <div><h2>Vencimientos por mes</h2><BarChart label="Filas por mes de vencimiento" height={110} data={months.map((m) => ({ label: m.slice(5), value: rows.filter((x) => x.due.startsWith(m)).length }))} /></div></section>
    </div>
  );
}
