import { useState, type ReactNode, type CSSProperties } from "react";
import { cx } from "../lib/cx";
import { Badge } from "./badge";

/** Rejilla bento (Linear, Vercel, Apple): tarjetas de tamaños distintos con foco que sigue al puntero. En móvil, una columna. */
export function BentoGrid({ children, className }: { children: ReactNode; className?: string }) { return <div className={cx("fx-bento", className)}>{children}</div>; }
export function BentoCard({ title, children, visual, size = "sm", className, style }: { title?: ReactNode; children?: ReactNode; visual?: ReactNode; size?: "sm" | "wide" | "tall" | "big"; className?: string; style?: CSSProperties }) {
  const move = (e: React.PointerEvent<HTMLElement>) => { const r = e.currentTarget.getBoundingClientRect(); e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`); e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`); };
  return (
    <article className={cx("fx-bento__c", `fx-bento__c--${size}`, className)} style={style} onPointerMove={move}>
      {visual && <div className="fx-bento__v">{visual}</div>}
      <div className="fx-bento__t">{title && <h3>{title}</h3>}{children && <p>{children}</p>}</div>
    </article>
  );
}

/** Plan de precios (Stripe, Vercel): precio grande, lista de lo incluido y una sola acción; `featured` lo destaca. */
export function PricingCard({ name, price, per, blurb, features, cta, featured, badge }: { name: string; price: ReactNode; per?: string; blurb?: string; features: string[]; cta: ReactNode; featured?: boolean; badge?: string }) {
  return (
    <section className={cx("fx-plan", featured && "fx-plan--on")} aria-label={`Plan ${name}`}>
      <div className="fx-plan__h"><h3 className="fx-card__title">{name}</h3>{badge && <Badge tone="accent">{badge}</Badge>}</div>
      <p className="fx-plan__p"><b className="fx-display">{price}</b>{per && <span>{per}</span>}</p>
      {blurb && <p className="fx-plan__bl">{blurb}</p>}
      <ul>{features.map((f) => <li key={f}><svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M3 8.5l3.2 3L13 4.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>{f}</li>)}</ul>
      <div className="fx-plan__cta">{cta}</div>
    </section>
  );
}

/** Marquesina infinita (logos de clientes, citas): se detiene al pasar el puntero y con menos movimiento queda quieta. */
export function Marquee({ children, speed = 30, reverse, label }: { children: ReactNode; speed?: number; reverse?: boolean; label?: string }) {
  return (
    <div className="fx-marq" role="group" aria-label={label} style={{ ["--fx-marq-s" as string]: `${speed}s` }} data-rev={reverse || undefined}>
      <div className="fx-marq__t">{children}</div><div className="fx-marq__t" aria-hidden="true">{children}</div>
    </div>
  );
}

/** Bloque de código con nombre de archivo y botón Copiar (documentación de Stripe, Vercel). */
export function CodeBlock({ code, filename, lang }: { code: string; filename?: string; lang?: string }) {
  const [ok, set] = useState(false);
  const copy = async () => { try { await navigator.clipboard.writeText(code); set(true); setTimeout(() => set(false), 1600); } catch { /* sin permiso: no hace nada */ } };
  return (
    <figure className="fx-code">
      <figcaption><span>{filename ?? lang ?? "código"}</span><button onClick={copy} aria-live="polite">{ok ? "Copiado" : "Copiar"}</button></figcaption>
      <pre><code>{code}</code></pre>
    </figure>
  );
}
