export const meta = { title: "TransactionList, Timeline y Segmented", group: "Datos", desc: "Movimientos con cifra en tabulares y signo, línea de eventos de un pago y control segmentado." };
import { useState } from "react";
import { Badge, Card, EmptyState, Segmented, Timeline, TransactionList } from "@facet/react";

const ALL = [
  { name: "Panadería Ledesma", note: "Cobro con tarjeta", date: "hoy 09:12", amount: 54.2 },
  { name: "Gasolinera Repsol", note: "Combustible", date: "ayer", amount: -54.2 },
  { name: "Lucía Armendáriz", note: "Factura 2026-041", date: "5 dic", amount: 1180, status: <Badge tone="ok">Cobrada</Badge> },
  { name: "Seguro Mapfre", note: "Cuota diciembre", date: "3 dic", amount: -86.5 },
];
export default function Demo() {
  const [f, setF] = useState<"todo" | "in" | "out">("todo");
  const rows = ALL.filter((r) => f === "todo" || (f === "in" ? r.amount > 0 : r.amount < 0));
  return (
    <div style={{ display: "grid", gap: 14, gridTemplateColumns: "repeat(auto-fit, minmax(min(280px, 100%), 1fr))" }}>
      <Card title="Movimientos">
        <div style={{ marginBottom: 10 }}><Segmented label="Filtrar" value={f} onChange={setF} items={[{ id: "todo", label: "Todo" }, { id: "in", label: "Entradas" }, { id: "out", label: "Salidas" }]} /></div>
        {rows.length ? <TransactionList rows={rows} /> : <EmptyState title="Nada por aquí">No hay movimientos de este tipo.</EmptyState>}
      </Card>
      <Card title="Historial de un pago"><Timeline items={[{ title: "Cobrado", time: "10:42", tone: "ok", meta: "Visa 4242" }, { title: "Pendiente de verificación", time: "10:41", tone: "warn" }, { title: "Creado", time: "10:40" }]} /></Card>
    </div>
  );
}
