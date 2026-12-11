import { useCallback, useDeferredValue, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent as RKE, type PointerEvent as RPE, type ReactNode } from "react";
import { cx } from "../lib/cx";
import { useFloat } from "./float";

/* ───────── utilidades ───────── */
const coll = new Intl.Collator("es", { numeric: true, sensitivity: "base" });
const norm = (s: unknown) => String(s ?? "").normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
const isNil = (v: unknown) => v == null || v === "" || (typeof v === "number" && Number.isNaN(v));

function useCtl<V>(value: V | undefined, def: V, on?: (v: V) => void) {
  const [inner, setInner] = useState(def), ctl = value !== undefined, cur = ctl ? value : inner;
  const ref = useRef(cur), onRef = useRef(on); ref.current = cur; onRef.current = on;
  const set = useCallback((n: V | ((p: V) => V)) => {
    const v = typeof n === "function" ? (n as (p: V) => V)(ref.current) : n;
    ref.current = v; if (!ctl) setInner(v); onRef.current?.(v);
  }, [ctl]);
  return [cur, set] as const;
}

const Ic = ({ d, s = 14 }: { d: string; s?: number }) => <svg viewBox="0 0 16 16" width={s} height={s} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;
const UP = "M8 13V3m-4 4 4-4 4 4", DOWN = "M8 3v10m-4-4 4 4 4-4", CHEV = "m6 3 5 5-5 5", PREV = "m10 3-5 5 5 5";

/* ───────── tipos ───────── */
export type SortState = { id: string; desc: boolean }[];
export type Density = "compact" | "comfortable";
export type DataColumn<T> = {
  id: string;
  /** Contenido de la cabecera. */
  header?: ReactNode;
  /** Texto plano (menús, CSV). Por defecto `header` si es texto, si no `id`. */
  label?: string;
  /** Clave de la fila o función que devuelve el valor. Por defecto `row[id]`. */
  accessor?: keyof T | ((row: T) => unknown);
  cell?: (c: { value: unknown; row: T; index: number }) => ReactNode;
  width?: number; align?: "start" | "center" | "end";
  sortable?: boolean; sortFn?: (a: T, b: T) => number;
  filterable?: boolean; filterOptions?: { value: string; label: string }[];
  pin?: "left" | "right"; hideable?: boolean; resizable?: boolean;
  editable?: boolean; type?: "text" | "number" | "select"; options?: { value: string; label: string }[]; validate?: (v: unknown) => string | null | undefined;
  /** Valor exportado a CSV. */
  csv?: (row: T) => string | number | null | undefined;
};

export type DataTableProps<T> = {
  data: T[]; columns: DataColumn<T>[];
  getRowId?: (row: T, index: number) => string;
  label?: string; className?: string; style?: CSSProperties;
  /** Alto máximo del área con scroll (número = px). Con más filas se virtualiza. */
  maxHeight?: number | string;
  density?: Density; defaultDensity?: Density; onDensityChange?: (d: Density) => void;
  sort?: SortState; defaultSort?: SortState; onSortChange?: (s: SortState) => void;
  globalFilter?: string; defaultGlobalFilter?: string; onGlobalFilterChange?: (q: string) => void;
  columnFilters?: Record<string, string>; defaultColumnFilters?: Record<string, string>; onColumnFiltersChange?: (f: Record<string, string>) => void;
  search?: boolean; searchPlaceholder?: string;
  selectable?: boolean; selected?: string[]; defaultSelected?: string[]; onSelectedChange?: (ids: string[]) => void;
  bulkActions?: (s: { ids: string[]; rows: T[]; clear: () => void }) => ReactNode;
  /** Tamaño de página; `false` = sin paginar (virtualizado). */
  pageSize?: number | false; pageSizes?: number[]; onPageSizeChange?: (n: number) => void;
  page?: number; defaultPage?: number; onPageChange?: (p: number) => void;
  /** Modo servidor: ordenar/filtrar/paginar lo hace quien llama; `data` es la página actual y `total` el recuento. */
  manual?: boolean; total?: number;
  renderDetail?: (row: T) => ReactNode; detailHeight?: number;
  onCellEdit?: (e: { row: T; columnId: string; value: unknown }) => void;
  defaultHidden?: string[]; defaultPinned?: Record<string, "left" | "right">;
  loading?: boolean; skeletonRows?: number;
  error?: ReactNode; onRetry?: () => void;
  empty?: ReactNode;
  exportCsv?: boolean | string; csvSeparator?: string;
  /** Contenido extra en la barra de herramientas. */
  actions?: ReactNode;
};

type Nav<T> = { k: "sel" } | { k: "exp" } | { k: "col"; col: DataColumn<T> };
const SEL_W = 48, EXP_W = 44;

const getVal = <T,>(c: DataColumn<T>, row: T): unknown => typeof c.accessor === "function" ? c.accessor(row) : (row as Record<string, unknown>)[String(c.accessor ?? c.id)];
const txt = <T,>(c: DataColumn<T>, row: T): string => {
  const v = c.csv ? c.csv(row) : getVal(c, row);
  return v instanceof Date ? v.toLocaleDateString("es") : typeof v === "object" && v !== null ? "" : typeof v === "boolean" ? (v ? "Sí" : "No") : String(v ?? "");
};
const colLabel = <T,>(c: DataColumn<T>) => c.label ?? (typeof c.header === "string" ? c.header : c.id);
const fmt = (v: unknown): ReactNode => v == null ? "" : v instanceof Date ? v.toLocaleDateString("es") : typeof v === "boolean" ? (v ? "Sí" : "No") : typeof v === "object" ? "" : String(v);
function cmpVals(a: unknown, b: unknown, desc: boolean) {
  const na = isNil(a), nb = isNil(b);
  if (na || nb) return na && nb ? 0 : na ? 1 : -1; // vacíos siempre al final
  const d = typeof a === "number" && typeof b === "number" ? a - b : a instanceof Date && b instanceof Date ? +a - +b : typeof a === "boolean" && typeof b === "boolean" ? +a - +b : coll.compare(String(a), String(b));
  return desc ? -d : d;
}
function csvCell(v: unknown, sep: string) {
  let s = v == null ? "" : v instanceof Date ? v.toISOString().slice(0, 10) : String(v);
  if (typeof v === "string" && /^[=+\-@\t\r]/.test(s) && Number.isNaN(Number(s))) s = "'" + s; // evita fórmulas al abrir en Excel
  return new RegExp(`["${sep}\\n\\r]`).test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/* ───────── editor de celda ───────── */
function CellEditor<T>({ col, value, onCommit, onCancel }: { col: DataColumn<T>; value: unknown; onCommit: (v: unknown) => void; onCancel: () => void }) {
  const [v, setV] = useState(value == null ? "" : String(value)), [err, setErr] = useState(""), done = useRef(false), ref = useRef<HTMLInputElement & HTMLSelectElement>(null);
  useEffect(() => { ref.current?.focus(); ref.current?.select?.(); }, []);
  const commit = (raw = v) => {
    if (done.current) return true;
    let out: unknown = raw;
    if (col.type === "number") { out = raw.trim() === "" ? NaN : Number(raw.replace(",", ".")); if (Number.isNaN(out)) { setErr("Introduce un número"); return false; } }
    const m = col.validate?.(out); if (m) { setErr(m); return false; }
    done.current = true; onCommit(out); return true;
  };
  const cancel = () => { if (!done.current) { done.current = true; onCancel(); } };
  const common = { ref, "aria-label": `Editar ${colLabel(col)}`, "aria-invalid": err ? true : undefined, title: err || undefined, className: "fx-dg__edit" };
  return (
    <>
      {col.type === "select" ? (
        <select {...common} value={v} onChange={(e) => { setV(e.target.value); commit(e.target.value); }} onBlur={cancel} onKeyDown={(e) => { if (e.key === "Escape") { e.stopPropagation(); cancel(); } }}>
          {col.options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      ) : (
        <input {...common} type="text" inputMode={col.type === "number" ? "decimal" : undefined} value={v} onChange={(e) => { setV(e.target.value); setErr(""); }}
          onBlur={() => { if (!commit()) cancel(); }}
          onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); commit(); } else if (e.key === "Escape") { e.stopPropagation(); cancel(); } }} />
      )}
      {err && <span className="fx-dg__sr" role="alert">{err}</span>}
    </>
  );
}

/* ───────── DataTable ───────── */
export function DataTable<T>(p: DataTableProps<T>) {
  const { data, columns, manual, selectable, renderDetail, onCellEdit, label = "Tabla de datos", maxHeight = 520, detailHeight = 132, pageSizes = [10, 25, 50, 100], csvSeparator = ",", skeletonRows = 8 } = p;
  const getRowId = p.getRowId ?? ((r: T, i: number) => String((r as { id?: unknown }).id ?? i));
  const uid = useId();
  const [density, setDensity] = useCtl(p.density, p.defaultDensity ?? "comfortable", p.onDensityChange);
  const [sort, setSortRaw] = useCtl<SortState>(p.sort, p.defaultSort ?? [], p.onSortChange);
  const [gf, setGfRaw] = useCtl(p.globalFilter, p.defaultGlobalFilter ?? "", p.onGlobalFilterChange);
  const [cf, setCfRaw] = useCtl<Record<string, string>>(p.columnFilters, p.defaultColumnFilters ?? {}, p.onColumnFiltersChange);
  const [selIds, setSel] = useCtl<string[]>(p.selected, p.defaultSelected ?? [], p.onSelectedChange);
  const [page, setPage] = useCtl(p.page, p.defaultPage ?? 1, p.onPageChange);
  const [ps, setPs] = useCtl<number>(undefined, typeof p.pageSize === "number" ? p.pageSize : 25, p.onPageSizeChange);
  const paginated = p.pageSize !== false;
  const [hidden, setHidden] = useState<string[]>(p.defaultHidden ?? []);
  const [widths, setWidths] = useState<Record<string, number>>({});
  const [expanded, setExpanded] = useState<string[]>([]);
  const [showFilters, setShowFilters] = useState(!!Object.values(p.defaultColumnFilters ?? {}).some(Boolean));
  const [edit, setEdit] = useState<{ id: string; col: string } | null>(null);
  const [foc, setFoc] = useState({ r: 0, c: 0 }), pending = useRef(false), lastSel = useRef(-1);
  const [st, setSt] = useState(0), [vp, setVp] = useState({ h: 480, w: 800 });
  const [note, setNote] = useState("");
  const [vopen, setVopen] = useState(false), vbtn = useRef<HTMLButtonElement>(null);
  const fl = useFloat({ open: vopen, anchor: vbtn, onClose: () => { setVopen(false); vbtn.current?.focus(); }, placement: "bottom-end" });
  const scroller = useRef<HTMLDivElement>(null);
  const [coarse, setCoarse] = useState(() => typeof matchMedia !== "undefined" && matchMedia("(pointer: coarse)").matches);
  useEffect(() => { const m = matchMedia("(pointer: coarse)"), f = () => setCoarse(m.matches); m.addEventListener("change", f); return () => m.removeEventListener("change", f); }, []);
  const rh = coarse ? (density === "compact" ? 48 : 56) : density === "compact" ? 36 : 48;

  const [pins] = useState(p.defaultPinned ?? {});
  const vis = useMemo(() => columns.filter((c) => !hidden.includes(c.id)), [columns, hidden]);
  const byId = useMemo(() => Object.fromEntries(columns.map((c) => [c.id, c])), [columns]);
  const pinOf = (c: DataColumn<T>) => c.pin ?? pins[c.id];
  const wOf = (c: DataColumn<T>) => widths[c.id] ?? c.width ?? 160;

  const setSort = (s: SortState | ((p: SortState) => SortState)) => { setSortRaw(s); setPage(1); };
  const setGf = (q: string) => { setGfRaw(q); setPage(1); };
  const setCf = (f: Record<string, string>) => { setCfRaw(f); setPage(1); };

  /* datos: filtrar → ordenar → paginar */
  const dgf = useDeferredValue(gf);
  const view = useMemo(() => {
    if (manual) return data;
    let r = data;
    const q = norm(dgf).trim(), cfs = Object.entries(cf).filter(([, v]) => v);
    if (q || cfs.length) r = r.filter((row) => (!q || vis.some((c) => norm(txt(c, row)).includes(q))) && cfs.every(([id, v]) => { const c = byId[id]; if (!c) return true; return c.filterOptions ? txt(c, row) === v : norm(txt(c, row)).includes(norm(v)); }));
    if (sort.length) r = [...r].sort((a, b) => { for (const s of sort) { const c = byId[s.id]; if (!c) continue; const d = c.sortFn ? c.sortFn(a, b) * (s.desc ? -1 : 1) : cmpVals(getVal(c, a), getVal(c, b), s.desc); if (d) return d; } return 0; });
    return r;
  }, [data, manual, dgf, cf, sort, vis, byId]);
  const total = manual ? (p.total ?? data.length) : view.length;
  const pageCount = paginated ? Math.max(1, Math.ceil(total / ps)) : 1, pg = Math.min(Math.max(1, page), pageCount);
  const rows = useMemo(() => manual || !paginated ? view : view.slice((pg - 1) * ps, pg * ps), [view, manual, paginated, pg, ps]);
  const ids = useMemo(() => rows.map(getRowId), [rows]); // eslint-disable-line react-hooks/exhaustive-deps
  const n = rows.length, from = paginated ? (pg - 1) * ps : 0;
  const selSet = useMemo(() => new Set(selIds), [selIds]);
  const nSelPage = ids.filter((i) => selSet.has(i)).length, allPage = n > 0 && nSelPage === n;
  const filtersActive = !!norm(gf).trim() || Object.values(cf).some(Boolean);

  /* columnas de navegación (orden: sel, exp, fijas izq, centro, fijas der) */
  const nav = useMemo(() => {
    const L = vis.filter((c) => pinOf(c) === "left"), R = vis.filter((c) => pinOf(c) === "right"), M = vis.filter((c) => !pinOf(c));
    return [...(selectable ? [{ k: "sel" } as Nav<T>] : []), ...(renderDetail ? [{ k: "exp" } as Nav<T>] : []), ...[...L, ...M, ...R].map((col) => ({ k: "col", col }) as Nav<T>)];
  }, [vis, selectable, renderDetail, pins]); // eslint-disable-line react-hooks/exhaustive-deps
  const nW = (x: Nav<T>) => x.k === "sel" ? SEL_W : x.k === "exp" ? EXP_W : wOf(x.col);
  const place = useMemo(() => {
    const out: { side?: "l" | "r"; off: number; edge?: boolean; lead?: boolean }[] = nav.map(() => ({ off: 0 }));
    let acc = 0, lastL = -1, firstR = -1;
    nav.forEach((x, i) => { const pin = x.k === "col" ? pinOf(x.col) : "left"; if (pin === "left") { out[i] = { side: "l", off: acc }; acc += nW(x); lastL = i; } });
    acc = 0;
    for (let i = nav.length - 1; i >= 0; i--) { const x = nav[i]!; if (x.k === "col" && pinOf(x.col) === "right") { out[i] = { side: "r", off: acc }; acc += nW(x); firstR = i; } }
    if (lastL >= 0 && nav.some((x) => x.k === "col" && pinOf(x.col) === "left")) out[lastL]!.edge = true;
    if (firstR >= 0) out[firstR]!.edge = true;
    const lead = nav.findIndex((x, i) => x.k === "col" && !out[i]!.side);
    if (lead >= 0) out[lead] = { ...out[lead]!, lead: true, off: nav.reduce((s, x, i) => out[i]!.side === "l" ? s + nW(x) : s, 0) };
    return out;
  }, [nav, widths, pins]); // eslint-disable-line react-hooks/exhaustive-deps
  const padL = nav.reduce((s, x, i) => place[i]!.side === "l" ? s + nW(x) : s, 0), padR = nav.reduce((s, x, i) => place[i]!.side === "r" ? s + nW(x) : s, 0);
  const cols = nav.map((x, i) => place[i]!.side || x.k !== "col" ? `${nW(x)}px` : `minmax(${nW(x)}px, ${nW(x)}fr)`).join(" ");
  const minW = nav.reduce((s, x) => s + nW(x), 0);
  const cellProps = (i: number) => {
    const pl = place[i]!;
    return { className: cx("fx-dg__c", pl.side && "is-pin", pl.edge && (pl.side === "l" ? "is-edge-l" : "is-edge-r"), pl.lead && "is-lead"), style: (pl.side === "l" ? { left: pl.off } : pl.side === "r" ? { right: pl.off } : pl.lead ? { "--_lead": `${pl.off}px` } : undefined) as CSSProperties | undefined };
  };

  /* virtualización (alto de fila fijo; el detalle expandido tiene alto fijo) */
  const expIdx = useMemo(() => renderDetail ? ids.flatMap((id, i) => expanded.includes(id) ? [i] : []) : [], [ids, expanded, renderDetail]);
  const topOf = (i: number) => { let k = 0; for (const e of expIdx) { if (e < i) k++; else break; } return i * rh + k * detailHeight; };
  const bodyH = n * rh + expIdx.length * detailHeight;
  const OV = 6, headH = rh * (showFilters ? 2 : 1);
  let s0 = 0, e0 = 0;
  if (n > 0) {
    let lo = 0, hi = n - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (topOf(m) <= st) lo = m; else hi = m - 1; }
    s0 = Math.max(0, lo - OV); e0 = lo; while (e0 < n && topOf(e0) < st + vp.h) e0++; e0 = Math.min(n, e0 + OV);
  }
  const idx: number[] = []; for (let i = s0; i < e0; i++) idx.push(i);
  if (foc.r >= 0 && foc.r < n && (foc.r < s0 || foc.r >= e0)) idx.push(foc.r);

  useLayoutEffect(() => {
    const el = scroller.current; if (!el) return;
    const ro = new ResizeObserver(() => setVp({ h: el.clientHeight, w: el.clientWidth })); ro.observe(el); setVp({ h: el.clientHeight, w: el.clientWidth });
    return () => ro.disconnect();
  }, []);
  useEffect(() => { if (scroller.current) scroller.current.scrollTop = 0; }, [pg, ps]);
  useEffect(() => { lastSel.current = -1; }, [pg, ps, dgf, cf]);
  useEffect(() => { if (foc.c >= nav.length) setFoc((f) => ({ ...f, c: Math.max(0, nav.length - 1) })); if (foc.r >= n) setFoc((f) => ({ ...f, r: Math.max(n ? 0 : -1, n - 1) })); }, [nav.length, n]); // eslint-disable-line react-hooks/exhaustive-deps

  /* foco de rejilla */
  useEffect(() => {
    if (!pending.current) return;
    const el = scroller.current; if (!el) return;
    if (foc.r >= 0) {
      const t = topOf(foc.r);
      if (t < el.scrollTop) el.scrollTop = t; else if (headH + t + rh > el.scrollTop + el.clientHeight) el.scrollTop = headH + t + rh - el.clientHeight;
    } else el.scrollTop = 0;
    const cell = el.querySelector<HTMLElement>(`[data-r="${foc.r}"][data-c="${foc.c}"]`);
    if (cell) { cell.focus(); pending.current = false; }
  });
  const goto = (r: number, c: number) => { pending.current = true; setFoc({ r, c }); };

  /* acciones */
  const toggleSort = (id: string, multi: boolean) => {
    const col = byId[id]; if (!col) return;
    setSort((prev) => {
      const cur = prev.find((s) => s.id === id);
      if (!cur) return multi ? [...prev, { id, desc: false }] : [{ id, desc: false }];
      if (!cur.desc) return multi ? prev.map((s) => s.id === id ? { id, desc: true } : s) : [{ id, desc: true }];
      return multi ? prev.filter((s) => s.id !== id) : [];
    });
    const cur = sort.find((s) => s.id === id);
    setNote(`Ordenado por ${colLabel(col)}, ${!cur ? "ascendente" : !cur.desc ? "descendente" : "sin orden"}`);
  };
  const toggleRow = (i: number, shift: boolean) => {
    const id = ids[i]!, on = !selSet.has(id), next = new Set(selSet);
    if (shift && lastSel.current >= 0) for (let k = Math.min(lastSel.current, i); k <= Math.max(lastSel.current, i); k++) on ? next.add(ids[k]!) : next.delete(ids[k]!);
    else on ? next.add(id) : next.delete(id);
    lastSel.current = i; setSel([...next]);
  };
  const toggleAll = () => { const next = new Set(selSet); ids.forEach((i) => allPage ? next.delete(i) : next.add(i)); setSel([...next]); };
  const toggleExp = (id: string) => setExpanded((e) => e.includes(id) ? e.filter((x) => x !== id) : [...e, id]);
  const startEdit = (r: number, col: DataColumn<T>) => { setEdit({ id: ids[r]!, col: col.id }); };
  const endEdit = (r: number, c: number) => { setEdit(null); goto(r, c); };
  const resizeBy = (col: DataColumn<T>, w: number) => setWidths((x) => ({ ...x, [col.id]: Math.max(col.width ? Math.min(60, col.width) : 60, Math.round(w)) }));
  const exportCsv = () => {
    const src = manual ? data : view, cs = vis;
    const lines = [cs.map((c) => csvCell(colLabel(c), csvSeparator)).join(csvSeparator), ...src.map((r) => cs.map((c) => csvCell(c.csv ? c.csv(r) : getVal(c, r), csvSeparator)).join(csvSeparator))];
    const url = URL.createObjectURL(new Blob(["﻿" + lines.join("\r\n")], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a"); a.href = url; a.download = (typeof p.exportCsv === "string" ? p.exportCsv : "datos") + ".csv"; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const startResize = (e: RPE<HTMLElement>, col: DataColumn<T>) => {
    e.preventDefault(); e.stopPropagation();
    const x0 = e.clientX, w0 = (e.currentTarget.parentElement as HTMLElement).getBoundingClientRect().width, el = e.currentTarget;
    el.setPointerCapture(e.pointerId);
    const mv = (m: PointerEvent) => resizeBy(col, w0 + m.clientX - x0), up = () => { el.removeEventListener("pointermove", mv); el.removeEventListener("pointerup", up); el.removeEventListener("pointercancel", up); };
    el.addEventListener("pointermove", mv); el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up);
  };

  const onKey = (e: RKE<HTMLDivElement>) => {
    const t = e.target as HTMLElement;
    if (t.dataset.c === undefined || t.dataset.r === undefined) return;
    const r = +t.dataset.r, c = +t.dataset.c, last = n - 1, lastC = nav.length - 1, x = nav[c]!;
    let nr = r, nc = c, handled = true;
    switch (e.key) {
      case "ArrowDown": nr = Math.min(last, r + 1); break;
      case "ArrowUp": nr = Math.max(-1, r - 1); break;
      case "ArrowRight": if (e.altKey && r < 0 && x.k === "col") { resizeBy(x.col, wOf(x.col) + 16); return e.preventDefault(); } nc = Math.min(lastC, c + 1); break;
      case "ArrowLeft": if (e.altKey && r < 0 && x.k === "col") { resizeBy(x.col, wOf(x.col) - 16); return e.preventDefault(); } nc = Math.max(0, c - 1); break;
      case "Home": nc = 0; if (e.ctrlKey) nr = -1; break;
      case "End": nc = lastC; if (e.ctrlKey) nr = last; break;
      case "PageDown": nr = Math.min(last, r + 10); break;
      case "PageUp": nr = Math.max(-1, r - 10); break;
      case "Enter": case " ": case "F2": {
        if (e.key === " " && x.k === "col" && r >= 0 && !selectable) { handled = false; break; }
        if (r < 0) { if (x.k === "sel") toggleAll(); else if (x.k === "col" && x.col.sortable !== false) toggleSort(x.col.id, e.shiftKey); }
        else if (x.k === "sel") toggleRow(r, e.shiftKey);
        else if (x.k === "exp") toggleExp(ids[r]!);
        else if (x.k === "col" && x.col.editable && e.key !== " ") startEdit(r, x.col);
        else if (e.key === " " && selectable) toggleRow(r, e.shiftKey);
        else handled = false;
        if (handled) e.preventDefault();
        return;
      }
      default: handled = false;
    }
    if (handled) { e.preventDefault(); if (nr !== r || nc !== c) goto(nr, nc); }
  };
  const onFocus = (e: React.FocusEvent<HTMLDivElement>) => {
    const t = e.target as HTMLElement;
    if (t.dataset.r !== undefined && t.dataset.c !== undefined && (foc.r !== +t.dataset.r || foc.c !== +t.dataset.c)) setFoc({ r: +t.dataset.r, c: +t.dataset.c });
  };

  /* ───── render ───── */
  const selRows = selIds.length ? rows.filter((_, i) => selSet.has(ids[i]!)) : [];
  const stateBox = p.error ? "error" : loadingEmpty();
  function loadingEmpty() { return p.loading ? "loading" : n === 0 ? "empty" : null; }
  const rowBase = filtersActive_rowBase(showFilters);
  function filtersActive_rowBase(f: boolean) { return f ? 3 : 2; }
  const sortOf = (id: string) => sort.findIndex((s) => s.id === id);
  const setFilter = (id: string, v: string) => setCf({ ...cf, [id]: v });
  const nCf = Object.values(cf).filter(Boolean).length;

  const dataCell = (x: Extract<Nav<T>, { k: "col" }>, i: number, r: number, row: T, id: string) => {
    const col = x.col, cp = cellProps(i), val = getVal(col, row), editing = edit?.id === id && edit.col === col.id;
    return (
      <div key={col.id} role="gridcell" data-r={r} data-c={i} tabIndex={foc.r === r && foc.c === i ? 0 : -1} {...cp} className={cx(cp.className, col.align && `is-${col.align}`, col.editable && "is-editable", editing && "is-editing")}
        aria-readonly={col.editable ? undefined : true} onDoubleClick={() => col.editable && !editing && startEdit(r, col)}>
        {editing ? <CellEditor col={col} value={val} onCommit={(v) => { onCellEdit?.({ row, columnId: col.id, value: v }); endEdit(r, i); }} onCancel={() => endEdit(r, i)} />
          : col.cell ? col.cell({ value: val, row, index: from + r }) : fmt(val)}
      </div>
    );
  };

  return (
    <div className={cx("fx-dg", p.className)} style={p.style} data-density={density}>
      <div className="fx-dg__bar">
        {selIds.length > 0 ? (
          <div className="fx-dg__bulk" role="region" aria-label="Acciones masivas">
            <b>{selIds.length} {selIds.length === 1 ? "seleccionada" : "seleccionadas"}</b>
            {!manual && allPage && view.length > n && selIds.length < view.length && <button type="button" className="fx-dg__link" onClick={() => setSel([...new Set([...selIds, ...view.map(getRowId)])])}>Seleccionar las {view.length.toLocaleString("es")}</button>}
            {p.bulkActions?.({ ids: selIds, rows: selRows, clear: () => setSel([]) })}
            <button type="button" className="fx-btn fx-btn--ghost fx-btn--sm" onClick={() => setSel([])}>Limpiar</button>
          </div>
        ) : p.search !== false && (
          <div className="fx-input-wrap fx-dg__search">
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true"><circle cx="7" cy="7" r="4.5" /><path d="m10.5 10.5 3 3" /></svg>
            <input className="fx-input" type="search" value={gf} onChange={(e) => setGf(e.target.value)} placeholder={p.searchPlaceholder ?? "Buscar…"} aria-label="Buscar en la tabla" />
          </div>
        )}
        <div className="fx-dg__tools">
          {p.actions}
          <button type="button" className="fx-btn fx-btn--outline fx-btn--sm" aria-pressed={showFilters} onClick={() => setShowFilters((s) => !s)}>Filtros{nCf > 0 && <span className="fx-dg__badge">{nCf}</span>}</button>
          <button ref={vbtn} type="button" className="fx-btn fx-btn--outline fx-btn--sm" aria-haspopup="dialog" aria-expanded={vopen} onClick={() => setVopen((o) => !o)}>Vista</button>
          {p.exportCsv !== false && <button type="button" className="fx-btn fx-btn--outline fx-btn--sm" onClick={exportCsv}>Exportar CSV</button>}
        </div>
        <div ref={fl.ref} popover="manual" className="fx-pop fx-dg__view" style={fl.style} role="dialog" aria-label="Vista de la tabla">
          <div className="fx-pop__lbl">Densidad</div>
          <div role="radiogroup" aria-label="Densidad" className="fx-dg__seg">
            {(["compact", "comfortable"] as const).map((d) => <button key={d} type="button" role="radio" aria-checked={density === d} onClick={() => setDensity(d)}>{d === "compact" ? "Compacta" : "Cómoda"}</button>)}
          </div>
          <div className="fx-pop__sep" />
          <div className="fx-pop__lbl">Columnas</div>
          {columns.map((c) => <label key={c.id} className="fx-dg__opt"><input type="checkbox" className="fx-dg__chk" checked={!hidden.includes(c.id)} disabled={c.hideable === false || (!hidden.includes(c.id) && vis.length === 1)} onChange={(e) => setHidden((h) => e.target.checked ? h.filter((x) => x !== c.id) : [...h, c.id])} />{colLabel(c)}</label>)}
        </div>
      </div>

      <div ref={scroller} className="fx-dg__scroll" role="grid" aria-label={label} aria-rowcount={total + 1} aria-colcount={nav.length} aria-multiselectable={selectable || undefined} aria-busy={p.loading || undefined}
        style={{ "--rh": `${rh}px`, "--cols": cols, "--minw": `${minW}px`, "--vw": `${vp.w}px`, maxHeight, scrollPaddingLeft: padL, scrollPaddingRight: padR, scrollPaddingTop: headH } as CSSProperties}
        onScroll={(e) => { const v = Math.floor(e.currentTarget.scrollTop / rh) * rh; if (v !== st) setSt(v); }} onKeyDown={onKey} onFocus={onFocus}>
        <div className="fx-dg__head" role="rowgroup">
          <div role="row" aria-rowindex={1} className="fx-dg__row fx-dg__row--h">
            {nav.map((x, i) => {
              const cp = cellProps(i), common = { "data-r": -1, "data-c": i, tabIndex: foc.r === -1 && foc.c === i ? 0 : -1, role: "columnheader" as const };
              if (x.k === "sel") return <div key="sel" {...common} {...cp} aria-label="Seleccionar todas las filas de la página" onClick={toggleAll}><input type="checkbox" className="fx-dg__chk" tabIndex={-1} readOnly checked={allPage} aria-label="Seleccionar todas" ref={(el) => { if (el) el.indeterminate = nSelPage > 0 && !allPage; }} /></div>;
              if (x.k === "exp") return <div key="exp" {...common} {...cp} aria-label="Detalle" />;
              const col = x.col, so = sortOf(col.id), sortable = col.sortable !== false;
              return (
                <div key={col.id} {...common} {...cp} className={cx(cp.className, "fx-dg__h", col.align && `is-${col.align}`, sortable && "is-sortable")} aria-sort={sortable ? (so < 0 ? "none" : sort[so]!.desc ? "descending" : "ascending") : undefined}
                  onClick={(e) => sortable && toggleSort(col.id, e.shiftKey)}>
                  <span className="fx-dg__lbl">{col.header ?? colLabel(col)}</span>
                  {sortable && <span className={cx("fx-dg__sort", so >= 0 && "is-on")} aria-hidden="true">{so >= 0 ? <><Ic d={sort[so]!.desc ? DOWN : UP} />{sort.length > 1 && <sup>{so + 1}</sup>}</> : <Ic d={UP} />}</span>}
                  {col.resizable !== false && <span role="separator" aria-orientation="vertical" aria-label={`Redimensionar ${colLabel(col)}`} className="fx-dg__rz" onPointerDown={(e) => startResize(e, col)} onClick={(e) => e.stopPropagation()} onDoubleClick={(e) => { e.stopPropagation(); setWidths((w) => { const { [col.id]: _, ...r } = w; return r; }); }} />}
                </div>
              );
            })}
          </div>
          {showFilters && (
            <div role="row" aria-rowindex={2} className="fx-dg__row fx-dg__row--f">
              {nav.map((x, i) => {
                const cp = cellProps(i);
                if (x.k !== "col") return <div key={x.k} role="gridcell" {...cp} />;
                const col = x.col;
                return (
                  <div key={col.id} role="gridcell" {...cp}>
                    {col.filterable === false ? null : col.filterOptions
                      ? <select className="fx-select fx-dg__fi" aria-label={`Filtrar ${colLabel(col)}`} value={cf[col.id] ?? ""} onChange={(e) => setFilter(col.id, e.target.value)}><option value="">Todos</option>{col.filterOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select>
                      : <input className="fx-input fx-dg__fi" type="search" placeholder="Filtrar" aria-label={`Filtrar ${colLabel(col)}`} value={cf[col.id] ?? ""} onChange={(e) => setFilter(col.id, e.target.value)} />}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="fx-dg__body" role="rowgroup" style={{ height: stateBox ? undefined : bodyH }}>
          {stateBox === "loading" && Array.from({ length: skeletonRows }, (_, i) => (
            <div key={i} role="row" className="fx-dg__row" style={{ position: "relative" }} aria-hidden="true">
              {nav.map((x, k) => <div key={k} role="gridcell" {...cellProps(k)}>{x.k === "col" ? <span className="fx-skel" style={{ height: 12, width: `${55 + ((i * 17 + k * 29) % 40)}%` }} /> : x.k === "sel" ? <span className="fx-skel" style={{ height: 18, width: 18 }} /> : null}</div>)}
            </div>
          ))}
          {stateBox === "error" && (
            <div className="fx-dg__state" role="alert"><div className="fx-dg__stateIn"><b>No se pudieron cargar los datos</b><span className="fx-muted">{p.error !== true && p.error}</span>{p.onRetry && <button type="button" className="fx-btn fx-btn--outline fx-btn--sm" onClick={p.onRetry}>Reintentar</button>}</div></div>
          )}
          {stateBox === "empty" && (
            <div className="fx-dg__state" role="status"><div className="fx-dg__stateIn">
              {filtersActive ? <><b>Ningún resultado</b><span className="fx-muted">Prueba con otros términos o quita los filtros.</span><button type="button" className="fx-btn fx-btn--outline fx-btn--sm" onClick={() => { setGfRaw(""); setCfRaw({}); setPage(1); }}>Limpiar filtros</button></>
                : p.empty ?? <b>Sin datos</b>}
            </div></div>
          )}
          {!stateBox && idx.map((r) => {
            const row = rows[r]!, id = ids[r]!, isSel = selSet.has(id), isExp = expanded.includes(id), top = topOf(r);
            return (
              <div key={id} role="row" aria-rowindex={rowBase + from + r} aria-selected={selectable ? isSel : undefined} aria-expanded={renderDetail ? isExp : undefined} className="fx-dg__row fx-dg__row--b" data-selected={isSel || undefined} style={{ transform: `translateY(${top}px)`, top: 0 }}>
                {nav.map((x, i) => {
                  if (x.k === "sel") { const cp = cellProps(i); return <div key="sel" role="gridcell" data-r={r} data-c={i} tabIndex={foc.r === r && foc.c === i ? 0 : -1} {...cp} onClick={(e) => toggleRow(r, e.shiftKey)}><input type="checkbox" className="fx-dg__chk" tabIndex={-1} readOnly checked={isSel} aria-label={`Seleccionar fila ${from + r + 1}`} /></div>; }
                  if (x.k === "exp") { const cp = cellProps(i); return <div key="exp" role="gridcell" data-r={r} data-c={i} tabIndex={foc.r === r && foc.c === i ? 0 : -1} {...cp} onClick={() => toggleExp(id)}><span className={cx("fx-dg__chev", isExp && "is-open")} aria-hidden="true"><Ic d={CHEV} s={16} /></span><span className="fx-dg__sr">{isExp ? "Ocultar detalle" : "Ver detalle"}</span></div>; }
                  return dataCell(x, i, r, row, id);
                })}
              </div>
            );
          })}
          {!stateBox && renderDetail && idx.filter((r) => expanded.includes(ids[r]!)).map((r) => (
            <div key={"d" + ids[r]} role="row" className="fx-dg__detail" style={{ transform: `translateY(${topOf(r) + rh}px)`, height: detailHeight }}>
              <div role="gridcell" aria-colspan={nav.length} className="fx-dg__detailIn">{renderDetail(rows[r]!)}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="fx-dg__foot">
        <span aria-live="polite">{total === 0 ? "0 filas" : paginated ? `${(from + 1).toLocaleString("es")}–${Math.min(from + ps, total).toLocaleString("es")} de ${total.toLocaleString("es")}` : `${total.toLocaleString("es")} filas`}</span>
        {paginated && (
          <div className="fx-dg__pager">
            <label className="fx-dg__ps">Filas <select className="fx-select" value={ps} onChange={(e) => { setPs(+e.target.value); setPage(1); }}>{[...new Set([...pageSizes, ps])].sort((a, b) => a - b).map((s) => <option key={s}>{s}</option>)}</select></label>
            <button type="button" className="fx-btn fx-btn--ghost fx-btn--icon fx-btn--sm" disabled={pg <= 1} aria-label="Página anterior" onClick={() => setPage(pg - 1)}><Ic d={PREV} s={16} /></button>
            <span className="fx-dg__pg">Página {pg} de {pageCount.toLocaleString("es")}</span>
            <button type="button" className="fx-btn fx-btn--ghost fx-btn--icon fx-btn--sm" disabled={pg >= pageCount} aria-label="Página siguiente" onClick={() => setPage(pg + 1)}><Ic d={CHEV} s={16} /></button>
          </div>
        )}
      </div>
      <div className="fx-dg__sr" aria-live="polite" id={uid}>{note}</div>
    </div>
  );
}

/* ───────── SortableList ───────── */
export type SortableListProps<T> = {
  items: T[]; getId: (item: T) => string; onChange: (items: T[]) => void;
  renderItem: (item: T, s: { index: number; dragging: boolean }) => ReactNode;
  /** Nombre legible del elemento para lectores de pantalla. */
  itemLabel?: (item: T) => string;
  label?: string; className?: string; disabled?: boolean;
};

export function SortableList<T>({ items, getId, onChange, renderItem, itemLabel, label = "Lista reordenable", className, disabled }: SortableListProps<T>) {
  const [draft, setDraft] = useState<T[] | null>(null), [active, setActive] = useState<string | null>(null), [kbd, setKbd] = useState(false), [msg, setMsg] = useState("");
  const list = draft ?? items, listRef = useRef(list); listRef.current = list;
  const els = useRef(new Map<string, HTMLLIElement>()), ul = useRef<HTMLUListElement>(null), tops = useRef(new Map<string, number>());
  const drag = useRef<{ id: string; grab: number; y: number } | null>(null), origin = useRef<T[]>(items), hint = useId();
  const nameOf = (t: T, i: number) => itemLabel?.(t) ?? `elemento ${i + 1}`;
  const pos = (arr: T[], id: string) => arr.findIndex((t) => getId(t) === id);
  const say = (s: string) => setMsg(s);

  const follow = () => { // coloca el elemento arrastrado bajo el puntero
    const d = drag.current, li = d && els.current.get(d.id), u = ul.current; if (!d || !li || !u) return;
    li.style.transform = `translateY(${d.y - d.grab - (u.getBoundingClientRect().top + li.offsetTop)}px)`;
  };
  useLayoutEffect(() => { // FLIP del resto de elementos al cambiar el orden
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches && !document.documentElement.hasAttribute("data-fx-motion");
    els.current.forEach((el, id) => {
      const prev = tops.current.get(id), now = el.offsetTop;
      if (prev !== undefined && prev !== now && !calm && drag.current?.id !== id) el.animate([{ transform: `translateY(${prev - now}px)` }, { transform: "none" }], { duration: 160, easing: "ease" });
      tops.current.set(id, now);
    });
    follow();
    if (kbd && active) els.current.get(active)?.querySelector<HTMLElement>(".fx-sort__h")?.focus();
  });

  const begin = (id: string) => { origin.current = items; setDraft(items); setActive(id); const i = pos(items, id); say(`${nameOf(items[i]!, i)} agarrado. Posición ${i + 1} de ${items.length}. Usa las flechas para mover, Espacio para soltar, Escape para cancelar.`); };
  const move = (id: string, to: number) => {
    const cur = listRef.current, from = pos(cur, id); to = Math.max(0, Math.min(cur.length - 1, to)); if (from < 0 || to === from) return;
    const next = [...cur]; const [it] = next.splice(from, 1); next.splice(to, 0, it!); setDraft(next); listRef.current = next;
    return next;
  };
  const finish = (commit: boolean) => {
    const id = active; if (!id) return;
    const cur = listRef.current, i = pos(commit ? cur : origin.current, id), nm = nameOf((commit ? cur : origin.current)[i]!, i);
    const li = els.current.get(id);
    if (drag.current && li) { const from = li.style.transform; li.style.transform = ""; if (from) li.animate([{ transform: from }, { transform: "none" }], { duration: 140, easing: "ease" }); }
    drag.current = null; setActive(null); setKbd(false); setDraft(null);
    if (commit) { if (cur.some((t, k) => getId(t) !== getId(items[k]!))) onChange(cur); say(`${nm} soltado en la posición ${i + 1} de ${cur.length}.`); }
    else say(`Reordenación cancelada. ${nm} vuelve a la posición ${i + 1}.`);
  };

  const onKey = (e: RKE<HTMLButtonElement>, id: string) => {
    if (disabled) return;
    const cur = listRef.current, grabbed = active === id;
    if (e.key === " " || e.key === "Enter") { e.preventDefault(); if (grabbed) finish(true); else { setKbd(true); begin(id); } return; }
    if (!grabbed) return;
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); finish(false); return; }
    const from = pos(cur, id), to = e.key === "ArrowUp" ? from - 1 : e.key === "ArrowDown" ? from + 1 : e.key === "Home" ? 0 : e.key === "End" ? cur.length - 1 : null;
    if (to === null) return; e.preventDefault();
    const nx = move(id, to); if (nx) say(`${nameOf(nx[pos(nx, id)]!, pos(nx, id))} movido a la posición ${pos(nx, id) + 1} de ${nx.length}.`);
  };
  const down = (e: RPE<HTMLButtonElement>, id: string) => {
    if (disabled || e.button !== 0 || active) return;
    const li = els.current.get(id)!; drag.current = { id, grab: e.clientY - li.getBoundingClientRect().top, y: e.clientY };
    e.currentTarget.setPointerCapture(e.pointerId); begin(id);
  };
  const mv = (e: RPE<HTMLButtonElement>) => {
    const d = drag.current; if (!d) return; d.y = e.clientY; follow();
    const u = ul.current!, cur = listRef.current, li = els.current.get(d.id)!, center = d.y - d.grab - u.getBoundingClientRect().top + li.offsetHeight / 2;
    let to = 0; for (const t of cur) { const o = els.current.get(getId(t)); if (o && getId(t) !== d.id && o.offsetTop + o.offsetHeight / 2 < center) to++; }
    if (to !== pos(cur, d.id)) move(d.id, to);
  };
  const up = (e: RPE<HTMLButtonElement>) => { if (drag.current) { e.currentTarget.releasePointerCapture?.(e.pointerId); finish(true); } };

  return (
    <>
      <ul ref={ul} className={cx("fx-sort", className)} aria-label={label}>
        {list.map((t, i) => {
          const id = getId(t), grabbed = active === id;
          return (
            <li key={id} ref={(el) => { if (el) els.current.set(id, el); else els.current.delete(id); }} className="fx-sort__item" data-active={grabbed || undefined} data-dragging={(grabbed && !kbd) || undefined}>
              <button type="button" className="fx-sort__h" disabled={disabled} aria-pressed={grabbed} aria-describedby={hint} aria-roledescription="control de reordenación" aria-label={`Reordenar ${nameOf(t, i)}, posición ${i + 1} de ${list.length}`}
                onKeyDown={(e) => onKey(e, id)} onPointerDown={(e) => down(e, id)} onPointerMove={mv} onPointerUp={up} onPointerCancel={() => finish(false)} onBlur={() => setTimeout(() => { if (active === id && kbd && document.activeElement !== els.current.get(id)?.querySelector(".fx-sort__h")) finish(true); }, 0)}>
                <svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor" aria-hidden="true"><circle cx="5.5" cy="3.5" r="1.3" /><circle cx="10.5" cy="3.5" r="1.3" /><circle cx="5.5" cy="8" r="1.3" /><circle cx="10.5" cy="8" r="1.3" /><circle cx="5.5" cy="12.5" r="1.3" /><circle cx="10.5" cy="12.5" r="1.3" /></svg>
              </button>
              <div className="fx-sort__body">{renderItem(t, { index: i, dragging: grabbed })}</div>
            </li>
          );
        })}
      </ul>
      <span id={hint} className="fx-dg__sr">Pulsa Espacio para agarrar, flechas para mover, Espacio para soltar.</span>
      <span className="fx-dg__sr" role="status" aria-live="assertive">{msg}</span>
    </>
  );
}
