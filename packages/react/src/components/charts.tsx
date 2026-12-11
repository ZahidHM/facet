import { useId, useState } from "react";

const W = 320;
export type ChartMark = { at: number; label: string };
export type ChartBand = { from: number; to: number; label?: string };
/** Área/línea sin dependencias; hereda el color del tema.
 *  Al estilo de los paneles de pagos: con `labels` pone eje X, con `format` ejes de valor y un cursor con valor al pasar el puntero (o tocar),
 *  `band` marca un rango (índices, admite decimales), `marks` anota puntos concretos (pico, hoy, pago) y `smooth` suaviza la curva. */
export function AreaChart({ data, height = 120, label, labels, format, band, marks, smooth, yTicks }: {
  data: number[]; height?: number; label: string;
  /** etiquetas del eje X (una por dato; se muestran ~5) */ labels?: string[];
  /** formato de valores para ejes y cursor */ format?: (v: number) => string;
  /** rango destacado, en índices de `data` */ band?: ChartBand;
  /** puntos anotados */ marks?: ChartMark[];
  /** curva suave en vez de segmentos */ smooth?: boolean;
  /** valores en el eje Y */ yTicks?: boolean;
}) {
  const id = useId(), [hover, setHover] = useState<number | null>(null);
  const max = Math.max(...data), min = Math.min(...data), span = max - min || 1, H = height, n = data.length - 1;
  const X = (i: number) => (i / n) * W, Y = (v: number) => H - 8 - ((v - min) / span) * (H - 24);
  const pts = data.map((v, i) => [X(i), Y(v)] as const);
  const line = smooth
    ? pts.map(([x, y], i) => { if (!i) return `M${x.toFixed(1)},${y.toFixed(1)}`; const [px, py] = pts[i - 1], cx = (px + x) / 2; return `C${cx.toFixed(1)},${py.toFixed(1)} ${cx.toFixed(1)},${y.toFixed(1)} ${x.toFixed(1)},${y.toFixed(1)}`; }).join(" ")
    : pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const f = format ?? ((v: number) => String(Math.round(v * 10) / 10));
  const ticks = labels ? Array.from({ length: Math.min(5, labels.length) }, (_, k) => Math.round((k / (Math.min(5, labels.length) - 1 || 1)) * n)) : [];
  const move = (e: React.PointerEvent<HTMLDivElement>) => { const r = e.currentTarget.getBoundingClientRect(); setHover(Math.max(0, Math.min(n, Math.round(((e.clientX - r.left) / r.width) * n)))); };
  const pct = (i: number) => `${(i / n) * 100}%`, top = (v: number) => `${(Y(v) / H) * 100}%`;
  return (
    <div className="fx-cwrap" style={{ ["--fx-ch" as string]: `${height}px` }}>
      <div className="fx-cplot" onPointerMove={move} onPointerDown={move} onPointerLeave={() => setHover(null)} style={{ height }}>
        <svg className="fx-chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} preserveAspectRatio="none" style={{ height }}>
          <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="var(--fx-accent)" stopOpacity=".38" /><stop offset="1" stopColor="var(--fx-accent)" stopOpacity="0" /></linearGradient></defs>
          {[0.25, 0.5, 0.75].map((g) => <line key={g} className="fx-grid" x1="0" x2={W} y1={H * g} y2={H * g} vectorEffect="non-scaling-stroke" />)}
          {band && <rect className="fx-band" x={X(band.from)} y="0" width={Math.max(2, X(band.to) - X(band.from))} height={H} />}
          <path className="fx-draw" d={`${line} L${W},${H} L0,${H} Z`} fill={`url(#${id})`} />
          <path className="fx-draw" d={line} fill="none" stroke="var(--fx-accent)" strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        </svg>
        {yTicks && [0.25, 0.5, 0.75].map((g) => <span key={g} className="fx-cy" style={{ top: `${g * 100}%` }}>{f(max - g * span)}</span>)}
        {band?.label && <span className="fx-cband" style={{ left: pct(band.from) }}>{band.label}</span>}
        {marks?.map((m) => { const v = data[Math.round(m.at)]; return <span key={m.label} className="fx-cmark" style={{ left: pct(m.at), top: top(v) }}><i />{m.label}</span>; })}
        {hover !== null && <>
          <span className="fx-ccur" style={{ left: pct(hover) }} />
          <span className="fx-cdot" style={{ left: pct(hover), top: top(data[hover]) }} />
          <span className="fx-ctip" style={{ left: pct(hover), top: top(data[hover]) }} data-flip={hover > n * 0.6 || undefined}>{labels && <small>{labels[hover]}</small>}<b>{f(data[hover])}</b></span>
        </>}
      </div>
      {labels && <div className="fx-cx" aria-hidden="true">{ticks.map((t, k) => <span key={t} style={{ left: pct(t), transform: k === 0 ? "none" : k === ticks.length - 1 ? "translateX(-100%)" : "translateX(-50%)" }}>{labels[t]}</span>)}</div>}
    </div>
  );
}
export function BarChart({ data, height = 140, label }: { data: { label: string; value: number }[]; height?: number; label: string }) {
  const max = Math.max(...data.map((d) => d.value)), H = height, bw = W / data.length;
  return (
    <svg className="fx-chart fx-chart--bars" viewBox={`0 0 ${W} ${H + 18}`} role="img" aria-label={label}>
      {data.map((d, i) => {
        const h = (d.value / max) * (H - 6), last = i === data.length - 1;
        return (
          <g key={d.label}>
            <rect className="fx-grow" style={{ ["--i" as string]: i }} x={i * bw + bw * 0.18} y={H - h} width={bw * 0.64} height={h} rx="var(--fx-r-ctl)" fill={last ? "var(--fx-accent)" : "var(--fx-accent-2)"} opacity={last ? 1 : 0.55} />
            <text x={i * bw + bw / 2} y={H + 14} textAnchor="middle">{d.label}</text>
          </g>
        );
      })}
    </svg>
  );
}
export function Donut({ value, label, size = 120 }: { value: number; label: string; size?: number }) {
  const r = 46, c = 2 * Math.PI * r;
  return (
    <svg className="fx-chart" viewBox="0 0 120 120" width={size} height={size} role="img" aria-label={`${label}: ${value}%`}>
      <circle cx="60" cy="60" r={r} fill="none" stroke="var(--fx-elevated)" strokeWidth="12" />
      <circle cx="60" cy="60" r={r} fill="none" stroke="var(--fx-accent)" strokeWidth="12" strokeLinecap="round" className="fx-dash" style={{ ["--v" as string]: (value / 100) * c, ["--c" as string]: c }} transform="rotate(-90 60 60)" />
      <text x="60" y="65" textAnchor="middle" style={{ fill: "var(--fx-fg)", fontSize: 22, fontWeight: 700 }}>{value}%</text>
    </svg>
  );
}
