export const meta = { title: "Table", group: "Datos", desc: "Tabla tipada con columnas personalizadas, números alineados y scroll horizontal en móvil." };
import { Avatar, Badge, Table } from "@facet/react";

type Row = { id: string; name: string; plan: string; status: "ok" | "warn" | "bad"; mrr: number };
const rows: Row[] = [
  { id: "1", name: "Ana Ruiz", plan: "Equipo", status: "ok", mrr: 480 },
  { id: "2", name: "Luis Mora", plan: "Pro", status: "warn", mrr: 129 },
  { id: "3", name: "Sofía Paz", plan: "Pro", status: "ok", mrr: 129 },
  { id: "4", name: "Iván Cruz", plan: "Gratis", status: "bad", mrr: 0 },
];
const label = { ok: "Activo", warn: "Pendiente", bad: "Suspendido" };

export default function Demo() {
  return (
    <Table<Row> rows={rows} rowKey={(r) => r.id} columns={[
      { key: "name", header: "Cliente", render: (r) => <span style={{ display: "inline-flex", gap: 10, alignItems: "center" }}><Avatar name={r.name} size="sm" />{r.name}</span> },
      { key: "plan", header: "Plan" },
      { key: "status", header: "Estado", render: (r) => <Badge tone={r.status} dot>{label[r.status]}</Badge> },
      { key: "mrr", header: "MRR", num: true, render: (r) => `$${r.mrr}` },
    ]} />
  );
}
