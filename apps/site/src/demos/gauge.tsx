export const meta = { title: "Gauge", group: "Gráficos", desc: "Medidor semicircular o radial con zonas de color (ok / aviso / crítico) y rol meter para lectores de pantalla." };
import { Card, Gauge } from "@facet/react";

const zones = [{ to: 50, tone: "bad" as const }, { to: 80, tone: "warn" as const }, { to: 100, tone: "ok" as const }];
export default function Demo() {
  return (
    <div style={{ display: "grid", gap: 14, gridTemplateColumns: "repeat(auto-fit, minmax(min(240px, 100%), 1fr))" }}>
      <Card title="Semicírculo"><Gauge value={72} label="Objetivo trimestral" caption="del objetivo" /></Card>
      <Card title="Radial con zonas"><Gauge variant="radial" value={34} zones={zones} label="Salud del servicio" caption="salud" /></Card>
      <Card title="Radial, valor alto"><Gauge variant="radial" value={93} zones={zones} label="Disponibilidad" caption="disponibilidad" format={(v) => `${v} %`} /></Card>
      <Card title="Escala propia"><Gauge value={640} min={0} max={850} label="Puntuación de crédito" caption="puntos" format={(v) => String(v)} /></Card>
    </div>
  );
}
