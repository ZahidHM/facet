export const meta = { title: "ActivityFeed", group: "Datos", desc: "Línea de actividad con avatar, tipo de evento, detalle opcional y «Ver más» (el foco pasa al primer elemento nuevo)." };
import { ActivityFeed, Card, type Activity } from "@facet/react";

const ago = (min: number) => new Date(Date.now() - min * 60000);
const items: Activity[] = [
  { id: "1", who: "Lucía Marín", action: "cobró", target: "240,00 €", type: "payment", time: ago(4) },
  { id: "2", who: "Marco Ruiz", action: "comentó en", target: "Reembolso #918", type: "comment", time: ago(35), detail: "Confirmado el importe con el banco, lo cierro hoy." },
  { id: "3", who: "Sara Gil", action: "creó la factura", target: "#0043", type: "create", time: ago(120) },
  { id: "4", who: "Sistema", action: "detectó un cobro fallido en", target: "Suscripción Pro", type: "alert", time: ago(60 * 5) },
  { id: "5", who: "Marco Ruiz", action: "actualizó los datos de", target: "Estudio Norte", type: "update", time: ago(60 * 26) },
  { id: "6", who: "Lucía Marín", action: "creó el cliente", target: "Café Alba", type: "create", time: ago(60 * 50) },
  { id: "7", who: "Sara Gil", action: "cobró", target: "89,90 €", type: "payment", time: ago(60 * 72) },
  { id: "8", who: "Marco Ruiz", action: "comentó en", target: "Factura #0040", type: "comment", time: ago(60 * 24 * 6), detail: "Pendiente de la orden de compra del cliente." },
];
export default function Demo() {
  return <div style={{ maxWidth: 560 }}><Card title="Actividad reciente"><ActivityFeed items={items} initial={4} step={2} /></Card></div>;
}
