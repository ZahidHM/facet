import { useId } from "react";
import { cx } from "../lib/cx";

/* Imágenes de borrador: ilustraciones SVG que usan SOLO tokens del tema, así que cambian solas de paleta con cada tema.
   Sirven mientras no hay fotos reales (nunca dejes cajas grises ni un <img> roto). Mismo `seed` = misma imagen. */
export type PictureScene = "peaks" | "dunes" | "sea" | "hills" | "city" | "arches";
const rnd = (seed: number) => { let s = seed * 9301 + 49297; return () => ((s = (s * 9301 + 49297) % 233280) / 233280); };
const ridge = (r: () => number, base: number, amp: number, n: number, sharp: boolean) => {
  const pts = Array.from({ length: n + 1 }, (_, i) => [i * 400 / n, base - r() * amp] as const);
  const d = sharp ? pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(0)} ${y.toFixed(0)}`).join("") : pts.map(([x, y], i) => i ? `T${x.toFixed(0)} ${y.toFixed(0)}` : `M${x.toFixed(0)} ${y.toFixed(0)} Q${(200 / n).toFixed(0)} ${(y - amp / 2).toFixed(0)}`).join("");
  return `${d}L400 200L0 200Z`;
};
const mix = (a: string, b: string, p: number) => `color-mix(in oklab, ${a} ${p}%, ${b})`;

export function Picture({ scene = "peaks", seed = 1, ratio = "2 / 1", label, className }: { scene?: PictureScene; seed?: number; ratio?: string; label: string; className?: string }) {
  const id = useId(), r = rnd(seed + scene.length * 7), sunX = 60 + r() * 280, sunY = 40 + r() * 50;
  const sky = ({ peaks: ["var(--fx-accent-2)", "var(--fx-bg)"], dunes: ["var(--fx-warn)", "var(--fx-bad)"], sea: ["var(--fx-bad)", "var(--fx-accent)"], hills: ["var(--fx-ok)", "var(--fx-bg)"], city: ["var(--fx-accent)", "var(--fx-bg)"], arches: ["var(--fx-accent-2)", "var(--fx-accent)"] } as Record<PictureScene, [string, string]>)[scene];
  const far = ridge(r, scene === "sea" ? 118 : 120, scene === "city" ? 70 : 60, scene === "dunes" ? 4 : 8, scene === "peaks" || scene === "city");
  const near = ridge(r, 165, 38, scene === "dunes" ? 4 : 7, scene === "peaks");
  return (
    <svg className={cx("fx-pic", className)} style={{ aspectRatio: ratio }} viewBox="0 0 400 200" preserveAspectRatio="xMidYMid slice" role="img" aria-label={label}>
      <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={sky[0]} /><stop offset="1" stopColor={sky[1]} /></linearGradient></defs>
      <rect width="400" height="200" fill={`url(#${id})`} />
      <circle cx={sunX} cy={sunY} r={18 + r() * 14} fill="var(--fx-fg)" opacity=".8" />
      {scene === "arches" && [0, 1, 2].map((i) => <path key={i} d={`M${70 + i * 110} 200V${110 - i * 8}a45 45 0 0 1 90 0V200Z`} fill={mix("var(--fx-bg)", "var(--fx-accent-2)", 70 - i * 15)} opacity=".9" />)}
      {scene !== "arches" && <path d={far} fill={mix("var(--fx-accent-2)", "var(--fx-bg)", 45)} />}
      {scene === "city" && Array.from({ length: 9 }, (_, i) => <rect key={i} x={20 + i * 42} y={110 - r() * 50} width="26" height="120" fill={mix("var(--fx-bg)", "var(--fx-accent)", 82)} />)}
      <path d={near} fill={mix("var(--fx-bg)", "var(--fx-accent)", 80)} />
    </svg>
  );
}
