export const meta = { title: "Funnel", group: "Gráficos", desc: "Embudo de conversión: valor, porcentaje del total y conversión desde la etapa anterior." };
import { Card, Funnel } from "@facet/react";

export default function Demo() {
  return (
    <Card title="Del anuncio al pago">
      <Funnel label="Embudo de compra" stages={[
        { label: "Visitas", value: 48200 }, { label: "Ven un producto", value: 31400 }, { label: "Añaden al carrito", value: 9800 },
        { label: "Inician el pago", value: 5100 }, { label: "Pago completado", value: 3900 },
      ]} />
    </Card>
  );
}
