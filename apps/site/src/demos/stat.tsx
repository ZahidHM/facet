export const meta = { title: "Stat · indicadores", group: "Datos", desc: "Métrica con variación y pie opcional (aquí, un gráfico de área)." };
import { AreaChart, Stat } from "@facet/react";

export default function Demo() {
  return (
    <div style={{ display: "grid", gap: 14, gridTemplateColumns: "repeat(auto-fit, minmax(min(200px, 100%), 1fr))" }}>
      <Stat label="Ingresos" value="$48.2k" delta={12.4} footer={<AreaChart label="Ingresos 12 semanas" height={56} data={[4, 6, 5, 8, 7, 10, 9, 12, 11, 14, 13, 16]} />} />
      <Stat label="Usuarios" value="2,931" delta={3.1} />
      <Stat label="Cancelaciones" value="1.8%" delta={-0.6} />
    </div>
  );
}
