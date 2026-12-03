import { AreaChart, Avatar, Badge, BarChart, Button, Card, Donut, Progress, Stat, Table } from "@facet/react";

type Order = { id: string; who: string; item: string; status: "ok" | "warn" | "bad"; total: number };
const orders: Order[] = [
  { id: "A-1042", who: "Ana Ruiz", item: "Plan Equipo", status: "ok", total: 480 },
  { id: "A-1041", who: "Luis Mora", item: "Plan Pro", status: "warn", total: 129 },
  { id: "A-1040", who: "Sofía Paz", item: "Add-on API", status: "ok", total: 59 },
  { id: "A-1039", who: "Iván Cruz", item: "Plan Pro", status: "bad", total: 129 },
];
const label = { ok: "Pagado", warn: "Pendiente", bad: "Fallido" };

export function Resumen() {
  return (
    <>
      <div className="fx-row">
        <p className="fx-muted">Datos de ejemplo · últimos 30 días</p><span className="fx-spacer" />
        <Button className="fx-hide-sm" variant="outline" size="sm">Exportar</Button><Button size="sm">Nuevo informe</Button>
      </div>
      <div className="fx-grid-4">
        <Stat label="Ingresos" value="$48.2k" delta={12.4} />
        <Stat label="Suscriptores" value="2,931" delta={3.1} />
        <Stat label="Conversión" value="4.7%" delta={-0.4} />
        <Stat label="Tickets" value="38" delta={-9} />
      </div>
      <div className="fx-grid-2">
        <Card title="Ingresos" action={<Badge tone="ok" dot>En vivo</Badge>}><AreaChart label="Ingresos de los últimos 30 días" height={170} data={[18, 22, 20, 28, 26, 33, 31, 40, 38, 47, 44, 52, 49, 58]} /></Card>
        <Card title="Objetivo trimestral"><div className="fx-stack" style={{ justifyItems: "center" }}><Donut value={72} label="Objetivo" /><div style={{ width: "100%" }}><div className="fx-row" style={{ marginBottom: 6 }}><span className="fx-muted">Onboarding</span><span className="fx-spacer" /><b>86%</b></div><Progress value={86} label="Onboarding" /></div></div></Card>
      </div>
      <div className="fx-grid-2">
        <div className="fx-hide-sm">
          <Table<Order> rows={orders} rowKey={(r) => r.id} columns={[
            { key: "id", header: "Pedido" },
            { key: "who", header: "Cliente", render: (r) => <span className="fx-row"><Avatar name={r.who} size="sm" />{r.who}</span> },
            { key: "status", header: "Estado", render: (r) => <Badge tone={r.status} dot>{label[r.status]}</Badge> },
            { key: "total", header: "Total", num: true, render: (r) => `$${r.total}` },
          ]} />
        </div>
        <Card className="fx-show-sm" title="Pedidos recientes">
          <ul className="fx-stack" style={{ listStyle: "none", margin: 0, padding: 0 }}>
            {orders.map((o) => <li key={o.id} className="fx-row"><Avatar name={o.who} size="sm" /><span style={{ minWidth: 0 }}><b>{o.who}</b><br /><span className="fx-muted">{o.item}</span></span><span className="fx-spacer" /><span style={{ textAlign: "right" }}>${o.total}<br /><Badge tone={o.status}>{label[o.status]}</Badge></span></li>)}
          </ul>
        </Card>
        <Card title="Altas por mes"><BarChart label="Altas por mes" data={[{ label: "Ene", value: 40 }, { label: "Feb", value: 62 }, { label: "Mar", value: 48 }, { label: "Abr", value: 80 }, { label: "May", value: 95 }]} height={150} /></Card>
      </div>
    </>
  );
}
