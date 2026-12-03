import { useState } from "react";
import { AreaChart, Avatar, Badge, BarChart, Button, Card, Donut, Field, Input, Modal, Progress, Select, Stat, Table } from "@facet/react";
import { Download, Plus } from "lucide-react";
import { download, money, toCsv, type Ctx } from "../kit";

type Order = { id: string; who: string; item: string; status: "ok" | "warn" | "bad"; total: number };
const orders: Order[] = [
  { id: "A-1042", who: "Ana Ruiz", item: "Plan Equipo", status: "ok", total: 480 },
  { id: "A-1041", who: "Luis Mora", item: "Plan Pro", status: "warn", total: 129 },
  { id: "A-1040", who: "Sofía Paz", item: "Add-on API", status: "ok", total: 59 },
  { id: "A-1039", who: "Iván Cruz", item: "Plan Pro", status: "bad", total: 129 },
];
const label = { ok: "Pagado", warn: "Pendiente", bad: "Fallido" };

export function Resumen({ toast }: Ctx) {
  const [open, setOpen] = useState(false), [name, setName] = useState(""), [period, setPeriod] = useState("30"), [err, setErr] = useState("");
  const exportCsv = () => { download("pedidos.csv", toCsv([["Pedido", "Cliente", "Concepto", "Estado", "Total"], ...orders.map((o) => [o.id, o.who, o.item, label[o.status], o.total])])); toast("Descargado: pedidos.csv"); };
  const submit = () => { if (name.trim().length < 3) return setErr("Escribe un nombre de al menos 3 letras."); setOpen(false); setName(""); setErr(""); toast(`Informe «${name.trim()}» creado`); };
  return (
    <>
      <div className="fx-row">
        <p className="fx-muted">Datos de ejemplo · últimos 30 días</p><span className="fx-spacer" />
        <Button className="fx-hide-sm" variant="outline" size="sm" onClick={exportCsv}><Download size={15} /> Exportar CSV</Button>
        <Button size="sm" onClick={() => setOpen(true)}><Plus size={15} /> Nuevo informe</Button>
      </div>
      <div className="fx-grid-4">
        <Stat label="Ingresos" value={money(48200)} delta={12.4} />
        <Stat label="Suscriptores" value="2,931" delta={3.1} />
        <Stat label="Conversión" value="4.7%" delta={-0.4} />
        <Stat label="Tickets" value="38" delta={-9} />
      </div>
      <div className="fx-grid-2">
        <Card title="Ingresos" action={<Badge tone="ok" dot>En vivo</Badge>}><AreaChart label="Ingresos de los últimos 30 días" height={170} data={[18, 22, 20, 28, 26, 33, 31, 40, 38, 47, 44, 52, 49, 58]} /></Card>
        <Card title="Objetivo trimestral"><div className="fx-stack" style={{ justifyItems: "center" }}><Donut value={72} label="Objetivo" /><div style={{ width: "100%" }}><div className="fx-row" style={{ marginBottom: 6 }}><span className="fx-muted">Onboarding</span><span className="fx-spacer" /><b>86%</b></div><Progress value={86} label="Onboarding" /></div></div></Card>
      </div>
      <div className="fx-grid-2">
        <div>
          <Table<Order> rows={orders} rowKey={(r) => r.id} columns={[
            { key: "id", header: "Pedido" },
            { key: "who", header: "Cliente", render: (r) => <span className="fx-row"><Avatar name={r.who} size="sm" />{r.who}</span> },
            { key: "status", header: "Estado", render: (r) => <Badge tone={r.status} dot>{label[r.status]}</Badge> },
            { key: "total", header: "Total", num: true, render: (r) => money(r.total) },
          ]} />
        </div>
        <Card title="Altas por mes"><BarChart label="Altas por mes" data={[{ label: "Ene", value: 40 }, { label: "Feb", value: 62 }, { label: "Mar", value: 48 }, { label: "Abr", value: 80 }, { label: "May", value: 95 }]} height={150} /></Card>
      </div>
      <Modal open={open} onClose={() => setOpen(false)} title="Nuevo informe" footer={<><Button variant="ghost" onClick={() => setOpen(false)}>Cancelar</Button><Button onClick={submit}>Crear informe</Button></>}>
        <div className="fx-stack">
          <Field label="Nombre" error={err}>{(id) => <Input id={id} value={name} onChange={(e) => { setName(e.target.value); setErr(""); }} placeholder="Ventas del trimestre" invalid={!!err} />}</Field>
          <Field label="Periodo">{(id) => <Select id={id} value={period} onChange={(e) => setPeriod(e.target.value)}><option value="7">Últimos 7 días</option><option value="30">Últimos 30 días</option><option value="90">Últimos 90 días</option></Select>}</Field>
        </div>
      </Modal>
    </>
  );
}
