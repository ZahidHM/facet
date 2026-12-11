import { type CSSProperties, type ReactNode } from "react";
import { cx } from "../lib/cx";

export const LOADERS = ["ring", "dots", "bars", "pulse", "orbit", "wave", "grid", "square", "dna", "bounce"] as const;
export type LoaderVariant = (typeof LOADERS)[number];
const PARTS: Record<LoaderVariant, number> = { ring: 1, dots: 3, bars: 4, pulse: 2, orbit: 3, wave: 5, grid: 9, square: 4, dna: 8, bounce: 1 };

/** Indicador de carga con 10 formas, todas con los colores del tema. `label` es el texto accesible (y se muestra si `showLabel`). */
export function Loader({ variant = "ring", size = 40, label = "Cargando", showLabel, className }: { variant?: LoaderVariant; size?: number; label?: string; showLabel?: boolean; className?: string }) {
  return (
    <span role="status" className={cx("fx-loader", className)} data-v={variant} style={{ "--sz": `${size}px` } as CSSProperties}>
      <span className="fx-loader__g" aria-hidden="true">{Array.from({ length: PARTS[variant] }, (_, i) => <i key={i} style={{ "--i": i } as CSSProperties} />)}</span>
      {showLabel ? <span className="fx-loader__t">{label}…</span> : <span className="fx-sr">{label}</span>}
    </span>
  );
}

/** Pantalla de carga completa (splash). Al pasar `show` a false se desvanece; con `fixed={false}` queda dentro de su contenedor. */
export function PageLoader({ show = true, variant = "orbit", title, fixed = true, children }: { show?: boolean; variant?: LoaderVariant; title?: ReactNode; fixed?: boolean; children?: ReactNode }) {
  return (
    <div className={cx("fx-pageload", !fixed && "fx-pageload--in")} data-hidden={!show || undefined} aria-hidden={!show}>
      <Loader variant={variant} size={56} />
      {title && <b className="fx-display">{title}</b>}
      {children}
    </div>
  );
}
