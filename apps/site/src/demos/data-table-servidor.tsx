export const meta = { title: "DataTable · servidor", group: "Datos", desc: "Modo manual: la tabla no ordena, filtra ni pagina; avisa de cada cambio y tú devuelves la página actual con el total. Incluye carga, error y reintento." };
import { useEffect, useRef, useState } from "react";
import { Button, DataTable, type DataColumn, type SortState } from "@facet/react";

type Pedido = { id: string; cliente: string; total: number; estado: string };
const TODOS: Pedido[] = Array.from({ length: 237 }, (_, i) => ({ id: `P-${1000 + i}`, cliente: ["Ana Ruiz", "Luis Pardo", "Marta Gil", "Iván Soto", "Nora Vega"][(i * 3) % 5]!, total: ((i * 4217) % 50000) / 100, estado: ["Pagado", "Enviado", "Pendiente"][i % 3]! }));
const cols: DataColumn<Pedido>[] = [
  { id: "id", header: "Pedido", width: 120 }, { id: "cliente", header: "Cliente", width: 200 },
  { id: "total", header: "Total", align: "end", width: 120, cell: ({ value }) => `${(value as number).toFixed(2)} €` },
  { id: "estado", header: "Estado", width: 140, filterable: false },
];
// «API» simulada: filtra, ordena y corta en el servidor
const api = (q: string, sort: SortState, page: number, size: number, fail: boolean) => new Promise<{ rows: Pedido[]; total: number }>((ok, ko) => setTimeout(() => {
  if (fail) return ko(new Error("503"));
  let r = TODOS.filter((p) => !q || `${p.id} ${p.cliente}`.toLowerCase().includes(q.toLowerCase()));
  const s = sort[0]; if (s) r = [...r].sort((a, b) => { const x = a[s.id as keyof Pedido], y = b[s.id as keyof Pedido]; return (x > y ? 1 : x < y ? -1 : 0) * (s.desc ? -1 : 1); });
  ok({ rows: r.slice((page - 1) * size, page * size), total: r.length });
}, 600));

export default function Demo() {
  const [q, setQ] = useState(""), [sort, setSort] = useState<SortState>([]), [page, setPage] = useState(1), [size, setSize] = useState(10);
  const [res, setRes] = useState<{ rows: Pedido[]; total: number }>({ rows: [], total: 0 }), [loading, setLoading] = useState(true), [err, setErr] = useState(false), [fail, setFail] = useState(false), [tick, setTick] = useState(0);
  const calls = useRef(0), [n, setN] = useState(0);
  useEffect(() => {
    let live = true; setLoading(true); setErr(false); calls.current++; setN(calls.current);
    api(q, sort, page, size, fail).then((r) => live && (setRes(r), setLoading(false)), () => live && (setErr(true), setLoading(false)));
    return () => { live = false; };
  }, [q, sort, page, size, fail, tick]);
  return (
    <div style={{ display: "grid", gap: 12 }}>
      <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
        <Button size="sm" variant={fail ? "danger" : "outline"} onClick={() => setFail((f) => !f)}>{fail ? "El servidor falla (clic para arreglar)" : "Simular fallo del servidor"}</Button>
        <span className="fx-muted">Peticiones: {n} · orden: {sort.map((s) => s.id + (s.desc ? "↓" : "↑")).join(", ") || "ninguno"}</span>
      </div>
      <DataTable<Pedido> label="Pedidos" manual data={res.rows} total={res.total} columns={cols} loading={loading} error={err ? "Error 503 al consultar los pedidos." : undefined} onRetry={() => { setFail(false); setTick((t) => t + 1); }}
        sort={sort} onSortChange={setSort} globalFilter={q} onGlobalFilterChange={setQ} page={page} onPageChange={setPage} pageSize={size} onPageSizeChange={setSize} skeletonRows={size > 10 ? 10 : size} exportCsv="pedidos-pagina" />
    </div>
  );
}
