import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { cx } from "../lib/cx";

export type NavItem2 = { key: string; label: string; icon?: ReactNode; href?: string; onSelect?: () => void };
const calm = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
/** Mueve el indicador al elemento activo; se recalcula al cambiar el tamaño. */
function useSlot(active: number, deps: unknown[] = []) {
  const box = useRef<HTMLElement>(null), [r, setR] = useState({ x: 0, w: 0 });
  useLayoutEffect(() => {
    const el = box.current; if (!el) return;
    const m = () => { const t = el.querySelectorAll<HTMLElement>("[data-i]")[active]; if (t) setR({ x: t.offsetLeft, w: t.offsetWidth }); };
    m(); const ro = new ResizeObserver(m); ro.observe(el); return () => ro.disconnect();
  }, [active, ...deps]);
  return { box, r };
}
const Item = ({ it, i, on, cls, pick }: { it: NavItem2; i: number; on: boolean; cls: string; pick: (i: number) => void }) => {
  const P = it.href ? "a" : "button", extra = it.href ? { href: it.href } : { type: "button" as const };
  return <P {...(extra as object)} data-i={i} className={cls} aria-current={on ? "page" : undefined} onClick={() => pick(i)}>{it.icon}{it.label}</P>;
};

/** Navegación en píldora: un fondo se desliza hasta el ítem activo y los demás se rellenan al pasar el puntero. */
export function PillNav({ items, value, onChange, label = "Navegación", className }: { items: NavItem2[]; value?: string; onChange?: (k: string) => void; label?: string; className?: string }) {
  const [own, setOwn] = useState(items[0]?.key), cur = value ?? own, a = Math.max(0, items.findIndex((x) => x.key === cur)), { box, r } = useSlot(a);
  const pick = (i: number) => { setOwn(items[i].key); onChange?.(items[i].key); items[i].onSelect?.(); };
  return (
    <nav ref={box as never} aria-label={label} className={cx("fx-pillnav", className)} style={{ "--x": `${r.x}px`, "--w": `${r.w}px` } as CSSProperties}>
      <i aria-hidden="true" />{items.map((it, i) => <Item key={it.key} it={it} i={i} on={i === a} cls="fx-pillnav__a" pick={pick} />)}
    </nav>
  );
}

/** Navegación "gooey": el indicador se estira como una gota al cambiar y suelta partículas al hacer clic. */
export function GooeyNav({ items, value, onChange, label = "Navegación", className }: { items: NavItem2[]; value?: string; onChange?: (k: string) => void; label?: string; className?: string }) {
  const [own, setOwn] = useState(items[0]?.key), cur = value ?? own, a = Math.max(0, items.findIndex((x) => x.key === cur)), { box, r } = useSlot(a), [burst, setBurst] = useState(0);
  const pick = (i: number) => { setOwn(items[i].key); onChange?.(items[i].key); items[i].onSelect?.(); if (!calm()) setBurst((b) => b + 1); };
  const bits = useRef(Array.from({ length: 10 }, (_, k) => ({ a: (k / 10) * 360 + Math.random() * 20, d: 22 + Math.random() * 26, s: 0.5 + Math.random() * 0.7 }))).current;
  return (
    <nav ref={box as never} aria-label={label} className={cx("fx-gooey", className)} style={{ "--x": `${r.x}px`, "--w": `${r.w}px` } as CSSProperties}>
      <svg width="0" height="0" aria-hidden="true" style={{ position: "absolute" }}><defs><filter id="fx-goo"><feGaussianBlur in="SourceGraphic" stdDeviation="7" result="b" /><feColorMatrix in="b" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -9" /></filter></defs></svg>
      <div className="fx-gooey__blob" aria-hidden="true"><i /><i /></div>
      {burst > 0 && <span key={burst} className="fx-gooey__fx" aria-hidden="true">{bits.map((p, k) => <u key={k} style={{ "--a": `${p.a}deg`, "--d": `${p.d}px`, "--s": p.s } as CSSProperties} />)}</span>}
      {items.map((it, i) => <Item key={it.key} it={it} i={i} on={i === a} cls="fx-gooey__a" pick={pick} />)}
    </nav>
  );
}

/** Menú de filas enormes: al entrar el puntero por arriba o por abajo, una banda con el texto repetido entra desde ese lado. */
export function FlowingMenu({ items, className }: { items: (NavItem2 & { accent?: string; note?: string })[]; className?: string }) {
  const [from, setFrom] = useState<Record<number, "t" | "b" | undefined>>({});
  const edge = (i: number, e: React.PointerEvent<HTMLElement>, on: boolean) => { const r = e.currentTarget.getBoundingClientRect(); setFrom((f) => ({ ...f, [i]: on ? (e.clientY - r.top < r.height / 2 ? "t" : "b") : f[i] })); };
  const [open, setOpen] = useState<number | null>(null);
  return (
    <div className={cx("fx-flow", className)}>
      {items.map((it, i) => {
        const P = it.href ? "a" : "button", extra = it.href ? { href: it.href } : { type: "button" as const };
        return (
          <div key={it.key} className="fx-flow__r" data-on={open === i || undefined} data-from={from[i] ?? "t"}
            onPointerEnter={(e) => { edge(i, e, true); setOpen(i); }} onPointerLeave={(e) => { edge(i, e, false); setOpen(null); }}>
            <P {...(extra as object)} className="fx-flow__l" onClick={it.onSelect} onFocus={() => setOpen(i)} onBlur={() => setOpen(null)}>{it.label}{it.note && <small className="fx-flow__n">{it.note}</small>}</P>
            <div className="fx-flow__m" aria-hidden="true"><div>{Array.from({ length: 6 }, (_, k) => <span key={k}>{it.label}{it.icon}<em /></span>)}</div></div>
          </div>
        );
      })}
    </div>
  );
}

/** Menú de panel que entra por capas y con los ítems escalonados. Botón con aria-expanded; Esc cierra. */
export function StaggeredMenu({ items, label = "Menú", title, className, fixed }: { items: NavItem2[]; label?: string; title?: ReactNode; className?: string; fixed?: boolean }) {
  const [open, setOpen] = useState(false), btn = useRef<HTMLButtonElement>(null);
  useEffect(() => { if (!open) return; const k = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); btn.current?.focus(); } }; addEventListener("keydown", k); return () => removeEventListener("keydown", k); }, [open]);
  return (
    <div className={cx("fx-stag", fixed && "fx-stag--fixed", className)} data-open={open || undefined}>
      <div className="fx-stag__bar">{title}<button ref={btn} type="button" className="fx-stag__btn" aria-expanded={open} aria-controls="fx-stag-p" onClick={() => setOpen(!open)}><span>{open ? "Cerrar" : label}</span><i aria-hidden="true" /></button></div>
      <div className="fx-stag__l1" aria-hidden="true" /><div className="fx-stag__l2" aria-hidden="true" />
      <nav id="fx-stag-p" className="fx-stag__p" aria-label={label} inert={!open}>
        <ol>{items.map((it, i) => { const P = it.href ? "a" : "button", extra = it.href ? { href: it.href } : { type: "button" as const };
          return <li key={it.key} style={{ "--i": i } as CSSProperties}><P {...(extra as object)} onClick={() => { it.onSelect?.(); setOpen(false); }}><small>{String(i + 1).padStart(2, "0")}</small>{it.label}</P></li>; })}</ol>
      </nav>
    </div>
  );
}

/** Dock estilo macOS: los iconos crecen según la cercanía del puntero. En táctil actúa como barra normal. */
export function Dock({ items, size = 48, max = 1.7, className }: { items: NavItem2[]; size?: number; max?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const move = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    ref.current?.querySelectorAll<HTMLElement>(".fx-dock__i").forEach((el) => { const r = el.getBoundingClientRect(), d = Math.abs(e.clientX - (r.left + r.width / 2)); el.style.setProperty("--k", String(1 + (max - 1) * Math.exp(-(d * d) / (2 * (size * 1.1) ** 2)))); });
  };
  const rest = () => ref.current?.querySelectorAll<HTMLElement>(".fx-dock__i").forEach((el) => el.style.setProperty("--k", "1"));
  return (
    <div ref={ref} role="toolbar" aria-label="Dock" className={cx("fx-dock", className)} style={{ "--sz": `${size}px` } as CSSProperties} onPointerMove={move} onPointerLeave={rest}>
      {items.map((it) => (
        <button key={it.key} type="button" className="fx-dock__i" aria-label={it.label} onClick={it.onSelect} onFocus={(e) => e.currentTarget.style.setProperty("--k", String(1 + (max - 1) * 0.6))} onBlur={rest}>
          <span className="fx-dock__t" role="tooltip">{it.label}</span>{it.icon}
        </button>
      ))}
    </div>
  );
}
