import { useId, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { cx } from "../lib/cx";

/* Familia de gráficos 2: SVG propio a tamaño real (ResizeObserver), colores por tema (--fx-s1…s6 salen de los tokens),
   leyenda clicable, cursor con tooltip, teclado (flechas) y tabla de datos para lectores de pantalla. */

export type Series = { name: string; data: number[]; color?: string };
const col = (i: number) => `var(--fx-s${(i % 6) + 1})`;
const num = (v: number) => new Intl.NumberFormat("es", { maximumFractionDigits: 1 }).format(v);
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

function useW(): [RefObject<HTMLDivElement | null>, number] {
  const ref = useRef<HTMLDivElement>(null), [w, setW] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current; if (!el) return;
    setW(el.clientWidth);
    const ro = new ResizeObserver(() => setW(el.clientWidth)); ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, w];
}
/** series ocultas; nunca deja la última oculta */
function useHidden(total: number): [Set<number>, (i: number) => void] {
  const [h, setH] = useState<Set<number>>(new Set());
  return [h, (i) => setH((p) => { const n = new Set(p); if (n.has(i)) n.delete(i); else if (n.size < total - 1) n.add(i); return n; })];
}
function ticks(min: number, max: number, n = 4) {
  const raw = (max - min || 1) / n, p = 10 ** Math.floor(Math.log10(raw)), f = raw / p, step = (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * p;
  const out: number[] = [];
  for (let v = Math.floor(min / step) * step; v <= Math.ceil(max / step) * step + step / 2; v += step) out.push(+v.toFixed(10));
  return out;
}
const linePath = (pts: (readonly [number, number])[], smooth?: boolean) => pts.map(([x, y], i) => {
  if (!i) return `M${x.toFixed(1)},${y.toFixed(1)}`;
  if (!smooth) return `L${x.toFixed(1)},${y.toFixed(1)}`;
  const [px, py] = pts[i - 1], cx = (px + x) / 2;
  return `C${cx.toFixed(1)},${py.toFixed(1)} ${cx.toFixed(1)},${y.toFixed(1)} ${x.toFixed(1)},${y.toFixed(1)}`;
}).join(" ");

function Legend({ items, hidden, toggle }: { items: { name: string; color: string }[]; hidden: Set<number>; toggle: (i: number) => void }) {
  return (
    <div className="fx-k-leg" role="group" aria-label="Series">
      {items.map((s, i) => <button key={s.name} type="button" aria-pressed={!hidden.has(i)} onClick={() => toggle(i)}><i style={{ background: s.color }} />{s.name}</button>)}
    </div>
  );
}
const Tip = ({ x, y, w, children }: { x: number; y: number; w: number; children: ReactNode }) => <div className="fx-k-tip" data-flip={x > w * 0.6 || undefined} style={{ left: x, top: y }}>{children}</div>;
const SrTable = ({ label, head, rows }: { label: string; head: string[]; rows: (string | number)[][] }) => (
  <table className="fx-k-sr"><caption>{label}</caption><thead><tr>{head.map((h, i) => <th key={i} scope="col">{h}</th>)}</tr></thead>
    <tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => j ? <td key={j}>{c}</td> : <th key={j} scope="row">{c}</th>)}</tr>)}</tbody></table>
);

/* ───────────── LineChart ───────────── */
/** Líneas multi-serie con cursor y tooltip compartido. `labels` = eje X (una por dato). Flechas ←/→ mueven el cursor. */
export function LineChart({ series, labels, height = 240, label, format = num, smooth, points = true, area, legend = true, className }: {
  series: Series[]; labels: string[]; height?: number; label: string; format?: (v: number) => string;
  smooth?: boolean; /** puntos sobre cada dato (solo si caben) */ points?: boolean; /** relleno bajo la línea */ area?: boolean; legend?: boolean; className?: string;
}) {
  const [ref, w] = useW(), [hide, toggle] = useHidden(series.length), [hv, setHv] = useState<number | null>(null), uid = useId();
  const all = series.map((s, i) => ({ ...s, i, color: s.color ?? col(i) })), vis = all.filter((s) => !hide.has(s.i));
  const vals = vis.flatMap((s) => s.data), tk = ticks(area ? Math.min(0, ...vals) : Math.min(...vals), Math.max(...vals)), lo = tk[0], hi = tk[tk.length - 1];
  const n = labels.length, H = height, T = 10, B = 24, R = 14, L = Math.max(...tk.map((t) => format(t).length)) * 6.4 + 14;
  const X = (i: number) => L + (n > 1 ? i / (n - 1) : 0.5) * (w - L - R), Y = (v: number) => T + (1 - (v - lo) / (hi - lo || 1)) * (H - T - B);
  const every = Math.max(1, Math.ceil(n / Math.max(1, Math.floor((w - L) / 70))));
  const at = (e: React.PointerEvent) => { const r = e.currentTarget.getBoundingClientRect(); setHv(clamp(Math.round(((e.clientX - r.left - L) / (w - L - R)) * (n - 1)), 0, n - 1)); };
  const key = (e: React.KeyboardEvent) => {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (d) { e.preventDefault(); setHv((p) => clamp((p ?? (d > 0 ? -1 : n)) + d, 0, n - 1)); } else if (e.key === "Home") setHv(0); else if (e.key === "End") setHv(n - 1); else if (e.key === "Escape") setHv(null);
  };
  return (
    <div className={cx("fx-k", className)} ref={ref}>
      <div className="fx-k-plot" tabIndex={0} role="group" aria-label={`${label}. Usa las flechas para recorrer los datos.`} style={{ height }} onPointerMove={at} onPointerDown={at} onPointerLeave={() => setHv(null)} onKeyDown={key} onBlur={() => setHv(null)}>
        {w > 0 && <svg className="fx-chart" width={w} height={H} viewBox={`0 0 ${w} ${H}`} aria-hidden="true">
          {tk.map((t) => <g key={t}><line className="fx-grid" x1={L} x2={w - R} y1={Y(t)} y2={Y(t)} /><text x={L - 8} y={Y(t) + 4} textAnchor="end">{format(t)}</text></g>)}
          {labels.map((l, i) => i % every === 0 && <text key={i} x={X(i)} y={H - 6} textAnchor={i === 0 && n > 1 ? "start" : "middle"}>{l}</text>)}
          {vis.map((s) => {
            const pts = s.data.map((v, i) => [X(i), Y(v)] as const), d = linePath(pts, smooth);
            return (
              <g key={s.i}>
                {area && <><defs><linearGradient id={`${uid}${s.i}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={s.color} stopOpacity=".28" /><stop offset="1" stopColor={s.color} stopOpacity="0" /></linearGradient></defs>
                  <path className="fx-draw" d={`${d} L${pts[pts.length - 1][0]},${Y(Math.max(lo, 0))} L${pts[0][0]},${Y(Math.max(lo, 0))} Z`} fill={`url(#${uid}${s.i})`} /></>}
                <path className="fx-draw" d={d} fill="none" stroke={s.color} strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round" />
                {points && (w - L - R) / Math.max(1, n - 1) > 22 && pts.map(([x, y], i) => <circle key={i} className="fx-k-pt" cx={x} cy={y} r={hv === i ? 5 : 3} stroke={s.color} />)}
              </g>
            );
          })}
          {hv !== null && <><line className="fx-k-cur" x1={X(hv)} x2={X(hv)} y1={T} y2={H - B} />{vis.map((s) => <circle key={s.i} className="fx-k-pt" cx={X(hv)} cy={Y(s.data[hv])} r={5} stroke={s.color} />)}</>}
        </svg>}
        {hv !== null && w > 0 && <Tip x={X(hv)} y={T + 6} w={w}><small>{labels[hv]}</small>{vis.map((s) => <span key={s.i} className="fx-k-row"><i style={{ background: s.color }} />{s.name}<b>{format(s.data[hv])}</b></span>)}</Tip>}
      </div>
      {legend && series.length > 1 && <Legend items={all} hidden={hide} toggle={toggle} />}
      <SrTable label={label} head={["", ...series.map((s) => s.name)]} rows={labels.map((l, i) => [l, ...series.map((s) => format(s.data[i]))])} />
    </div>
  );
}

/* ───────────── ScatterChart ───────────── */
export type ScatterPoint = { x: number; y: number; /** radio → burbuja */ r?: number; label?: string };
export type ScatterSeries = { name: string; data: ScatterPoint[]; color?: string };
/** Dispersión; si los puntos traen `r` se dibuja como burbujas. Flechas ←/→ recorren los puntos. */
export function ScatterChart({ series, height = 280, label, xFormat = num, yFormat = num, xTitle, yTitle, legend = true, className }: {
  series: ScatterSeries[]; height?: number; label: string; xFormat?: (v: number) => string; yFormat?: (v: number) => string; xTitle?: string; yTitle?: string; legend?: boolean; className?: string;
}) {
  const [ref, w] = useW(), [hide, toggle] = useHidden(series.length), [act, setAct] = useState<number | null>(null);
  const all = series.map((s, i) => ({ ...s, i, color: s.color ?? col(i) })), vis = all.filter((s) => !hide.has(s.i));
  const pts = vis.flatMap((s) => s.data.map((p) => ({ ...p, s })));
  const xt = ticks(Math.min(...pts.map((p) => p.x)), Math.max(...pts.map((p) => p.x)), 5), yt = ticks(Math.min(...pts.map((p) => p.y)), Math.max(...pts.map((p) => p.y)));
  const rmax = Math.max(0, ...pts.map((p) => p.r ?? 0)), bubble = rmax > 0;
  const H = height, T = yTitle ? 24 : 10, B = xTitle ? 40 : 24, R = 18, L = Math.max(...yt.map((t) => yFormat(t).length)) * 6.4 + 14;
  const x0 = xt[0], x1 = xt[xt.length - 1], y0 = yt[0], y1 = yt[yt.length - 1];
  const X = (v: number) => L + ((v - x0) / (x1 - x0 || 1)) * (w - L - R), Y = (v: number) => T + (1 - (v - y0) / (y1 - y0 || 1)) * (H - T - B);
  const Rr = (p: { r?: number }) => bubble ? 6 + Math.sqrt((p.r ?? 0) / rmax) * 16 : 5;
  const near = (e: React.PointerEvent) => {
    const r = e.currentTarget.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top; let best = -1, bd = 1e9;
    pts.forEach((p, i) => { const d = Math.hypot(X(p.x) - mx, Y(p.y) - my) - Rr(p); if (d < bd) { bd = d; best = i; } });
    setAct(bd < 22 ? best : null);
  };
  const key = (e: React.KeyboardEvent) => {
    const d = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (d) { e.preventDefault(); setAct((p) => clamp((p ?? (d > 0 ? -1 : pts.length)) + d, 0, pts.length - 1)); } else if (e.key === "Escape") setAct(null);
  };
  const a = act !== null ? pts[act] : null;
  return (
    <div className={cx("fx-k", className)} ref={ref}>
      <div className="fx-k-plot" tabIndex={0} role="group" aria-label={`${label}. Usa las flechas para recorrer los puntos.`} style={{ height }} onPointerMove={near} onPointerDown={near} onPointerLeave={() => setAct(null)} onKeyDown={key} onBlur={() => setAct(null)}>
        {w > 0 && <svg className="fx-chart" width={w} height={H} viewBox={`0 0 ${w} ${H}`} aria-hidden="true">
          {yt.map((t) => <g key={t}><line className="fx-grid" x1={L} x2={w - R} y1={Y(t)} y2={Y(t)} /><text x={L - 8} y={Y(t) + 4} textAnchor="end">{yFormat(t)}</text></g>)}
          {xt.map((t) => <g key={t}><line className="fx-grid" x1={X(t)} x2={X(t)} y1={T} y2={H - B} opacity=".5" /><text x={X(t)} y={H - B + 16} textAnchor="middle">{xFormat(t)}</text></g>)}
          {xTitle && <text x={(L + w - R) / 2} y={H - 6} textAnchor="middle">{xTitle}</text>}
          {yTitle && <text x={L} y={12}>{yTitle}</text>}
          {pts.map((p, i) => <circle key={i} className="fx-k-dot fx-pop-in" style={{ ["--i" as string]: i % 12 }} cx={X(p.x)} cy={Y(p.y)} r={Rr(p) + (act === i ? 2 : 0)} fill={p.s.color} fillOpacity={bubble ? 0.38 : 0.85} stroke={p.s.color} strokeWidth={act === i ? 2.5 : 1.5} />)}
        </svg>}
        {a && w > 0 && <Tip x={X(a.x)} y={Y(a.y) - 8} w={w}><small>{a.s.name}{a.label ? ` · ${a.label}` : ""}</small><span className="fx-k-row">{xTitle ?? "X"}<b>{xFormat(a.x)}</b></span><span className="fx-k-row">{yTitle ?? "Y"}<b>{yFormat(a.y)}</b></span>{a.r !== undefined && <span className="fx-k-row">Tamaño<b>{num(a.r)}</b></span>}</Tip>}
      </div>
      {legend && series.length > 1 && <Legend items={all} hidden={hide} toggle={toggle} />}
      <SrTable label={label} head={["Serie", "Punto", xTitle ?? "X", yTitle ?? "Y", ...(bubble ? ["Tamaño"] : [])]} rows={series.flatMap((s) => s.data.map((p, i) => [s.name, p.label ?? `${i + 1}`, xFormat(p.x), yFormat(p.y), ...(bubble ? [num(p.r ?? 0)] : [])]))} />
    </div>
  );
}

/* ───────────── RadarChart ───────────── */
/** Radar con `axes` y varias series (un valor por eje). `max` fija la escala; por defecto el mayor valor redondeado. */
export function RadarChart({ axes, series, max, height = 300, label, format = num, legend = true, className }: {
  axes: string[]; series: Series[]; max?: number; height?: number; label: string; format?: (v: number) => string; legend?: boolean; className?: string;
}) {
  const [ref, w] = useW(), [hide, toggle] = useHidden(series.length), [hv, setHv] = useState<number | null>(null);
  const all = series.map((s, i) => ({ ...s, i, color: s.color ?? col(i) })), vis = all.filter((s) => !hide.has(s.i));
  const top = max ?? ticks(0, Math.max(...series.flatMap((s) => s.data)), 4).pop()!, n = axes.length;
  const cx0 = w / 2, cy0 = height / 2, R = Math.max(40, Math.min(w / 2 - 70, height / 2 - 26));
  const ang = (i: number) => -Math.PI / 2 + (i / n) * Math.PI * 2, P = (i: number, k: number) => [cx0 + Math.cos(ang(i)) * R * k, cy0 + Math.sin(ang(i)) * R * k] as const;
  const ring = (k: number) => axes.map((_, i) => P(i, k).join(",")).join(" ");
  const at = (e: React.PointerEvent) => { const r = e.currentTarget.getBoundingClientRect(), a = Math.atan2(e.clientY - r.top - cy0, e.clientX - r.left - cx0) + Math.PI / 2; setHv(Math.round(((a + Math.PI * 2) % (Math.PI * 2)) / (Math.PI * 2) * n) % n); };
  const key = (e: React.KeyboardEvent) => { const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (d) { e.preventDefault(); setHv((p) => ((p ?? (d > 0 ? -1 : 0)) + d + n) % n); } else if (e.key === "Escape") setHv(null); };
  return (
    <div className={cx("fx-k", className)} ref={ref}>
      <div className="fx-k-plot" tabIndex={0} role="group" aria-label={`${label}. Usa las flechas para recorrer los ejes.`} style={{ height }} onPointerMove={at} onPointerDown={at} onPointerLeave={() => setHv(null)} onKeyDown={key} onBlur={() => setHv(null)}>
        {w > 0 && <svg className="fx-chart" width={w} height={height} viewBox={`0 0 ${w} ${height}`} aria-hidden="true">
          {[0.25, 0.5, 0.75, 1].map((k) => <polygon key={k} className="fx-grid" fill="none" points={ring(k)} />)}
          {axes.map((a, i) => { const [x, y] = P(i, 1), [lx, ly] = P(i, 1.13), c = Math.cos(ang(i)); return <g key={a}><line className="fx-grid" x1={cx0} y1={cy0} x2={x} y2={y} /><text x={lx} y={ly + 4} textAnchor={Math.abs(c) < 0.2 ? "middle" : c > 0 ? "start" : "end"} className={hv === i ? "fx-k-on" : undefined}>{a}</text></g>; })}
          {vis.map((s) => <g key={s.i} className="fx-pop-in"><polygon points={s.data.map((v, i) => P(i, clamp(v / top, 0, 1)).join(",")).join(" ")} fill={s.color} fillOpacity=".16" stroke={s.color} strokeWidth="2" strokeLinejoin="round" />
            {s.data.map((v, i) => { const [x, y] = P(i, clamp(v / top, 0, 1)); return <circle key={i} className="fx-k-pt" cx={x} cy={y} r={hv === i ? 5 : 3} stroke={s.color} />; })}</g>)}
        </svg>}
        {hv !== null && w > 0 && <Tip x={P(hv, 1)[0]} y={P(hv, 1)[1]} w={w}><small>{axes[hv]}</small>{vis.map((s) => <span key={s.i} className="fx-k-row"><i style={{ background: s.color }} />{s.name}<b>{format(s.data[hv])}</b></span>)}</Tip>}
      </div>
      {legend && series.length > 1 && <Legend items={all} hidden={hide} toggle={toggle} />}
      <SrTable label={label} head={["", ...series.map((s) => s.name)]} rows={axes.map((a, i) => [a, ...series.map((s) => format(s.data[i]))])} />
    </div>
  );
}

/* ───────────── Heatmap ───────────── */
const MES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"], DIA = ["Lun", "", "Mié", "", "Vie", "", ""];
const iso = (d: Date) => d.toISOString().slice(0, 10);
type Cell = { x: number; y: number; size: number; value: number | null; label: string; pct: number };
/** Heatmap. `days` ({date: "AAAA-MM-DD", value}) dibuja un calendario tipo GitHub de `weeks` semanas hasta la última fecha;
 *  `rows`+`cols`+`values` dibuja una matriz. Flechas recorren las celdas. */
export function Heatmap({ days, weeks = 26, rows, cols, values, label, format = num, unit = "", className }: {
  days?: { date: string; value: number }[]; weeks?: number;
  rows?: string[]; cols?: string[]; values?: number[][];
  label: string; format?: (v: number) => string; /** texto tras el valor en el tooltip, p. ej. "pagos" */ unit?: string; className?: string;
}) {
  const [ref, w] = useW(), [act, setAct] = useState<number | null>(null), cal = !!days;
  let cells: Cell[] = [], height = 0, step = { h: 1, v: 1 }, months: { x: number; t: string }[] = [], LW = 0, sr: { head: string[]; rows: (string | number)[][] };
  if (days) {
    const map = new Map(days.map((d) => [d.date, d.value])), end = new Date(Math.max(...days.map((d) => +new Date(d.date + "T00:00:00Z"))));
    const first = new Date(+end - (weeks - 1) * 7 * 864e5); first.setUTCDate(first.getUTCDate() - ((first.getUTCDay() + 6) % 7));
    LW = 30; const cs = clamp((w - LW) / weeks, 8, 18), mx = Math.max(1, ...days.map((d) => d.value));
    for (let d = new Date(first), i = 0; d <= end; d = new Date(+d + 864e5), i++) {
      const v = map.get(iso(d)) ?? 0, c = Math.floor(i / 7), r = i % 7;
      cells.push({ x: LW + c * cs, y: 18 + r * cs, size: cs - 3, value: v, pct: v ? [0, 24, 46, 70, 100][Math.ceil((v / mx) * 4)] : 0, label: d.toLocaleDateString("es", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }) });
      if (r === 0 && (c === 0 || d.getUTCDate() <= 7) && (!months.length || c - Math.round((months[months.length - 1].x - LW) / cs) >= 3)) months.push({ x: LW + c * cs, t: MES[d.getUTCMonth()] });
    }
    height = 18 + 7 * cs; step = { h: 7, v: 1 };
    sr = { head: ["Fecha", "Valor"], rows: cells.map((c) => [c.label, c.value ?? 0]) };
  } else {
    const rs = rows ?? [], cs2 = cols ?? [], vs = values ?? [], flat = vs.flat(), lo = Math.min(...flat), hi = Math.max(...flat);
    LW = Math.max(0, ...rs.map((r) => r.length)) * 6.6 + 12; const cw = (w - LW) / Math.max(1, cs2.length), ch = clamp(cw * 0.62, 26, 40);
    rs.forEach((r, ri) => cs2.forEach((c, ci) => { const v = vs[ri]?.[ci] ?? 0; cells.push({ x: LW + ci * cw, y: 22 + ri * ch, size: cw - 3, value: v, pct: 8 + ((v - lo) / (hi - lo || 1)) * 92, label: `${r} · ${c}` }); }));
    height = 22 + rs.length * ch; step = { h: 1, v: cs2.length };
    sr = { head: ["", ...cs2], rows: rs.map((r, ri) => [r, ...cs2.map((_, ci) => format(vs[ri]?.[ci] ?? 0))]) };
  }
  const ch2 = cal ? cells[0]?.size : (w - LW) / Math.max(1, (cols ?? []).length) - 3, cellH = cal ? ch2 : clamp(((w - LW) / Math.max(1, (cols ?? []).length)) * 0.62, 26, 40) - 3;
  const key = (e: React.KeyboardEvent) => {
    const m: Record<string, number> = { ArrowRight: step.h, ArrowLeft: -step.h, ArrowDown: step.v, ArrowUp: -step.v };
    if (m[e.key] !== undefined) { e.preventDefault(); setAct((p) => clamp((p ?? 0) + (p === null ? 0 : m[e.key]), 0, cells.length - 1)); } else if (e.key === "Escape") setAct(null);
  };
  const a = act !== null ? cells[act] : null;
  return (
    <div className={cx("fx-k", className)} ref={ref}>
      <div className="fx-k-plot" tabIndex={0} role="group" aria-label={`${label}. Usa las flechas para recorrer las celdas.`} style={{ height }} onPointerLeave={() => setAct(null)} onKeyDown={key} onBlur={() => setAct(null)}>
        {w > 0 && <svg className="fx-chart" width={w} height={height} viewBox={`0 0 ${w} ${height}`} aria-hidden="true">
          {cal ? <>{DIA.map((d, i) => d && <text key={i} x={0} y={18 + i * (cells[0]?.size + 3) + cells[0]?.size - 2}>{d}</text>)}{months.map((m) => <text key={m.x} x={m.x} y={10}>{m.t}</text>)}</>
            : <>{(cols ?? []).map((c, i) => <text key={c} x={LW + i * ((w - LW) / (cols ?? []).length) + ((w - LW) / (cols ?? []).length - 3) / 2} y={14} textAnchor="middle">{c}</text>)}
              {(rows ?? []).map((r, i) => <text key={r} x={0} y={22 + i * (cellH + 3) + cellH / 2 + 4}>{r}</text>)}</>}
          {cells.map((c, i) => <rect key={i} className="fx-k-cell" x={c.x} y={c.y} width={c.size} height={cal ? c.size : cellH} rx={cal ? 3 : "var(--fx-r-ctl)"} data-on={act === i || undefined}
            style={{ fill: c.pct ? `color-mix(in oklab, var(--fx-accent) ${c.pct}%, var(--fx-elevated))` : undefined }} onPointerEnter={() => setAct(i)} />)}
          {!cal && cells.length > 0 && cellH > 0 && ((w - LW) / (cols ?? []).length) > 40 && cells.map((c, i) => <text key={`t${i}`} className="fx-k-ct" x={c.x + c.size / 2} y={c.y + cellH / 2 + 4} textAnchor="middle" style={{ fill: c.pct > 55 ? "var(--fx-accent-fg)" : "var(--fx-fg)" }}>{format(c.value ?? 0)}</text>)}
        </svg>}
        {a && w > 0 && <Tip x={a.x + a.size / 2} y={a.y - 4} w={w}><small>{a.label}</small><b>{format(a.value ?? 0)}{unit && ` ${unit}`}</b></Tip>}
      </div>
      {cal && <div className="fx-k-scale" aria-hidden="true">Menos{[0, 24, 46, 70, 100].map((p) => <i key={p} style={{ background: p ? `color-mix(in oklab, var(--fx-accent) ${p}%, var(--fx-elevated))` : "var(--fx-elevated)" }} />)}Más</div>}
      <SrTable label={label} head={sr.head} rows={sr.rows} />
    </div>
  );
}

/* ───────────── Funnel ───────────── */
/** Embudo: cada etapa muestra su valor, % del total y la conversión desde la anterior. */
export function Funnel({ stages, label, format = num, className }: { stages: { label: string; value: number }[]; label: string; format?: (v: number) => string; className?: string }) {
  const top = stages[0]?.value || 1, wd = (i: number) => clamp(((stages[i]?.value ?? stages[i - 1].value * 0.8) / top) * 100, 4, 100);
  return (
    <div className={cx("fx-k fx-k-fun", className)} role="img" aria-label={`${label}: ${stages.map((s) => `${s.label} ${format(s.value)}`).join(", ")}`}>
      {stages.map((s, i) => {
        const a = wd(i), b = i < stages.length - 1 ? wd(i + 1) : a * 0.82, prev = i ? stages[i - 1].value : 0;
        return (
          <div key={s.label} className="fx-k-fun__row" style={{ ["--i" as string]: i }}>
            <span className="fx-k-fun__lbl">{s.label}</span>
            <svg viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><polygon className="fx-pop-in" points={`${50 - a / 2},0 ${50 + a / 2},0 ${50 + b / 2},40 ${50 - b / 2},40`} style={{ fill: `color-mix(in oklab, var(--fx-accent) ${100 - i * (60 / Math.max(1, stages.length - 1))}%, var(--fx-elevated))` }} /></svg>
            <span className="fx-k-fun__val"><b>{format(s.value)}</b><small>{num((s.value / top) * 100)}%{i > 0 && ` · ${num(prev ? (s.value / prev) * 100 : 0)}% de la anterior`}</small></span>
          </div>
        );
      })}
    </div>
  );
}

/* ───────────── Gauge ───────────── */
const TONE = { ok: "var(--fx-ok)", warn: "var(--fx-warn)", bad: "var(--fx-bad)" };
/** Medidor `semi` (semicírculo) o `radial` (270°). `zones` colorea según el valor: [{to: 60, tone: "bad"}, {to: 85, tone: "warn"}, {to: 100, tone: "ok"}]. */
export function Gauge({ value, min = 0, max = 100, variant = "semi", label, caption, format = (v: number) => `${num(v)}%`, zones, size = 220, className }: {
  value: number; min?: number; max?: number; variant?: "semi" | "radial"; label: string; /** texto bajo el valor */ caption?: string; format?: (v: number) => string;
  zones?: { to: number; tone: "ok" | "warn" | "bad" }[]; size?: number; className?: string;
}) {
  const semi = variant === "semi", p = clamp((value - min) / (max - min || 1), 0, 1) * 100, tone = zones?.find((z) => value <= z.to)?.tone ?? zones?.[zones.length - 1]?.tone;
  const d = semi ? "M20,100 A80,80 0 0 1 180,100" : "M43.43,156.57 A80,80 0 1 1 156.57,156.57", vb = semi ? "0 0 200 124" : "0 0 200 190";
  return (
    <div className={cx("fx-k", className)} style={{ maxWidth: size, width: "100%" }}>
      <svg className="fx-chart" viewBox={vb} role="meter" aria-label={label} aria-valuenow={value} aria-valuemin={min} aria-valuemax={max} aria-valuetext={format(value)}>
        <path d={d} pathLength={100} fill="none" stroke="var(--fx-elevated)" strokeWidth="14" strokeLinecap="round" />
        {p > 0 && <path d={d} pathLength={100} fill="none" stroke={tone ? TONE[tone] : "var(--fx-accent)"} strokeWidth="14" strokeLinecap="round" className="fx-dash" style={{ ["--v" as string]: p, ["--c" as string]: 100 }} />}
        <text className="fx-k-gv" x="100" y={semi ? 94 : 112} textAnchor="middle">{format(value)}</text>
        {caption && <text x="100" y={semi ? 114 : 134} textAnchor="middle">{caption}</text>}
        {semi ? <><text x="20" y="120" textAnchor="middle">{num(min)}</text><text x="180" y="120" textAnchor="middle">{num(max)}</text></> : <><text x="43" y="184" textAnchor="middle">{num(min)}</text><text x="157" y="184" textAnchor="middle">{num(max)}</text></>}
      </svg>
    </div>
  );
}

/* ───────────── Sparkline ───────────── */
/** Mini gráfico para tablas y KPIs. `tone="auto"` usa verde si sube y rojo si baja. */
export function Sparkline({ data, type = "line", width = 96, height = 28, tone = "accent", area, label, className }: {
  data: number[]; type?: "line" | "bars"; width?: number; height?: number; tone?: "accent" | "ok" | "bad" | "auto"; area?: boolean; label?: string; className?: string;
}) {
  const id = useId(), n = data.length, mx = Math.max(...data), mn = Math.min(...data), span = mx - mn || 1, pad = 3;
  const color = tone === "auto" ? (data[n - 1] >= data[0] ? "var(--fx-ok)" : "var(--fx-bad)") : tone === "accent" ? "var(--fx-accent)" : `var(--fx-${tone})`;
  const X = (i: number) => pad + (n > 1 ? i / (n - 1) : 0.5) * (width - pad * 2), Y = (v: number) => pad + (1 - (v - mn) / span) * (height - pad * 2);
  const pts = data.map((v, i) => [X(i), Y(v)] as const), d = linePath(pts, true), bw = (width - 2) / n;
  return (
    <svg className={cx("fx-chart fx-k-spark", className)} width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="img" aria-label={label ?? `Tendencia: de ${num(data[0])} a ${num(data[n - 1])}`}>
      {type === "bars" ? data.map((v, i) => { const h = Math.max(2, ((v - Math.min(0, mn)) / (mx - Math.min(0, mn) || 1)) * (height - 2)); return <rect key={i} className="fx-grow" style={{ ["--i" as string]: i }} x={1 + i * bw + bw * 0.15} y={height - h} width={bw * 0.7} height={h} rx="1.5" fill={color} opacity={i === n - 1 ? 1 : 0.5} />; })
        : <>
          {area && <><defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={color} stopOpacity=".3" /><stop offset="1" stopColor={color} stopOpacity="0" /></linearGradient></defs><path className="fx-draw" d={`${d} L${pts[n - 1][0]},${height} L${pts[0][0]},${height} Z`} fill={`url(#${id})`} /></>}
          <path className="fx-draw" d={d} fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx={pts[n - 1][0]} cy={pts[n - 1][1]} r="2.4" fill={color} />
        </>}
    </svg>
  );
}
