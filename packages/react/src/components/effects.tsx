import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { cx } from "../lib/cx";

/* Efectos de interacción sobre tarjetas y botones: solo React + CSS, con los tokens --fx-* del tema. */

type Base = { className?: string; style?: CSSProperties; children?: ReactNode };
type St = CSSProperties & Record<`--${string}`, string | number>;

const at = (e: React.PointerEvent<HTMLElement>) => { const r = e.currentTarget.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top, w: r.width, h: r.height }; };

/** Tarjeta con un foco de luz del color del tema que sigue al puntero. */
export function SpotlightCard({ className, style, children }: Base) {
  const move = (e: React.PointerEvent<HTMLElement>) => { const p = at(e), s = e.currentTarget.style; s.setProperty("--mx", `${p.x}px`); s.setProperty("--my", `${p.y}px`); };
  return <div className={cx("fx-card fx-spot", className)} style={style} onPointerMove={move}><div className="fx-card__body">{children}</div></div>;
}

/** Tarjeta que se inclina hacia el puntero, con un reflejo. `max` = grados máximos. */
export function TiltCard({ max = 10, className, style, children }: Base & { max?: number }) {
  const move = (e: React.PointerEvent<HTMLElement>) => {
    const p = at(e), s = e.currentTarget.style;
    s.setProperty("--rx", `${((0.5 - p.y / p.h) * max * 2).toFixed(2)}deg`); s.setProperty("--ry", `${((p.x / p.w - 0.5) * max * 2).toFixed(2)}deg`);
    s.setProperty("--mx", `${p.x}px`); s.setProperty("--my", `${p.y}px`);
  };
  const out = (e: React.PointerEvent<HTMLElement>) => { const s = e.currentTarget.style; s.setProperty("--rx", "0deg"); s.setProperty("--ry", "0deg"); };
  return <div className={cx("fx-card fx-tilt", className)} style={style} onPointerMove={move} onPointerLeave={out}><div className="fx-card__body">{children}</div></div>;
}

/** Un destello diagonal cruza el elemento al pasar el puntero. */
export function GlareHover({ className, style, children }: Base) {
  return <div className={cx("fx-glare", className)} style={style}>{children}</div>;
}

/** Botón o bloque con una estrella de luz que recorre los bordes superior e inferior. */
export function StarBorder({ className, style, children }: Base) {
  return <span className={cx("fx-star", className)} style={style}><span className="fx-star__b" aria-hidden="true" /><span className="fx-star__t" aria-hidden="true" /><span className="fx-star__c">{children}</span></span>;
}

/** Borde con un haz de luz que gira alrededor. */
export function BorderGlow({ className, style, children }: Base) {
  return <div className={cx("fx-bglow", className)} style={style}>{children}</div>;
}

/** Cada clic lanza una ráfaga de chispas desde el punto pulsado. */
export function ClickSpark({ count = 8, className, style, children }: Base & { count?: number }) {
  const [s, set] = useState<{ id: number; x: number; y: number }[]>([]), id = useRef(0);
  const down = (e: React.PointerEvent<HTMLElement>) => {
    const p = at(e), k = ++id.current;
    set((a) => [...a, { id: k, x: p.x, y: p.y }]); setTimeout(() => set((a) => a.filter((v) => v.id !== k)), 700);
  };
  return (
    <div className={cx("fx-sparkbox", className)} style={style} onPointerDown={down}>
      {children}
      {s.map((v) => <span key={v.id} className="fx-spark" aria-hidden="true" style={{ left: v.x, top: v.y }}>{Array.from({ length: count }, (_, i) => <i key={i} style={{ "--a": `${(360 / count) * i}deg` } as St} />)}</span>)}
    </div>
  );
}

/** El contenido es atraído hacia el puntero cuando se acerca. `pad` = zona de atracción (px); `strength` = fracción del recorrido. */
export function Magnet({ pad = 48, strength = 0.35, className, style, children }: Base & { pad?: number; strength?: number }) {
  const i = useRef<HTMLSpanElement>(null);
  const move = (e: React.PointerEvent<HTMLElement>) => { const r = i.current!.getBoundingClientRect(); i.current!.style.transform = `translate(${(e.clientX - (r.left + r.width / 2)) * strength}px, ${(e.clientY - (r.top + r.height / 2)) * strength}px)`; };
  return <span className={cx("fx-magnet", className)} style={{ padding: pad, margin: -pad, ...style }} onPointerMove={move} onPointerLeave={() => { i.current!.style.transform = ""; }}><span ref={i} className="fx-magnet__i">{children}</span></span>;
}

/** Cuadrícula de líneas que giran para apuntar al puntero. */
export function MagnetLines({ rows = 7, cols = 9, className, style }: { rows?: number; cols?: number } & Omit<Base, "children">) {
  const root = useRef<HTMLDivElement>(null);
  const aim = (x: number, y: number) => root.current?.querySelectorAll<HTMLElement>("i").forEach((el) => { const r = el.getBoundingClientRect(); el.style.setProperty("--r", `${(Math.atan2(y - (r.top + r.height / 2), x - (r.left + r.width / 2)) * 180) / Math.PI}deg`); });
  return (
    <div ref={root} className={cx("fx-mlines", className)} style={{ "--cols": cols, ...style } as St} role="img" aria-label="Líneas que apuntan al puntero" onPointerMove={(e) => aim(e.clientX, e.clientY)} onPointerLeave={() => root.current?.querySelectorAll<HTMLElement>("i").forEach((el) => el.style.removeProperty("--r"))}>
      {Array.from({ length: rows * cols }, (_, k) => <i key={k} />)}
    </div>
  );
}

/** Contador de rodillos: cada dígito sube hasta su valor al aparecer en pantalla. */
export function Counter({ value, prefix = "", suffix = "", locale = "es", className }: { value: number; prefix?: string; suffix?: string; locale?: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null), [on, set] = useState(false);
  useEffect(() => {
    const el = ref.current!, io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { set(true); io.disconnect(); } });
    io.observe(el); return () => io.disconnect();
  }, []);
  const full = prefix + value.toLocaleString(locale) + suffix;
  return (
    <span ref={ref} className={cx("fx-counter", className)}>
      <span className="fx-sr">{full}</span>
      <span aria-hidden="true" className="fx-counter__r">
        {[...full].map((c, i) => /\d/.test(c)
          ? <span key={i} className="fx-roll"><span style={{ transform: `translateY(${on ? -Number(c) : 0}em)`, transitionDelay: `${i * 60}ms` }}>{"0123456789".split("").map((d) => <b key={d}>{d}</b>)}</span></span>
          : <span key={i}>{c}</span>)}
      </span>
    </span>
  );
}
