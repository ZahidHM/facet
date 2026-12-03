import { useId } from "react";

const W = 320;
/** Área/línea sin dependencias; hereda el color del tema. */
export function AreaChart({ data, height = 120, label }: { data: number[]; height?: number; label: string }) {
  const id = useId(), max = Math.max(...data), min = Math.min(...data), span = max - min || 1, H = height;
  const pts = data.map((v, i) => [(i / (data.length - 1)) * W, H - 8 - ((v - min) / span) * (H - 24)] as const);
  const line = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  return (
    <svg className="fx-chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} preserveAspectRatio="none" style={{ height }}>
      <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="var(--fx-accent)" stopOpacity=".38" /><stop offset="1" stopColor="var(--fx-accent)" stopOpacity="0" /></linearGradient></defs>
      {[0.25, 0.5, 0.75].map((g) => <line key={g} className="fx-grid" x1="0" x2={W} y1={H * g} y2={H * g} />)}
      <path className="fx-draw" d={`${line} L${W},${H} L0,${H} Z`} fill={`url(#${id})`} />
      <path className="fx-draw" d={line} fill="none" stroke="var(--fx-accent)" strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
    </svg>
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
