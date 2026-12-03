import { useState, type DragEvent } from "react";
import { AreaChart, Avatar, AvatarGroup, Badge, BarChart, Button, Card, Checkbox, Donut, Field, Input, Modal, Select, Stat, Textarea } from "@facet/react";
import { Activity, GripVertical, KanbanSquare, LayoutList, Plus, Rocket, Trash2 } from "lucide-react";
import { useToasts } from "../kit";

type St = "todo" | "doing" | "review" | "done";
type Pri = "alta" | "media" | "baja";
type Task = { id: string; title: string; desc: string; st: St; who: string; pri: Pri; tag: string };
const COLS: { id: St; label: string; wip?: number }[] = [{ id: "todo", label: "Por hacer" }, { id: "doing", label: "En curso", wip: 3 }, { id: "review", label: "Revisión", wip: 2 }, { id: "done", label: "Hecho" }];
const PEOPLE = ["Ana Ruiz", "Luis Mora", "Sofía Paz", "Iván Cruz"];
const SEED: Task[] = [
  { id: "t1", title: "Diseñar flujo de registro", desc: "Tres pasos con validación en línea.", st: "doing", who: "Ana Ruiz", pri: "alta", tag: "Diseño" },
  { id: "t2", title: "Migrar tabla de clientes", desc: "Paginación en servidor.", st: "doing", who: "Luis Mora", pri: "media", tag: "Backend" },
  { id: "t3", title: "Revisar contraste AA", desc: "Auditoría de las 9 plantillas.", st: "review", who: "Sofía Paz", pri: "alta", tag: "Calidad" },
  { id: "t4", title: "Documentar tokens", desc: "Variables --fx-* con ejemplos.", st: "todo", who: "Iván Cruz", pri: "baja", tag: "Docs" },
  { id: "t5", title: "Exportar informes a CSV", desc: "Desde la pantalla de resumen.", st: "todo", who: "Luis Mora", pri: "media", tag: "Backend" },
  { id: "t6", title: "Estados vacíos", desc: "Texto y acción de recuperación.", st: "todo", who: "Ana Ruiz", pri: "media", tag: "Diseño" },
  { id: "t7", title: "Pruebas de la isla", desc: "Arrastre, lanzamiento y bordes.", st: "done", who: "Sofía Paz", pri: "alta", tag: "Calidad" },
  { id: "t8", title: "Pipeline de publicación", desc: "Build y verificación automática.", st: "done", who: "Iván Cruz", pri: "baja", tag: "Infra" },
];
const PRI: Record<Pri, "bad" | "warn" | "neutral"> = { alta: "bad", media: "warn", baja: "neutral" };

export function Sprint({ section, onSection }: { section: string; onSection: (s: string) => void }) {
  const { push, view } = useToasts();
  const [tasks, setTasks] = useState(SEED), [who, setWho] = useState("all"), [open, setOpen] = useState<Task | null>(null), [isNew, setIsNew] = useState(false), [err, setErr] = useState("");
  const nav = [["tablero", "Tablero", KanbanSquare], ["lista", "Lista", LayoutList], ["ciclo", "Ciclo", Activity]] as const;
  const cur = nav.find((n) => n[0] === section) ?? nav[0];
  const mine = tasks.filter((t) => who === "all" || t.who === who);
  const move = (id: string, st: St) => { const t = tasks.find((x) => x.id === id); if (!t || t.st === st) return; setTasks(tasks.map((x) => (x.id === id ? { ...x, st } : x))); push(`«${t.title}» → ${COLS.find((c) => c.id === st)!.label}`); };
  const save = () => {
    if (!open) return; if (open.title.trim().length < 3) return setErr("El título necesita al menos 3 letras.");
    setTasks(isNew ? [{ ...open, title: open.title.trim() }, ...tasks] : tasks.map((t) => (t.id === open.id ? { ...open, title: open.title.trim() } : t)));
    push(isNew ? "Tarea creada" : "Tarea guardada"); setOpen(null); setErr("");
  };
  const create = () => { setIsNew(true); setErr(""); setOpen({ id: `t${Date.now()}`, title: "", desc: "", st: "todo", who: PEOPLE[0], pri: "media", tag: "General" }); };
  return (
    <div className="sp">
      <nav className="sp-rail" aria-label="Vistas">
        <span className="sp-logo" aria-hidden><Rocket size={18} /></span>
        {nav.map(([id, l, Icon]) => <button key={id} type="button" className="sp-rail__b" aria-current={id === cur[0] ? "page" : undefined} onClick={() => onSection(id)} title={l}><Icon size={20} aria-hidden /><span>{l}</span></button>)}
      </nav>
      <div className="sp-main">
        <header className="sp-top">
          <div><h1 className="fx-display sp-h1">Lanzamiento v2</h1><p className="fx-muted">Ciclo 14 · datos de ejemplo</p></div>
          <span className="fx-spacer" />
          <AvatarGroup>{PEOPLE.map((p) => <Avatar key={p} name={p} size="sm" />)}</AvatarGroup>
          <Select aria-label="Filtrar por persona" value={who} onChange={(e) => setWho(e.target.value)} style={{ width: 150 }}><option value="all">Todas las personas</option>{PEOPLE.map((p) => <option key={p}>{p}</option>)}</Select>
          <Button onClick={create}><Plus size={16} /> Nueva tarea</Button>
        </header>
        {cur[0] === "tablero" && <Board tasks={mine} move={move} openTask={(t) => { setIsNew(false); setErr(""); setOpen(t); }} />}
        {cur[0] === "lista" && <ListView tasks={mine} move={move} openTask={(t) => { setIsNew(false); setErr(""); setOpen(t); }} />}
        {cur[0] === "ciclo" && <Ciclo tasks={tasks} />}
      </div>
      <Modal open={!!open} onClose={() => setOpen(null)} title={isNew ? "Nueva tarea" : "Detalle de la tarea"}
        footer={<>{!isNew && open && <Button variant="danger" onClick={() => { setTasks(tasks.filter((t) => t.id !== open.id)); setOpen(null); push("Tarea eliminada"); }}><Trash2 size={15} /> Eliminar</Button>}<span className="fx-spacer" /><Button variant="ghost" onClick={() => setOpen(null)}>Cancelar</Button><Button onClick={save}>Guardar</Button></>}>
        {open && <div className="fx-stack">
          <Field label="Título" error={err}>{(id) => <Input id={id} value={open.title} invalid={!!err} onChange={(e) => { setOpen({ ...open, title: e.target.value }); setErr(""); }} placeholder="¿Qué hay que hacer?" />}</Field>
          <Field label="Descripción">{(id) => <Textarea id={id} value={open.desc} onChange={(e) => setOpen({ ...open, desc: e.target.value })} />}</Field>
          <div className="fx-row" style={{ flexWrap: "wrap" }}>
            <Field label="Estado">{(id) => <Select id={id} value={open.st} onChange={(e) => setOpen({ ...open, st: e.target.value as St })}>{COLS.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}</Select>}</Field>
            <Field label="Responsable">{(id) => <Select id={id} value={open.who} onChange={(e) => setOpen({ ...open, who: e.target.value })}>{PEOPLE.map((p) => <option key={p}>{p}</option>)}</Select>}</Field>
            <Field label="Prioridad">{(id) => <Select id={id} value={open.pri} onChange={(e) => setOpen({ ...open, pri: e.target.value as Pri })}><option value="alta">Alta</option><option value="media">Media</option><option value="baja">Baja</option></Select>}</Field>
          </div>
        </div>}
      </Modal>
      {view}
    </div>
  );
}

function Board({ tasks, move, openTask }: { tasks: Task[]; move: (id: string, st: St) => void; openTask: (t: Task) => void }) {
  const [over, setOver] = useState<St | null>(null);
  const drop = (e: DragEvent, st: St) => { e.preventDefault(); setOver(null); const id = e.dataTransfer.getData("text/plain"); if (id) move(id, st); };
  return (
    <div className="sp-board">
      {COLS.map((c) => { const col = tasks.filter((t) => t.st === c.id), full = c.wip !== undefined && col.length > c.wip; return (
        <section key={c.id} className="sp-col" data-over={over === c.id} aria-label={c.label} onDragOver={(e) => { e.preventDefault(); setOver(c.id); }} onDragLeave={() => setOver(null)} onDrop={(e) => drop(e, c.id)}>
          <header className="sp-col__h"><b>{c.label}</b><Badge tone={full ? "warn" : "neutral"}>{col.length}{c.wip ? ` / ${c.wip}` : ""}</Badge></header>
          <ul className="sp-cards">
            {col.map((t) => (
              <li key={t.id} className="sp-card" draggable onDragStart={(e) => { e.dataTransfer.setData("text/plain", t.id); e.dataTransfer.effectAllowed = "move"; }}>
                <button type="button" className="sp-card__open" onClick={() => openTask(t)}><b>{t.title}</b><span className="fx-muted">{t.desc}</span></button>
                <div className="fx-row"><Badge>{t.tag}</Badge><Badge tone={PRI[t.pri]} variant="outline">{t.pri}</Badge><span className="fx-spacer" /><Avatar name={t.who} size="sm" /></div>
                <label className="sp-move"><GripVertical size={14} aria-hidden /><span className="fx-sr">Mover «{t.title}» a</span>
                  <select className="fx-select" aria-label={`Mover «${t.title}» a`} value={t.st} onChange={(e) => move(t.id, e.target.value as St)}>{COLS.map((x) => <option key={x.id} value={x.id}>{x.label}</option>)}</select></label>
              </li>
            ))}
            {col.length === 0 && <li className="sp-empty fx-muted">Suelta una tarjeta aquí</li>}
          </ul>
        </section>); })}
    </div>
  );
}

function ListView({ tasks, move, openTask }: { tasks: Task[]; move: (id: string, st: St) => void; openTask: (t: Task) => void }) {
  return (
    <div className="sp-listv">
      {COLS.map((c) => { const col = tasks.filter((t) => t.st === c.id); return (
        <details key={c.id} open={c.id !== "done"} className="sp-group">
          <summary><b>{c.label}</b><Badge>{col.length}</Badge></summary>
          <ul>{col.map((t) => <li key={t.id} className="sp-lrow">
            <Checkbox checked={t.st === "done"} onChange={(e) => move(t.id, e.target.checked ? "done" : "todo")} label={<span className="fx-sr">Completar «{t.title}»</span>} />
            <button type="button" className="sp-lrow__t" onClick={() => openTask(t)}>{t.title}</button>
            <Badge tone={PRI[t.pri]} variant="outline" className="fx-hide-sm">{t.pri}</Badge><Avatar name={t.who} size="sm" /></li>)}
            {col.length === 0 && <li className="fx-muted sp-empty">Sin tareas</li>}</ul>
        </details>); })}
    </div>
  );
}

function Ciclo({ tasks }: { tasks: Task[] }) {
  const done = tasks.filter((t) => t.st === "done").length, pct = tasks.length ? Math.round((done / tasks.length) * 100) : 0;
  return (
    <>
      <div className="fx-grid-4"><Stat label="Tareas" value={String(tasks.length)} /><Stat label="Hechas" value={String(done)} delta={pct} /><Stat label="En curso" value={String(tasks.filter((t) => t.st === "doing").length)} /><Stat label="En revisión" value={String(tasks.filter((t) => t.st === "review").length)} /></div>
      <div className="fx-grid-2">
        <Card title="Quemado del ciclo"><AreaChart label="Trabajo restante por día" height={170} data={[34, 32, 30, 27, 24, 21, 17, 15, 12, 8 + (tasks.length - done)]} /></Card>
        <Card title="Avance"><div className="fx-stack" style={{ justifyItems: "center" }}><Donut value={pct} label="Avance del ciclo" /><span className="fx-muted">{done} de {tasks.length} tareas</span></div></Card>
      </div>
      <Card title="Carga por persona"><BarChart label="Tareas por persona" height={140} data={PEOPLE.map((p) => ({ label: p.split(" ")[0], value: tasks.filter((t) => t.who === p).length }))} /></Card>
    </>
  );
}
