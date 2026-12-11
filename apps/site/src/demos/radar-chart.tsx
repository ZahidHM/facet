export const meta = { title: "RadarChart", group: "Gráficos", desc: "Radar multi-serie con anillos, leyenda clicable y tooltip por eje (puntero o ←/→)." };
import { Card, RadarChart } from "@facet/react";

export default function Demo() {
  return (
    <div style={{ display: "grid", gap: 14 }}>
      <Card title="Equipo frente a la media del sector">
        <RadarChart label="Puntuación por área, equipo frente a sector" max={100} axes={["Velocidad", "Calidad", "Soporte", "Precio", "Fiabilidad", "Innovación"]}
          series={[{ name: "Nuestro equipo", data: [82, 91, 74, 60, 88, 70] }, { name: "Sector", data: [65, 70, 68, 72, 75, 58] }]} />
      </Card>
    </div>
  );
}
