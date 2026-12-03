import { useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent, type KeyboardEvent as KE } from "react";
import { Alert, Avatar, Badge, Button, Field, Input, Modal, Select } from "@facet/react";
import { ChevronLeft, ChevronRight, Download, Flag, GanttChart, Gauge, Plus, Search, Trash2 } from "lucide-react";
import { download, toCsv, useToasts } from "../kit";
import "./cronos.css";

type Task = { id: string; name: string; who: string; s: number; len: number; p: number; h: number; dep: string };
type St = "pendiente" | "riesgo" | "cumplido";
type Ms = { id: string; name: string; d: number; who: string; st: St };
const DAY = 864e5, START = Date.UTC(2026, 10, 2), WEEKS = 16, DAYS = WEEKS * 7, TODAY = 23, NAME = 220, ROW = 40; // día 0 = lunes 2 nov 2026; «hoy» fijo para el ejemplo
const CAP: Record<string, number> = { "Ana Ruiz": 40, "Luis Mora": 40, "Sofía Paz": 32, "Iván Cruz": 40 }, PEOPLE = Object.keys(CAP);
const TASKS: Task[] = [
  { id: "t1", name: "Investigación y entrevistas", who: "Ana Ruiz", s: 0, len: 14, p: 100, h: 16, dep: "" },
  { id: "t2", name: "Arquitectura de información", who: "Ana Ruiz", s: 14, len: 10, p: 100, h: 20, dep: "t1" },
  { id: "t3", name: "Sistema de diseño", who: "Sofía Paz", s: 14, len: 28, p: 70, h: 24, dep: "t2" },
  { id: "t4", name: "Prototipo navegable", who: "Ana Ruiz", s: 24, len: 18, p: 35, h: 24, dep: "t2" },
  { id: "t5", name: "API de cuentas", who: "Luis Mora", s: 16, len: 30, p: 55, h: 28, dep: "" },
  { id: "t6", name: "Pruebas de usabilidad", who: "Ana Ruiz", s: 42, len: 12, p: 0, h: 20, dep: "t4" },
  { id: "t7", name: "Migración de datos", who: "Luis Mora", s: 30, len: 24, p: 10, h: 20, dep: "t5" },
  { id: "t8", name: "Frontend de paneles", who: "Iván Cruz", s: 42, len: 30, p: 0, h: 30, dep: "t3" },
  { id: "t9", name: "Documentación", who: "Sofía Paz", s: 46, len: 20, p: 0, h: 12, dep: "t3" },
  { id: "t10", name: "Lanzamiento beta", who: "Iván Cruz", s: 72, len: 14, p: 0, h: 20, dep: "t8" },
];
const MS: Ms[] = [
  { id: "m1", name: "Informe de investigación", d: 13, who: "Ana Ruiz", st: "cumplido" }, { id: "m2", name: "Sistema de diseño v1", d: 41, who: "Sofía Paz", st: "riesgo" },
  { id: "m3", name: "Prototipo validado", d: 53, who: "Ana Ruiz", st: "pendiente" }, { id: "m4", name: "API estable", d: 45, who: "Luis Mora", st: "pendiente" }, { id: "m5", name: "Beta cerrada", d: 85, who: "Iván Cruz", st: "pendiente" },
];
const ST: Record<St, string> = { pendiente: "Pendiente", riesgo: "En riesgo", cumplido: "Cumplido" };
const iso = (d: number) => new Date(START + d * DAY).toISOString().slice(0, 10);
const off = (s: string) => Math.round((Date.parse(s) - START) / DAY);
const fmt = (d: number, long = false) => new Date(START + d * DAY).toLocaleDateString("es", { day: "numeric", month: "short", ...(long && { year: "numeric" }), timeZone: "UTC" });
const clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n));
const NAV = [["cronograma", "Cronograma", GanttChart], ["hitos", "Hitos", Flag], ["carga", "Carga", Gauge]] as const;

/** Cronos: cronograma tipo Gantt. Escritorio: barra superior + lienzo con desplazamiento propio · móvil: lista con mini-barra y pestañas inferiores. */
export function Cronos({ section, onSection }: { section: string; onSection: (s: string) => void }) {
  const { push, view } = useToasts();
  const [tasks, setTasks] = useState(TASKS), [ms, setMs] = useState(MS), [q, setQ] = useState(""), [who, setWho] = useState("all"), [zoom, setZoom] = useState<"sem" | "mes">("sem");
  const [ed, setEd] = useState<Task | null>(null), [isNew, setIsNew] = useState(false), [err, setErr] = useState("");
  const sc = useRef<HTMLDivElement>(null), px = zoom === "sem" ? 24 : 8, cur = NAV.find((n) => n[0] === section) ?? NAV[0];
  const rows = useMemo(() => tasks.filter((t) => (who === "all" || t.who === who) && t.name.toLowerCase().includes(q.trim().toLowerCase())), [tasks, who, q]);
  const patch = (id: string, f: Partial<Task>) => setTasks((ts) => ts.map((t) => (t.id === id ? { ...t, ...f } : t)));
  const toToday = () => { sc.current?.scrollTo({ left: Math.max(0, (TODAY - 12) * px) }); };
  useEffect(() => { toToday(); }, [cur[0], zoom]); // eslint-disable-line react-hooks/exhaustive-deps
  const edit = (t: Task) => { setIsNew(false); setErr(""); setEd(t); };
  const create = () => { setIsNew(true); setErr(""); setEd({ id: `t${Date.now()}`, name: "", who: PEOPLE[0], s: TODAY, len: 7, p: 0, h: 16, dep: "" }); };
  const save = () => {
    if (!ed) return;
    const msg = ed.name.trim().length < 3 ? "El nombre necesita al menos 3 letras." : ed.len < 1 ? "El fin debe ser igual o posterior al inicio." : ed.s < 0 || ed.s + ed.len > DAYS ? `Las fechas deben estar entre ${fmt(0, true)} y ${fmt(DAYS - 1, true)}.` : !(ed.p >= 0 && ed.p <= 100) ? "El progreso va de 0 a 100." : "";
    if (msg) return setErr(msg);
    const t = { ...ed, name: ed.name.trim() };
    setTasks(isNew ? [...tasks, t] : tasks.map((x) => (x.id === t.id ? t : x))); push(isNew ? "Tarea creada" : "Tarea guardada"); setEd(null);
  };
  const csv = () => { download("cronograma.csv", toCsv([["Tarea", "Responsable", "Inicio", "Fin", "Progreso %", "Horas/semana", "Depende de"], ...rows.map((t) => [t.name, t.who, iso(t.s), iso(t.s + t.len - 1), t.p, t.h, tasks.find((x) => x.id === t.dep)?.name ?? ""])])); push("cronograma.csv descargado"); };
  const nameErr = err.startsWith("El nombre") ? err : undefined;
  return (
    <div className="cr">
      <header className="cr-top">
        <span className="cr-brand"><GanttChart size={18} aria-hidden /> Cronos</span><span className="cr-proj fx-muted">Rediseño de plataforma · T4</span>
        <nav className="cr-nav" aria-label="Pantallas">{NAV.map(([id, l, Icon]) => <button key={id} type="button" aria-current={id === cur[0] ? "page" : undefined} onClick={() => onSection(id)}><Icon size={16} aria-hidden /> {l}</button>)}</nav>
      </header>
      <main className="cr-main">
        {cur[0] === "cronograma" && <>
          <div className="cr-tools">
            <h1 className="cr-h1">Cronograma</h1><span className="fx-spacer" />
            <div className="fx-input-wrap cr-find"><Search aria-hidden /><Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar tarea" aria-label="Buscar tarea" /></div>
            <Select aria-label="Filtrar por persona" value={who} onChange={(e) => setWho(e.target.value)}><option value="all">Todo el equipo</option>{PEOPLE.map((p) => <option key={p}>{p}</option>)}</Select>
            <div className="cr-seg cr-wide" role="group" aria-label="Zoom">{(["sem", "mes"] as const).map((z) => <button key={z} type="button" aria-pressed={zoom === z} onClick={() => setZoom(z)}>{z === "sem" ? "Semana" : "Mes"}</button>)}</div>
            <Button variant="outline" className="cr-wide" onClick={toToday}>Hoy</Button>
            <Button variant="ghost" size="icon" aria-label="Descargar CSV" onClick={csv}><Download size={16} /></Button>
            <Button onClick={create}><Plus size={16} /> Nueva tarea</Button>
          </div>
          <Gantt rows={rows} all={tasks} ms={ms} px={px} scRef={sc} patch={patch} open={edit} />
          <ul className="cr-list" aria-label="Tareas">{rows.map((t) => (
            <li key={t.id}><button type="button" onClick={() => edit(t)}>
              <span className="cr-list__t"><b>{t.name}</b><Badge tone={t.p === 100 ? "ok" : "neutral"}>{t.p}%</Badge></span>
              <span className="fx-muted">{t.who} · {fmt(t.s)} – {fmt(t.s + t.len - 1)}</span>
              <span className="cr-mini" aria-hidden><i style={{ left: `${(t.s / DAYS) * 100}%`, width: `${(t.len / DAYS) * 100}%` }} /><b style={{ left: `${((TODAY + 0.5) / DAYS) * 100}%` }} /></span>
            </button></li>))}
          </ul>
          {rows.length === 0 && <p className="cr-empty fx-muted">Ninguna tarea coincide. <button type="button" className="cr-link" onClick={() => { setQ(""); setWho("all"); }}>Limpiar filtros</button></p>}
        </>}
        {cur[0] === "hitos" && <Hitos ms={ms} setMs={setMs} push={push} />}
        {cur[0] === "carga" && <Carga tasks={tasks} go={(p) => { setWho(p); onSection("cronograma"); }} />}
      </main>
      <nav className="cr-tabbar" aria-label="Pantallas">{NAV.map(([id, l, Icon]) => <button key={id} type="button" aria-current={id === cur[0] ? "page" : undefined} onClick={() => onSection(id)}><Icon size={20} aria-hidden />{l}</button>)}</nav>
      <Modal open={!!ed} onClose={() => setEd(null)} title={isNew ? "Nueva tarea" : "Editar tarea"}
        footer={<>{!isNew && ed && <Button variant="danger" onClick={() => { setTasks(tasks.filter((t) => t.id !== ed.id).map((t) => (t.dep === ed.id ? { ...t, dep: "" } : t))); setEd(null); push("Tarea eliminada"); }}><Trash2 size={15} /> Eliminar</Button>}<span className="fx-spacer" /><Button variant="ghost" onClick={() => setEd(null)}>Cancelar</Button><Button onClick={save}>Guardar</Button></>}>
        {ed && <div className="fx-stack">
          <Field label="Nombre" error={nameErr}>{(id) => <Input id={id} value={ed.name} invalid={!!nameErr} onChange={(e) => { setEd({ ...ed, name: e.target.value }); setErr(""); }} />}</Field>
          <div className="cr-fields">
            <Field label="Inicio">{(id) => <Input id={id} type="date" min={iso(0)} max={iso(DAYS - 1)} value={iso(ed.s)} onChange={(e) => e.target.value && setEd({ ...ed, s: off(e.target.value), len: ed.len + ed.s - off(e.target.value) })} />}</Field>
            <Field label="Fin">{(id) => <Input id={id} type="date" min={iso(0)} max={iso(DAYS - 1)} value={iso(ed.s + ed.len - 1)} onChange={(e) => e.target.value && setEd({ ...ed, len: off(e.target.value) - ed.s + 1 })} />}</Field>
            <Field label="Responsable">{(id) => <Select id={id} value={ed.who} onChange={(e) => setEd({ ...ed, who: e.target.value })}>{PEOPLE.map((p) => <option key={p}>{p}</option>)}</Select>}</Field>
            <Field label="Progreso (%)">{(id) => <Input id={id} type="number" min={0} max={100} value={ed.p} onChange={(e) => setEd({ ...ed, p: +e.target.value })} />}</Field>
            <Field label="Depende de">{(id) => <Select id={id} value={ed.dep} onChange={(e) => setEd({ ...ed, dep: e.target.value })}><option value="">Sin dependencia</option>{tasks.filter((t) => t.id !== ed.id).map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</Select>}</Field>
          </div>
          <div className="fx-row"><span className="fx-muted">Mover fechas</span><Button size="sm" variant="outline" onClick={() => setEd({ ...ed, s: Math.max(0, ed.s - 7) })}><ChevronLeft size={14} /> 1 semana</Button><Button size="sm" variant="outline" onClick={() => setEd({ ...ed, s: Math.min(DAYS - ed.len, ed.s + 7) })}>1 semana <ChevronRight size={14} /></Button></div>
          {err && !nameErr && <span className="fx-field__err" role="alert">{err}</span>}
        </div>}
      </Modal>
      {view}
    </div>
  );
}

type Drag = { id: string; mode: "m" | "r"; x: number; s: number; len: number; moved: boolean };
function Gantt({ rows, all, ms, px, scRef, patch, open }: { rows: Task[]; all: Task[]; ms: Ms[]; px: number; scRef: React.RefObject<HTMLDivElement | null>; patch: (id: string, f: Partial<Task>) => void; open: (t: Task) => void }) {
  const W = DAYS * px, dr = useRef<Drag | null>(null), [msg, setMsg] = useState("");
  const idx = new Map(rows.map((t, i) => [t.id, i])), end = (t: Task) => t.s + t.len;
  const down = (e: PointerEvent, t: Task, mode: "m" | "r") => { e.stopPropagation(); e.currentTarget.setPointerCapture(e.pointerId); dr.current = { id: t.id, mode, x: e.clientX, s: t.s, len: t.len, moved: false }; };
  const move = (e: PointerEvent) => {
    const d = dr.current; if (!d) return; const dd = Math.round((e.clientX - d.x) / px); if (dd) d.moved = true;
    patch(d.id, d.mode === "m" ? { s: clamp(d.s + dd, 0, DAYS - d.len) } : { len: clamp(d.len + dd, 1, DAYS - d.s) });
  };
  const up = (t: Task) => { const d = dr.current; dr.current = null; if (d && !d.moved && d.mode === "m") open(t); };
  const key = (e: KE, t: Task) => {
    const k = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!k) return e.key === "Enter" || e.key === " " ? (e.preventDefault(), open(t)) : undefined;
    e.preventDefault(); const n: Partial<Task> = e.shiftKey ? { len: clamp(t.len + k, 1, DAYS - t.s) } : { s: clamp(t.s + k, 0, DAYS - t.len) };
    patch(t.id, n); const s = n.s ?? t.s, l = n.len ?? t.len; setMsg(`${t.name}: del ${fmt(s)} al ${fmt(s + l - 1)}`);
  };
  return (
    <>
      <div ref={scRef} className="cr-gantt" tabIndex={0} role="region" aria-label="Cronograma. Se desplaza dentro de este recuadro" style={{ "--px": `${px}px`, "--row": `${ROW}px` } as CSSProperties}>
        <div className="cr-g" style={{ width: NAME + W }}>
          <div className="cr-g-head"><div className="cr-g-corner">Tarea</div>
            <div className="cr-g-weeks" style={{ width: W }}>
              {Array.from({ length: WEEKS }, (_, i) => <span key={i} style={{ left: i * 7 * px, width: 7 * px }}>{px > 12 ? fmt(i * 7) : new Date(START + i * 7 * DAY).getUTCDate() <= 7 ? fmt(i * 7).split(" ")[1] : ""}</span>)}
              {ms.map((m) => <i key={m.id} className="cr-dia" data-st={m.st} style={{ left: (m.d + 0.5) * px }} title={`${m.name} · ${fmt(m.d)}`} />)}
              <b className="cr-hoy-tag" style={{ left: (TODAY + 0.5) * px }}>Hoy</b>
            </div>
          </div>
          {rows.length > 0 && <div className="cr-g-body" style={{ height: rows.length * ROW }}>
            <ol className="cr-g-names">{rows.map((t) => <li key={t.id}><button type="button" onClick={() => open(t)}><Avatar name={t.who} size="sm" /><b>{t.name}</b></button></li>)}</ol>
            <div className="cr-plot" style={{ width: W }}>
              <i className="cr-hoy" style={{ left: (TODAY + 0.5) * px }} />
              <svg width={W} height={rows.length * ROW} aria-hidden>
                <defs>{["ok", "bad"].map((k) => <marker key={k} id={`cr-ar-${k}`} viewBox="0 0 6 6" refX="5" refY="3" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L6 3L0 6z" className={`cr-ar-${k}`} /></marker>)}</defs>
                {rows.filter((t) => t.dep && idx.has(t.dep)).map((t) => {
                  const p = all.find((x) => x.id === t.dep)!, x1 = end(p) * px, x2 = t.s * px, y1 = idx.get(p.id)! * ROW + ROW / 2, y2 = idx.get(t.id)! * ROW + ROW / 2, ym = y1 + (y2 > y1 ? ROW / 2 : -ROW / 2), bad = t.s < end(p);
                  const d = x2 >= x1 + 16 ? `M${x1},${y1}H${x1 + 8}V${y2}H${x2}` : `M${x1},${y1}H${x1 + 8}V${ym}H${x2 - 8}V${y2}H${x2}`;
                  return <path key={t.id} d={d} className="cr-dep" data-bad={bad} markerEnd={`url(#cr-ar-${bad ? "bad" : "ok"})`} />;
                })}
              </svg>
              {rows.map((t, i) => (
                <div key={t.id} className="cr-bar" role="button" tabIndex={0} style={{ left: t.s * px, width: t.len * px, top: i * ROW + 8 }}
                  aria-label={`${t.name}, ${t.who}, del ${fmt(t.s)} al ${fmt(end(t) - 1)}, ${t.p}%`} aria-description="Flechas mueven un día, Mayús y flechas cambian la duración, Intro edita"
                  onPointerDown={(e) => down(e, t, "m")} onPointerMove={move} onPointerUp={() => up(t)} onKeyDown={(e) => key(e, t)}>
                  <i style={{ width: `${t.p}%` }} /><span>{t.p}%</span>
                  <u className="cr-bar__r" aria-hidden onPointerDown={(e) => down(e, t, "r")} />
                </div>
              ))}
            </div>
          </div>}
        </div>
      </div>
      <p className="fx-sr" role="status">{msg}</p>
    </>
  );
}

function Hitos({ ms, setMs, push }: { ms: Ms[]; setMs: (m: Ms[]) => void; push: (t: string) => void }) {
  const [f, setF] = useState<"all" | St>("all"), [n, setN] = useState({ name: "", date: "", who: PEOPLE[0] }), [er, setEr] = useState<{ name?: string; date?: string }>({});
  const list = ms.filter((m) => f === "all" || m.st === f).sort((a, b) => a.d - b.d);
  const submit = () => {
    const e = { name: n.name.trim().length < 3 ? "Mínimo 3 letras." : undefined, date: !n.date ? "Elige una fecha." : off(n.date) < 0 || off(n.date) >= DAYS ? `Entre ${fmt(0, true)} y ${fmt(DAYS - 1, true)}.` : undefined };
    setEr(e); if (e.name || e.date) return;
    setMs([...ms, { id: `m${Date.now()}`, name: n.name.trim(), d: off(n.date), who: n.who, st: "pendiente" }]); push(`Hito «${n.name.trim()}» creado`); setN({ name: "", date: "", who: PEOPLE[0] });
  };
  const csv = () => { download("hitos.csv", toCsv([["Hito", "Fecha", "Responsable", "Estado"], ...list.map((m) => [m.name, iso(m.d), m.who, ST[m.st]])])); push("hitos.csv descargado"); };
  return (
    <div className="cr-sub">
      <div className="cr-tools"><h1 className="cr-h1">Hitos</h1><span className="fx-spacer" />
        <div className="cr-seg" role="group" aria-label="Filtrar por estado">{(["all", "pendiente", "riesgo", "cumplido"] as const).map((s) => <button key={s} type="button" aria-pressed={f === s} onClick={() => setF(s)}>{s === "all" ? "Todos" : ST[s]}</button>)}</div>
        <Button variant="ghost" size="icon" aria-label="Descargar CSV" onClick={csv}><Download size={16} /></Button>
      </div>
      <form className="cr-new" noValidate onSubmit={(e) => { e.preventDefault(); submit(); }}>
        <Field label="Nuevo hito" error={er.name}>{(id) => <Input id={id} value={n.name} invalid={!!er.name} onChange={(e) => setN({ ...n, name: e.target.value })} placeholder="Ej. Revisión con cliente" />}</Field>
        <Field label="Fecha" error={er.date}>{(id) => <Input id={id} type="date" value={n.date} invalid={!!er.date} onChange={(e) => setN({ ...n, date: e.target.value })} />}</Field>
        <Field label="Responsable">{(id) => <Select id={id} value={n.who} onChange={(e) => setN({ ...n, who: e.target.value })}>{PEOPLE.map((p) => <option key={p}>{p}</option>)}</Select>}</Field>
        <Button type="submit"><Plus size={16} /> Añadir</Button>
      </form>
      <ol className="cr-rail">{list.map((m) => { const left = m.d - TODAY; return (
        <li key={m.id} data-st={m.st}>
          <div className="cr-rail__t"><b>{m.name}</b><span className="fx-muted">{fmt(m.d, true)} · {m.st === "cumplido" ? "entregado" : left >= 0 ? `faltan ${left} d` : `retraso de ${-left} d`}</span></div>
          <Avatar name={m.who} size="sm" />
          <Select aria-label={`Estado de ${m.name}`} value={m.st} onChange={(e) => setMs(ms.map((x) => (x.id === m.id ? { ...x, st: e.target.value as St } : x)))}>{(Object.keys(ST) as St[]).map((s) => <option key={s} value={s}>{ST[s]}</option>)}</Select>
          <Button variant="ghost" size="icon" aria-label={`Eliminar ${m.name}`} onClick={() => { setMs(ms.filter((x) => x.id !== m.id)); push("Hito eliminado"); }}><Trash2 size={16} /></Button>
        </li>); })}
      </ol>
      {list.length === 0 && <p className="cr-empty fx-muted">No hay hitos con este estado.</p>}
    </div>
  );
}

function Carga({ tasks, go }: { tasks: Task[]; go: (p: string) => void }) {
  const [w0, setW0] = useState(2), cols = Array.from({ length: 8 }, (_, i) => w0 + i);
  const hrs = (p: string, w: number) => Math.round(tasks.filter((t) => t.who === p).reduce((a, t) => a + (t.h * Math.max(0, Math.min(t.s + t.len, (w + 1) * 7) - Math.max(t.s, w * 7))) / 7, 0));
  const over = PEOPLE.map((p) => ({ p, n: Array.from({ length: WEEKS }, (_, w) => hrs(p, w)).filter((h) => h > CAP[p]).length })).filter((o) => o.n);
  return (
    <div className="cr-sub">
      <div className="cr-tools"><h1 className="cr-h1">Carga</h1><span className="fx-spacer" />
        <Button variant="outline" size="icon" aria-label="Semanas anteriores" disabled={w0 === 0} onClick={() => setW0(w0 - 1)}><ChevronLeft size={16} /></Button>
        <span className="cr-range">{fmt(w0 * 7)} – {fmt((w0 + 8) * 7 - 1)}</span>
        <Button variant="outline" size="icon" aria-label="Semanas siguientes" disabled={w0 + 8 >= WEEKS} onClick={() => setW0(w0 + 1)}><ChevronRight size={16} /></Button>
      </div>
      {over.length ? over.map(({ p, n }) => <Alert key={p} tone="warn" title={`${p} supera su capacidad en ${n} ${n > 1 ? "semanas" : "semana"}`}><Button size="sm" variant="outline" onClick={() => go(p)}>Ver sus tareas</Button></Alert>) : <Alert tone="ok" title="Nadie supera su capacidad" />}
      <ul className="cr-load" aria-label="Horas planificadas por semana">
        <li className="cr-load__h" aria-hidden><span />{cols.map((w) => <span key={w}>{fmt(w * 7)}</span>)}</li>
        {PEOPLE.map((p) => <li key={p} className="cr-load__r">
          <span className="cr-load__who"><Avatar name={p} size="sm" /><b>{p}</b><small className="fx-muted">{CAP[p]} h/sem</small></span>
          {cols.map((w) => { const h = hrs(p, w); return (
            <span key={w} className="cr-cell" data-over={h > CAP[p]} style={{ "--cap": `${(CAP[p] / 60) * 100}%` } as CSSProperties}>
              <i style={{ height: `${Math.min(100, (h / 60) * 100)}%` }} /><em>{h}</em><span className="fx-sr">{p}, semana del {fmt(w * 7)}: {h} de {CAP[p]} horas</span>
            </span>); })}
        </li>)}
      </ul>
      <p className="fx-muted cr-note">La línea punteada marca la capacidad semanal; las barras en rojo la superan.</p>
    </div>
  );
}
