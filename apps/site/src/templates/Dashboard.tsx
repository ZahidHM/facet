import { AppShell, AreaChart, Avatar, Badge, BarChart, Brand, Button, Card, Donut, Input, NavItem, Progress, Stat, Table } from "@facet/react";
import { Bell, CreditCard, LayoutDashboard, LineChart, Search, Settings, Users, Zap } from "lucide-react";

type Order = { id: string; who: string; item: string; status: "ok" | "warn" | "bad"; total: number };
const orders: Order[] = [
  { id: "A-1042", who: "Ana Ruiz", item: "Plan Equipo", status: "ok", total: 480 },
  { id: "A-1041", who: "Luis Mora", item: "Plan Pro", status: "warn", total: 129 },
  { id: "A-1040", who: "Sofía Paz", item: "Add-on API", status: "ok", total: 59 },
  { id: "A-1039", who: "Iván Cruz", item: "Plan Pro", status: "bad", total: 129 },
];
const label = { ok: "Pagado", warn: "Pendiente", bad: "Fallido" };

export function Dashboard() {
  return (
    <AppShell
      side={<>
        <Brand mark={<Zap size={15} />}>Atlas</Brand>
        <NavItem active icon={<LayoutDashboard />}>Resumen</NavItem>
        <NavItem icon={<LineChart />}>Analítica</NavItem>
        <NavItem icon={<Users />} badge={<Badge tone="accent">12</Badge>}>Clientes</NavItem>
        <NavItem icon={<CreditCard />}>Facturación</NavItem>
        <span className="fx-spacer" />
        <NavItem icon={<Settings />}>Ajustes</NavItem>
      </>}
      top={<>
        <div className="fx-input-wrap" style={{ flex: 1, maxWidth: 360 }}><Search aria-hidden /><Input placeholder="Buscar…" aria-label="Buscar" /></div>
        <span className="fx-spacer" />
        <Button size="icon" variant="ghost" aria-label="Notificaciones"><Bell size={17} /></Button>
        <Avatar name="Zoe Vega" online />
      </>}>
      <div className="fx-row"><div><h1 className="fx-display fx-h3" style={{ fontSize: "1.6rem" }}>Buenos días, Zoe</h1><p className="fx-muted">Datos de ejemplo · últimos 30 días</p></div><span className="fx-spacer" /><Button className="fx-hide-sm" variant="outline" size="sm">Exportar</Button><Button size="sm">Nuevo informe</Button></div>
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
        <Table<Order> rows={orders} rowKey={(r) => r.id} columns={[
          { key: "id", header: "Pedido" },
          { key: "who", header: "Cliente", render: (r) => <span className="fx-row"><Avatar name={r.who} size="sm" />{r.who}</span> },
          { key: "status", header: "Estado", render: (r) => <Badge tone={r.status} dot>{label[r.status]}</Badge> },
          { key: "total", header: "Total", num: true, render: (r) => `$${r.total}` },
        ]} />
        <Card title="Altas por mes"><BarChart label="Altas por mes" data={[{ label: "Ene", value: 40 }, { label: "Feb", value: 62 }, { label: "Mar", value: 48 }, { label: "Abr", value: 80 }, { label: "May", value: 95 }]} height={150} /></Card>
      </div>
    </AppShell>
  );
}
