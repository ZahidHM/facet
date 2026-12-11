export const meta = { title: "Gráficos", group: "Gráficos", desc: "Área con cursor y valor, rango marcado y anotaciones; barras y anillo. SVG sin dependencias, con los colores y el radio del tema." };
import { AreaChart, BarChart, Card, Donut } from "@facet/react";

const DAYS = Array.from({ length: 30 }, (_, i) => `${i + 1} nov`);
const SALES = [18, 22, 20, 26, 31, 29, 34, 38, 33, 36, 41, 39, 44, 52, 48, 46, 50, 57, 55, 61, 58, 63, 70, 66, 64, 72, 78, 74, 81, 86];
const eur = (v: number) => `${(v * 100).toLocaleString("es")} €`;
export default function Demo() {
  return (
    <div style={{ display: "grid", gap: 14 }}>
      <Card title="Cobros de noviembre" action={<span className="fx-label">Toca o pasa el puntero</span>}>
        <AreaChart label="Cobros diarios de noviembre, de 1.800 a 8.600 euros" height={190} data={SALES} labels={DAYS} format={eur} smooth yTicks
          band={{ from: 13, to: 17, label: "Black Friday" }} marks={[{ at: 29, label: "Récord" }]} />
      </Card>
    <div style={{ display: "grid", gap: 14, gridTemplateColumns: "repeat(auto-fit, minmax(min(230px, 100%), 1fr))" }}>
      <Card title="Área"><AreaChart label="Tendencia" data={[3, 5, 4, 7, 6, 9, 8, 12, 10, 14]} /></Card>
      <Card title="Barras"><BarChart label="Por mes" data={[{ label: "Ene", value: 40 }, { label: "Feb", value: 62 }, { label: "Mar", value: 48 }, { label: "Abr", value: 80 }, { label: "May", value: 95 }]} /></Card>
      <Card title="Anillo"><div style={{ display: "grid", placeItems: "center" }}><Donut value={72} label="Objetivo" /></div></Card>
    </div>
    </div>
  );
}
