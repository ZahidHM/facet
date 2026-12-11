export const meta = { title: "Heatmap", group: "Gráficos", desc: "Calendario tipo GitHub (semanas × días) y matriz (filas × columnas). Tooltip al pasar y flechas para recorrer las celdas." };
import { Card, Heatmap } from "@facet/react";

const days = Array.from({ length: 182 }, (_, i) => {
  const d = new Date(Date.UTC(2025, 5, 30) - i * 864e5), wk = d.getUTCDay() % 6 === 0;
  return { date: d.toISOString().slice(0, 10), value: wk ? (i % 5 === 0 ? 2 : 0) : (i * 7919) % 11 > 3 ? 1 + ((i * 31) % 9) : 0 };
});
export default function Demo() {
  return (
    <div style={{ display: "grid", gap: 14 }}>
      <Card title="Cobros por día"><Heatmap label="Cobros por día durante seis meses" days={days} unit="cobros" /></Card>
      <Card title="Tráfico por franja">
        <Heatmap label="Visitas por día de la semana y franja horaria" cols={["00-06", "06-12", "12-18", "18-24"]} rows={["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"]}
          unit="visitas" values={[[12, 88, 120, 70], [10, 92, 131, 76], [14, 95, 128, 81], [11, 90, 140, 84], [18, 85, 150, 130], [42, 60, 110, 160], [38, 50, 80, 90]]} />
      </Card>
    </div>
  );
}
