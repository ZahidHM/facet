export const meta = { title: "DataTable", group: "Datos", desc: "Tabla completa: orden (Shift = multi), filtro global y por columna, selección con rango, columnas fijas/redimensionables/ocultables, edición en línea, detalle, paginación o virtualización (5 000 filas), CSV y teclado de rejilla." };
import { useMemo, useState } from "react";
import { Badge, Button, DataTable, type DataColumn } from "@facet/react";

type Row = { id: string; nombre: string; email: string; ciudad: string; estado: "Activo" | "Pendiente" | "Suspendido"; plan: string; importe: number; alta: Date };
const nombres = ["Lucía", "Mateo", "Valentina", "Sofía", "Daniel", "Camila", "Andrés", "Paula", "Martín", "Elena", "Javier", "Carmen"], apell = ["García", "Rodríguez", "López", "Martínez", "Pérez", "Gómez", "Díaz", "Ruiz", "Navarro", "Ortega"];
const ciudades = ["Madrid", "Bogotá", "Ciudad de México", "Lima", "Santiago", "Buenos Aires", "Valencia"], estados = ["Activo", "Pendiente", "Suspendido"] as const, planes = ["Básico", "Pro", "Empresa"];
const make = (n: number): Row[] => Array.from({ length: n }, (_, i) => {
  const nm = nombres[(i * 7) % 12]!, ap = apell[(i * 3) % 10]!;
  return { id: `c${i + 1}`, nombre: `${nm} ${ap}`, email: `${nm}.${ap}${i}@ejemplo.com`.toLowerCase().normalize("NFD").replace(/\p{M}/gu, ""), ciudad: ciudades[(i * 5) % 7]!, estado: estados[(i * 11) % 3 === 0 ? 1 : i % 9 === 0 ? 2 : 0], plan: planes[i % 3]!, importe: Math.round(((i * 7919) % 90000) + 500) / 100, alta: new Date(2024, i % 12, 1 + (i % 28)) };
});
const tone = { Activo: "ok", Pendiente: "warn", Suspendido: "bad" } as const;

export default function Demo() {
  const [rows, setRows] = useState(() => make(5000)), [big, setBig] = useState(true);
  const [state, setState] = useState<"ok" | "loading" | "error" | "empty">("ok");
  const [log, setLog] = useState("");
  const eur = useMemo(() => new Intl.NumberFormat("es", { style: "currency", currency: "EUR" }), []);
  const columns: DataColumn<Row>[] = [
    { id: "nombre", header: "Cliente", width: 200, pin: "left", editable: true, hideable: false },
    { id: "email", header: "Correo", width: 240 },
    { id: "ciudad", header: "Ciudad", width: 160, filterOptions: ciudades.map((c) => ({ value: c, label: c })) },
    { id: "estado", header: "Estado", width: 140, filterOptions: estados.map((c) => ({ value: c, label: c })), cell: ({ value }) => <Badge tone={tone[value as Row["estado"]]}>{String(value)}</Badge> },
    { id: "plan", header: "Plan", width: 130, editable: true, type: "select", options: planes.map((p) => ({ value: p, label: p })) },
    { id: "importe", header: "Importe", width: 130, align: "end", editable: true, type: "number", validate: (v) => (Number(v) < 0 ? "No puede ser negativo" : null), cell: ({ value }) => eur.format(value as number), csv: (r) => r.importe },
    { id: "alta", header: "Alta", width: 130, align: "end" },
    { id: "acc", header: "", label: "Acciones", width: 90, pin: "right", sortable: false, filterable: false, resizable: false, hideable: false, accessor: () => null, cell: ({ row }) => <Button size="sm" variant="ghost" onClick={() => setLog(`Abrir ${row.nombre}`)}>Abrir</Button> },
  ];
  return (
    <div style={{ display: "grid", gap: 12 }}>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
        <Button size="sm" variant="outline" onClick={() => { setBig((b) => !b); setRows(make(big ? 40 : 5000)); }}>{big ? "Pasar a 40 filas" : "Volver a 5 000 filas"}</Button>
        {(["ok", "loading", "error", "empty"] as const).map((s) => <Button key={s} size="sm" variant={state === s ? "primary" : "ghost"} onClick={() => setState(s)}>{{ ok: "Datos", loading: "Cargando", error: "Error", empty: "Vacío" }[s]}</Button>)}
        <span className="fx-muted">{log || "Doble clic o Enter en Cliente, Plan e Importe para editar. Shift+clic en cabecera = orden múltiple."}</span>
      </div>
      <DataTable<Row> key={big ? "v" : "p"}
        label="Clientes" data={state === "empty" ? [] : rows} columns={columns} selectable pageSize={big ? false : 10} maxHeight={460}
        loading={state === "loading"} error={state === "error" ? "El servidor no respondió a tiempo." : undefined} onRetry={() => setState("ok")}
        empty={<><b>Aún no hay clientes</b><span className="fx-muted">Cuando importes tu cartera aparecerán aquí.</span></>}
        defaultSort={[{ id: "estado", desc: false }, { id: "importe", desc: true }]}
        renderDetail={(r) => <div><b>{r.nombre}</b><p className="fx-muted" style={{ margin: "4px 0" }}>{r.email} · {r.ciudad} · cliente desde {r.alta.toLocaleDateString("es")}</p></div>}
        onCellEdit={({ row, columnId, value }) => { setRows((rs) => rs.map((r) => (r.id === row.id ? { ...r, [columnId]: value } : r))); setLog(`Editado ${row.nombre}: ${columnId} = ${String(value)}`); }}
        bulkActions={({ ids, clear }) => <><Button size="sm" variant="outline" onClick={() => { setRows((rs) => rs.map((r) => (ids.includes(r.id) ? { ...r, estado: "Suspendido" } : r))); clear(); }}>Suspender</Button><Button size="sm" variant="danger" onClick={() => { setRows((rs) => rs.filter((r) => !ids.includes(r.id))); clear(); }}>Eliminar</Button></>}
        exportCsv="clientes"
      />
    </div>
  );
}
