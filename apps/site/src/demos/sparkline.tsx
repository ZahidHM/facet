export const meta = { title: "Sparkline", group: "Gráficos", desc: "Mini línea o barras para tablas y KPIs; el tono «auto» pinta verde si sube y rojo si baja. Incluye StatTrend (valor + variación + sparkline)." };
import { Card, Sparkline, StatTrend } from "@facet/react";

const rows = [
  { n: "Camiseta básica", v: "1.240", d: [4, 6, 5, 8, 9, 12, 11, 14] },
  { n: "Sudadera capucha", v: "860", d: [14, 12, 13, 10, 9, 9, 7, 6] },
  { n: "Gorra", v: "410", d: [5, 5, 6, 5, 6, 5, 6, 6] },
];
export default function Demo() {
  return (
    <div style={{ display: "grid", gap: 14 }}>
      <div style={{ display: "grid", gap: 14, gridTemplateColumns: "repeat(auto-fit, minmax(min(270px, 100%), 1fr))" }}>
        <Card><StatTrend label="Ingresos" value="48.210 €" delta={12.4} period="vs. mes anterior" data={[12, 14, 13, 17, 19, 18, 23, 26]} /></Card>
        <Card><StatTrend label="Devoluciones" value="3,2 %" delta={0.8} goodWhen="down" period="vs. mes anterior" data={[2, 2.4, 2.1, 2.8, 3, 3.1, 3.2]} /></Card>
        <Card><StatTrend label="Tiempo de respuesta" value="1,4 h" delta={-18} goodWhen="down" period="vs. mes anterior" data={[3, 2.8, 2.5, 2.2, 1.9, 1.6, 1.4]} /></Card>
      </div>
      <Card title="En una tabla">
        <table className="fx-table" style={{ width: "100%" }}>
          <thead><tr><th style={{ textAlign: "left" }}>Producto</th><th style={{ textAlign: "right" }}>Ventas</th><th>Línea</th><th>Barras</th></tr></thead>
          <tbody>{rows.map((r) => <tr key={r.n}><td>{r.n}</td><td style={{ textAlign: "right" }}>{r.v}</td><td><Sparkline data={r.d} tone="auto" label={`Tendencia de ${r.n}`} /></td><td><Sparkline data={r.d} type="bars" /></td></tr>)}</tbody>
        </table>
      </Card>
    </div>
  );
}
