import { useMemo, useState } from "react";
import { Avatar, Badge, Button, Card, Field, Input, Modal, Pagination, Select, Table } from "@facet/react";
import { Plus, Search } from "lucide-react";

type Row = { id: string; name: string; email: string; plan: string; status: "ok" | "warn" | "bad"; mrr: number };
const ALL: Row[] = [
  ["Ana Ruiz", "ana@norte.mx", "Equipo", "ok", 480], ["Luis Mora", "luis@bruma.io", "Pro", "warn", 129], ["Sofía Paz", "sofia@paz.co", "Pro", "ok", 129], ["Iván Cruz", "ivan@cruz.dev", "Gratis", "bad", 0],
  ["Eva Nieto", "eva@nieto.es", "Equipo", "ok", 480], ["Marco Díaz", "marco@diaz.lat", "Pro", "ok", 129], ["Lía Soto", "lia@soto.cl", "Gratis", "warn", 0], ["Hugo Vera", "hugo@vera.pe", "Pro", "bad", 129],
  ["Nora Gil", "nora@gil.ar", "Equipo", "ok", 480], ["Tomás León", "tomas@leon.uy", "Pro", "ok", 129], ["Rita Haro", "rita@haro.mx", "Gratis", "ok", 0], ["Omar Lara", "omar@lara.co", "Pro", "warn", 129],
].map(([name, email, plan, status, mrr], i) => ({ id: String(i), name, email, plan, status, mrr }) as Row);
const label = { ok: "Activo", warn: "Pendiente", bad: "Suspendido" };
const PAGE = 5;

export function Clientes() {
  const [q, setQ] = useState(""), [st, setSt] = useState("all"), [page, setPage] = useState(1), [open, setOpen] = useState(false);
  const rows = useMemo(() => ALL.filter((r) => (st === "all" || r.status === st) && (r.name + r.email).toLowerCase().includes(q.toLowerCase())), [q, st]);
  const pages = Math.max(1, Math.ceil(rows.length / PAGE)), cur = Math.min(page, pages), view = rows.slice((cur - 1) * PAGE, cur * PAGE);
  return (
    <>
      <div className="fx-row" style={{ flexWrap: "wrap" }}>
        <div className="fx-input-wrap" style={{ flex: "1 1 200px" }}><Search aria-hidden /><Input value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder="Buscar por nombre o correo" aria-label="Buscar clientes" /></div>
        <Select aria-label="Filtrar por estado" value={st} onChange={(e) => { setSt(e.target.value); setPage(1); }} style={{ width: 170 }}>
          <option value="all">Todos los estados</option><option value="ok">Activos</option><option value="warn">Pendientes</option><option value="bad">Suspendidos</option>
        </Select>
        <Button onClick={() => setOpen(true)}><Plus size={16} /> Nuevo cliente</Button>
      </div>
      {view.length === 0 ? <Card><p className="fx-muted" style={{ textAlign: "center", padding: 24 }}>Ningún cliente coincide con «{q}».</p></Card> : <>
        <div className="fx-hide-sm">
          <Table<Row> rows={view} rowKey={(r) => r.id} columns={[
            { key: "name", header: "Cliente", render: (r) => <span className="fx-row"><Avatar name={r.name} size="sm" /><span><b>{r.name}</b><br /><span className="fx-muted">{r.email}</span></span></span> },
            { key: "plan", header: "Plan" },
            { key: "status", header: "Estado", render: (r) => <Badge tone={r.status} dot>{label[r.status]}</Badge> },
            { key: "mrr", header: "MRR", num: true, render: (r) => `$${r.mrr}` },
          ]} />
        </div>
        <Card className="fx-show-sm">
          <ul className="fx-stack" style={{ listStyle: "none", margin: 0, padding: 0 }}>
            {view.map((r) => <li key={r.id} className="fx-row"><Avatar name={r.name} /><span style={{ minWidth: 0 }}><b>{r.name}</b><br /><span className="fx-muted">{r.plan} · ${r.mrr}</span></span><span className="fx-spacer" /><Badge tone={r.status} dot>{label[r.status]}</Badge></li>)}
          </ul>
        </Card>
      </>}
      <div className="fx-row"><span className="fx-muted">{rows.length} clientes</span><span className="fx-spacer" /><Pagination page={cur} pages={pages} onChange={setPage} /></div>
      <Modal open={open} onClose={() => setOpen(false)} title="Nuevo cliente" footer={<><Button variant="ghost" onClick={() => setOpen(false)}>Cancelar</Button><Button onClick={() => setOpen(false)}>Crear cliente</Button></>}>
        <div className="fx-stack"><Field label="Nombre">{(id) => <Input id={id} placeholder="Nombre y apellido" />}</Field><Field label="Correo">{(id) => <Input id={id} type="email" placeholder="correo@empresa.com" />}</Field></div>
      </Modal>
    </>
  );
}
