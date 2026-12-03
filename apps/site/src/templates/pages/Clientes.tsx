import { useMemo, useState } from "react";
import { Avatar, Badge, Button, Card, Checkbox, Field, Input, Modal, Pagination, Select, Switch, Table } from "@facet/react";
import { Plus, Search } from "lucide-react";
import { money, type Ctx } from "../kit";

type Row = { id: string; name: string; email: string; plan: string; status: "ok" | "warn" | "bad"; mrr: number };
const SEED: Row[] = [
  ["Ana Ruiz", "ana@norte.mx", "Equipo", "ok", 480], ["Luis Mora", "luis@bruma.io", "Pro", "warn", 129], ["Sofía Paz", "sofia@paz.co", "Pro", "ok", 129], ["Iván Cruz", "ivan@cruz.dev", "Gratis", "bad", 0],
  ["Eva Nieto", "eva@nieto.es", "Equipo", "ok", 480], ["Marco Díaz", "marco@diaz.lat", "Pro", "ok", 129], ["Lía Soto", "lia@soto.cl", "Gratis", "warn", 0], ["Hugo Vera", "hugo@vera.pe", "Pro", "bad", 129],
  ["Nora Gil", "nora@gil.ar", "Equipo", "ok", 480], ["Tomás León", "tomas@leon.uy", "Pro", "ok", 129], ["Rita Haro", "rita@haro.mx", "Gratis", "ok", 0], ["Omar Lara", "omar@lara.co", "Pro", "warn", 129],
].map(([name, email, plan, status, mrr], i) => ({ id: String(i), name, email, plan, status, mrr }) as Row);
const label = { ok: "Activo", warn: "Pendiente", bad: "Suspendido" };
const PRICE: Record<string, number> = { Gratis: 0, Pro: 129, Equipo: 480 };
const PAGE = 5;

export function Clientes({ q, setQ, toast }: Ctx) {
  const [rows, setRows] = useState(SEED), [st, setSt] = useState("all"), [sort, setSort] = useState("name"), [page, setPage] = useState(1);
  const [sel, setSel] = useState<Row | null>(null), [creating, setCreating] = useState(false), [picked, setPicked] = useState<string[]>([]);
  const [f, setF] = useState({ name: "", email: "", plan: "Pro" }), [errs, setErrs] = useState<Record<string, string>>({});
  const view = useMemo(() => rows.filter((r) => (st === "all" || r.status === st) && (r.name + r.email).toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => sort === "mrr" ? b.mrr - a.mrr : sort === "plan" ? a.plan.localeCompare(b.plan) : a.name.localeCompare(b.name)), [rows, st, q, sort]);
  const pages = Math.max(1, Math.ceil(view.length / PAGE)), cur = Math.min(page, pages), shown = view.slice((cur - 1) * PAGE, cur * PAGE);
  const create = () => {
    const e: Record<string, string> = {};
    if (f.name.trim().length < 3) e.name = "Escribe el nombre completo.";
    if (!/^\S+@\S+\.\S+$/.test(f.email)) e.email = "Escribe un correo válido (nombre@dominio.com).";
    if (rows.some((r) => r.email === f.email)) e.email = "Ese correo ya existe.";
    setErrs(e); if (Object.keys(e).length) return;
    setRows([{ id: String(Date.now()), name: f.name.trim(), email: f.email, plan: f.plan, status: "ok", mrr: PRICE[f.plan] }, ...rows]);
    setCreating(false); setF({ name: "", email: "", plan: "Pro" }); toast(`${f.name.trim()} agregado`);
  };
  const setStatus = (r: Row, on: boolean) => { const next = { ...r, status: on ? "ok" : "bad" } as Row; setRows(rows.map((x) => (x.id === r.id ? next : x))); setSel(next); toast(on ? "Cuenta reactivada" : "Cuenta suspendida"); };
  const togglePick = (id: string) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  return (
    <>
      <div className="fx-row" style={{ flexWrap: "wrap" }}>
        <div className="fx-input-wrap" style={{ flex: "1 1 200px" }}><Search aria-hidden /><Input value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder="Buscar por nombre o correo" aria-label="Buscar clientes" /></div>
        <Select aria-label="Filtrar por estado" value={st} onChange={(e) => { setSt(e.target.value); setPage(1); }} style={{ width: 130 }}><option value="all">Todos</option><option value="ok">Activos</option><option value="warn">Pendientes</option><option value="bad">Suspendidos</option></Select>
        <Select aria-label="Ordenar por" value={sort} onChange={(e) => setSort(e.target.value)} style={{ width: 150 }}><option value="name">Nombre</option><option value="mrr">Mayor ingreso</option><option value="plan">Plan</option></Select>
        <Button onClick={() => setCreating(true)}><Plus size={16} /> Nuevo cliente</Button>
      </div>
      {picked.length > 0 && <div className="fx-row t-bulk"><b>{picked.length} seleccionados</b><span className="fx-spacer" /><Button size="sm" variant="outline" onClick={() => { setRows(rows.map((r) => (picked.includes(r.id) ? { ...r, status: "bad" } : r))); toast(`${picked.length} cuentas suspendidas`); setPicked([]); }}>Suspender</Button><Button size="sm" variant="ghost" onClick={() => setPicked([])}>Limpiar</Button></div>}
      {shown.length === 0 ? <Card><p className="fx-muted" style={{ textAlign: "center", padding: 24 }}>Ningún cliente coincide{q ? ` con «${q}»` : ""}.</p></Card> : <>
        <div className="fx-hide-sm">
          <Table<Row> rows={shown} rowKey={(r) => r.id} columns={[
            { key: "pick", header: <span className="fx-sr">Seleccionar</span>, render: (r) => <Checkbox label={<span className="fx-sr">Seleccionar {r.name}</span>} checked={picked.includes(r.id)} onChange={() => togglePick(r.id)} /> },
            { key: "name", header: "Cliente", render: (r) => <button type="button" className="t-rowbtn" onClick={() => setSel(r)}><Avatar name={r.name} size="sm" /><span><b>{r.name}</b><br /><span className="fx-muted">{r.email}</span></span></button> },
            { key: "plan", header: "Plan" },
            { key: "status", header: "Estado", render: (r) => <Badge tone={r.status} dot>{label[r.status]}</Badge> },
            { key: "mrr", header: "MRR", num: true, render: (r) => money(r.mrr) },
          ]} />
        </div>
        <Card className="fx-show-sm">
          <ul className="fx-stack" style={{ listStyle: "none", margin: 0, padding: 0 }}>
            {shown.map((r) => <li key={r.id}><button type="button" className="t-rowbtn" onClick={() => setSel(r)}><Avatar name={r.name} /><span style={{ minWidth: 0 }}><b>{r.name}</b><br /><span className="fx-muted">{r.plan} · {money(r.mrr)}</span></span><span className="fx-spacer" /><Badge tone={r.status} dot>{label[r.status]}</Badge></button></li>)}
          </ul>
        </Card>
      </>}
      <div className="fx-row"><span className="fx-muted">{view.length} clientes</span><span className="fx-spacer" /><Pagination page={cur} pages={pages} onChange={setPage} /></div>
      <Modal open={creating} onClose={() => { setCreating(false); setErrs({}); }} title="Nuevo cliente" footer={<><Button variant="ghost" onClick={() => { setCreating(false); setErrs({}); }}>Cancelar</Button><Button onClick={create}>Crear cliente</Button></>}>
        <div className="fx-stack">
          <Field label="Nombre" error={errs.name}>{(id) => <Input id={id} value={f.name} invalid={!!errs.name} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="Nombre y apellido" />}</Field>
          <Field label="Correo" error={errs.email}>{(id) => <Input id={id} type="email" value={f.email} invalid={!!errs.email} onChange={(e) => setF({ ...f, email: e.target.value })} placeholder="correo@empresa.com" />}</Field>
          <Field label="Plan">{(id) => <Select id={id} value={f.plan} onChange={(e) => setF({ ...f, plan: e.target.value })}><option>Gratis</option><option>Pro</option><option>Equipo</option></Select>}</Field>
        </div>
      </Modal>
      <Modal open={!!sel} onClose={() => setSel(null)} title={sel?.name ?? ""} footer={<Button onClick={() => setSel(null)}>Listo</Button>}>
        {sel && <div className="fx-stack">
          <div className="fx-row"><Avatar name={sel.name} size="lg" /><div><b>{sel.name}</b><div className="fx-muted">{sel.email}</div></div></div>
          <div className="fx-row"><span className="fx-muted">Plan</span><span className="fx-spacer" /><b>{sel.plan}</b></div>
          <div className="fx-row"><span className="fx-muted">Ingreso mensual</span><span className="fx-spacer" /><b>{money(sel.mrr)}</b></div>
          <div className="fx-row"><span><b>Cuenta activa</b><br /><span className="fx-muted">Si la suspendes pierde el acceso.</span></span><span className="fx-spacer" /><Switch checked={sel.status !== "bad"} onChange={(on) => setStatus(sel, on)} label={`Cuenta activa de ${sel.name}`} /></div>
        </div>}
      </Modal>
    </>
  );
}
