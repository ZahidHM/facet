import { useState } from "react";
import { AreaChart, Badge, BarChart, Card, Donut, Progress, Stat, Table, Tabs } from "@facet/react";

type Page = { path: string; views: number; share: number };
const SETS = {
  "7": { kpi: ["12.4k", "38.2%", "2m 41s", "3.9%"], d: [4, 6, 5, 8, 7, 9, 12], ch: [58, 32, 24, 18, 10], mob: 54, pages: [["/precios", 3120, 82], ["/", 2840, 74], ["/docs", 1960, 51], ["/blog", 1210, 32]] },
  "30": { kpi: ["48.9k", "36.1%", "2m 58s", "4.4%"], d: [18, 22, 20, 28, 26, 33, 31, 40, 38, 47, 44, 52, 49, 58], ch: [210, 140, 96, 74, 41], mob: 58, pages: [["/", 12400, 84], ["/precios", 9800, 66], ["/docs", 7400, 50], ["/blog", 4100, 28]] },
  "90": { kpi: ["141k", "35.7%", "3m 04s", "4.8%"], d: [30, 34, 33, 41, 39, 46, 52, 50, 61, 58, 66, 72, 70, 81], ch: [640, 410, 290, 220, 120], mob: 61, pages: [["/", 38100, 86], ["/precios", 28900, 64], ["/docs", 21600, 48], ["/blog", 12800, 29]] },
} as const;
type K = keyof typeof SETS;
const CHAN = ["Orgánico", "Directo", "Social", "Email", "Referidos"];

export function Analitica() {
  const [p, setP] = useState<K>("30");
  const s = SETS[p];
  const rows: Page[] = s.pages.map(([path, views, share]) => ({ path, views, share }));
  return (
    <>
      <div className="fx-row" style={{ flexWrap: "wrap" }}><p className="fx-muted">Datos de ejemplo · {p === "7" ? "últimos 7 días" : p === "30" ? "últimos 30 días" : "últimos 90 días"}</p><span className="fx-spacer" />
        <Tabs variant="segmented" defaultId={p} onChange={(id) => setP(id as K)} items={[{ id: "7", label: "7 días" }, { id: "30", label: "30 días" }, { id: "90", label: "90 días" }]} /></div>
      <div className="fx-grid-4">{["Visitas", "Rebote", "Duración", "Conversión"].map((l, i) => <Stat key={l} label={l} value={s.kpi[i]} delta={[8.2, -1.4, 3.1, 0.6][i]} />)}</div>
      <div className="fx-grid-2">
        <Card title="Visitas" action={<Badge tone="accent">{p} días</Badge>}><AreaChart label={`Visitas, ${p} días`} height={190} data={[...s.d]} /></Card>
        <Card title="Dispositivos"><div className="fx-stack" style={{ justifyItems: "center" }}><Donut value={s.mob} label="Móvil" /><span className="fx-muted">{s.mob}% del tráfico viene de móvil</span></div></Card>
      </div>
      <div className="fx-grid-2">
        <Card title="Canales"><BarChart label="Visitas por canal" height={150} data={CHAN.map((label, i) => ({ label, value: s.ch[i] }))} /></Card>
        <Table<Page> rows={rows} rowKey={(r) => r.path} columns={[
          { key: "path", header: "Página", render: (r) => <span className="fx-mono">{r.path}</span> },
          { key: "views", header: "Vistas", num: true, render: (r) => r.views.toLocaleString("es-MX") },
          { key: "share", header: "Interés", render: (r) => <div style={{ minWidth: 80 }}><Progress value={r.share} label={`Interés en ${r.path}`} /></div> },
        ]} />
      </div>
    </>
  );
}
