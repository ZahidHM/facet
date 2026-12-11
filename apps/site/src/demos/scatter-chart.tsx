export const meta = { title: "ScatterChart", group: "Gráficos", desc: "Dispersión y burbujas (si los puntos traen radio). El puntero elige el punto más cercano; con teclado usa las flechas." };
import { Card, ScatterChart } from "@facet/react";

const pts = (seed: number, n: number, bubble = false) => Array.from({ length: n }, (_, i) => {
  const x = 8 + ((i * 37 + seed * 13) % 90), y = 20 + x * 0.6 + (((i * 53 + seed * 29) % 40) - 20);
  return { x, y: Math.round(y), label: `Cliente ${seed}${i + 1}`, ...(bubble ? { r: 10 + ((i * 17 + seed) % 90) } : {}) };
});
export default function Demo() {
  return (
    <div style={{ display: "grid", gap: 14 }}>
      <Card title="Gasto en anuncios vs. ventas">
        <ScatterChart label="Gasto en anuncios frente a ventas por campaña" xTitle="Gasto (miles €)" yTitle="Ventas (miles €)"
          series={[{ name: "España", data: pts(1, 14) }, { name: "México", data: pts(2, 12) }]} />
      </Card>
      <Card title="Clientes por pedidos, ticket medio y volumen">
        <ScatterChart label="Burbujas: pedidos, ticket medio y volumen" xTitle="Pedidos" yTitle="Ticket medio (€)" yFormat={(v) => `${v} €`}
          series={[{ name: "Retail", data: pts(3, 8, true) }, { name: "Mayorista", data: pts(4, 6, true) }, { name: "Online", data: pts(5, 9, true) }]} />
      </Card>
    </div>
  );
}
