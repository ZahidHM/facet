export const meta = { title: "Gráficos", group: "Datos", desc: "Área, barras y anillo en SVG sin dependencias; usan los colores y el radio del tema." };
import { AreaChart, BarChart, Card, Donut } from "@facet/react";

export default function Demo() {
  return (
    <div style={{ display: "grid", gap: 14, gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))" }}>
      <Card title="Área"><AreaChart label="Tendencia" data={[3, 5, 4, 7, 6, 9, 8, 12, 10, 14]} /></Card>
      <Card title="Barras"><BarChart label="Por mes" data={[{ label: "Ene", value: 40 }, { label: "Feb", value: 62 }, { label: "Mar", value: 48 }, { label: "Abr", value: 80 }, { label: "May", value: 95 }]} /></Card>
      <Card title="Anillo"><div style={{ display: "grid", placeItems: "center" }}><Donut value={72} label="Objetivo" /></div></Card>
    </div>
  );
}
