export const meta = { title: "LineChart", group: "Gráficos", desc: "Líneas multi-serie con curva suave opcional, cursor con tooltip compartido, leyenda clicable (oculta series) y teclado: enfoca el gráfico y usa ←/→." };
import { useState } from "react";
import { Card, LineChart, Switch } from "@facet/react";

const labels = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];
const eur = (v: number) => `${Math.round(v).toLocaleString("es")} €`;
export default function Demo() {
  const [smooth, setSmooth] = useState(true), [area, setArea] = useState(false);
  return (
    <div style={{ display: "grid", gap: 14 }}>
      <div style={{ display: "flex", gap: 24, flexWrap: "wrap" }}>
        <label style={{ display: "inline-flex", gap: 10, alignItems: "center" }}><Switch checked={smooth} onChange={setSmooth} label="Curva suave" /> Curva suave</label>
        <label style={{ display: "inline-flex", gap: 10, alignItems: "center" }}><Switch checked={area} onChange={setArea} label="Relleno" /> Relleno</label>
      </div>
      <Card title="Ingresos por canal">
        <LineChart label="Ingresos por canal en 2025" labels={labels} smooth={smooth} area={area} format={eur} series={[
          { name: "Tienda online", data: [12400, 13100, 12800, 15200, 16800, 16100, 18400, 19900, 19200, 21800, 24500, 28900] },
          { name: "Marketplace", data: [8200, 8900, 9400, 9100, 10800, 11900, 11200, 12600, 13900, 13400, 15200, 17100] },
          { name: "Suscripciones", data: [3100, 3400, 3900, 4600, 5200, 6100, 6800, 7900, 8400, 9300, 10100, 11200] },
        ]} />
      </Card>
      <Card title="Conversión semanal">
        <LineChart label="Conversión semanal" labels={["S1", "S2", "S3", "S4", "S5", "S6", "S7", "S8"]} height={160} format={(v) => `${v} %`} series={[{ name: "Conversión", data: [2.1, 2.4, 2.2, 2.9, 3.1, 2.8, 3.4, 3.6] }]} />
      </Card>
    </div>
  );
}
