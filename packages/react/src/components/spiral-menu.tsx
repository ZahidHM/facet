import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import { cx } from "../lib/cx";

export type SpiralItem = { key: string; label: string; icon: ReactNode; onSelect?: () => void };
const ITEM = 44, FAB = 56, GAP = 54; // GAP: separación mínima entre centros vecinos

/** Arco centrado hacia arriba: el paso angular sale de la separación fija, así 4 u 8 ítems respiran igual. Con `step` > 0 el radio crece por ítem y el arco se vuelve espiral. */
function layout(n: number, r0: number, dr: number) {
  const raw: { r: number; th: number }[] = [];
  let th = 0;
  for (let i = 0; i < n; i++) { const r = r0 + i * dr; raw.push({ r, th }); th += 2 * Math.asin(Math.min(1, GAP / 2 / r)); }
  const mid = n > 1 ? raw[n - 1].th / 2 : 0;
  const pts = raw.map(({ r, th }) => { const a = ((-90 + ((th - mid) * 180) / Math.PI) * Math.PI) / 180; return { x: Math.round(r * Math.cos(a)), y: Math.round(r * Math.sin(a)) }; });
  const xs = [0, ...pts.map((p) => p.x)], ys = [0, ...pts.map((p) => p.y)], pad = ITEM / 2 + 6;
  const half = Math.max(...xs.map(Math.abs)) + pad, y0 = Math.min(...ys) - pad - 46; // simétrica: el botón queda en el centro horizontal
  return { pts, w: half * 2, h: Math.max(...ys) + pad - y0, cx: half, cy: -y0 };
}

const Swirl = () => <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden><path d="M12 12a1.500 1.500 0 0 1 3 0 3.500 3.500 0 0 1-7 0 5.500 5.500 0 0 1 11 0 7.500 7.500 0 0 1-15 0" /></svg>;
const Close = () => <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden><path d="m6 6 12 12M18 6 6 18" /></svg>;

/**
 * Menú en espiral/abanico: el botón central despliega los ítems girando hacia afuera, centrados sobre él. Web y móvil:
 * clic/toque abre y elige; o mantén presionado y desliza sobre un ítem y suelta (sin levantar el dedo).
 * Teclado: Intro abre, flechas recorren, Esc cierra. `fixed` lo ancla abajo al centro de la pantalla con velo.
 */
export function SpiralMenu({ items, onSelect, radius = 100, step = 0, fixed, label = "Menú", icon }: {
  items: SpiralItem[]; onSelect?: (it: SpiralItem, i: number) => void; radius?: number; step?: number; fixed?: boolean; label?: string; icon?: ReactNode;
}) {
  const [open, setOpen] = useState(false), [act, setAct] = useState(-1);
  const L = useMemo(() => layout(items.length, radius, step), [items.length, radius, step]);
  const root = useRef<HTMLDivElement>(null), fab = useRef<HTMLButtonElement>(null);
  const g = useRef({ down: false, was: false, moved: false, hit: -1, x: 0, y: 0 }), kb = useRef(false);
  const close = () => { setOpen(false); setAct(-1); };
  const pick = (i: number) => { close(); fab.current?.focus({ preventScroll: true }); items[i].onSelect?.(); onSelect?.(items[i], i); };
  const hit = (e: { clientX: number; clientY: number }) => {
    const b = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>("[data-i]");
    return b && root.current?.contains(b) ? Number(b.dataset.i) : -1;
  };

  // si el espacio es menor que la espiral (celda estrecha, móvil pequeño) se encoge entera con `zoom` en vez de salirse
  useLayoutEffect(() => {
    const el = root.current, host = el?.parentElement;
    if (!el || !host) return;
    const fit = () => { const avail = fixed ? innerWidth - 16 : host.clientWidth; el.style.zoom = String(Math.min(1, avail / L.w)); };
    const ro = new ResizeObserver(fit);
    ro.observe(host); fit(); addEventListener("resize", fit);
    return () => { ro.disconnect(); removeEventListener("resize", fit); };
  }, [L.w, fixed]);

  useEffect(() => { if (act >= 0) navigator.vibrate?.(6); }, [act]);
  useEffect(() => {
    if (!open) return;
    if (kb.current) root.current?.querySelector<HTMLElement>("[role=menuitem]")?.focus({ preventScroll: true });
    const away = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) close(); };
    const esc = (e: globalThis.KeyboardEvent) => { if (e.key === "Escape") { close(); fab.current?.focus({ preventScroll: true }); } };
    document.addEventListener("pointerdown", away); document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("pointerdown", away); document.removeEventListener("keydown", esc); };
  }, [open]);

  const arrows = (e: KeyboardEvent<HTMLElement>) => {
    const d = /Arrow(Right|Down)/.test(e.key) ? 1 : /Arrow(Left|Up)/.test(e.key) ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const b = [...e.currentTarget.querySelectorAll<HTMLElement>("[role=menuitem]")];
    b[(b.indexOf(document.activeElement as HTMLElement) + d + b.length) % b.length]?.focus();
  };

  return (
    <div ref={root} className={cx("fx-spiral", fixed && "fx-spiral--fixed")} data-open={open}
      style={{ "--w": `${L.w}px`, "--h": `${L.h}px`, "--cx": `${L.cx}px`, "--cy": `${L.cy}px` } as CSSProperties}>
      {fixed && open && <div className="fx-spiral__scrim" aria-hidden onClick={close} />}
      <p className="fx-spiral__cap" aria-live="polite">{open && <><b>{items[act]?.label ?? "Elige una sección"}</b><small>{act >= 0 ? "Suelta para abrir" : "Toca, o desliza y suelta"}</small></>}</p>
      <div role="menu" aria-label={label} onKeyDown={arrows}>
        {items.map((it, i) => (
          <button key={it.key} type="button" role="menuitem" data-i={i} data-on={act === i || undefined} aria-label={it.label} inert={!open}
            className="fx-spiral__item" style={{ "--x": `${L.pts[i].x}px`, "--y": `${L.pts[i].y}px`, "--i": i } as CSSProperties}
            onClick={() => pick(i)} onFocus={() => setAct(i)} onPointerEnter={() => setAct(i)} onPointerLeave={() => setAct(-1)}>{it.icon}</button>
        ))}
      </div>
      <button ref={fab} type="button" className="fx-spiral__fab" aria-haspopup="menu" aria-expanded={open} aria-label={open ? "Cerrar menú" : label}
        onPointerDown={(e) => { if (e.pointerType === "mouse" && e.button) return; e.currentTarget.setPointerCapture(e.pointerId); g.current = { down: true, was: open, moved: false, hit: -1, x: e.clientX, y: e.clientY }; kb.current = false; if (!open) setOpen(true); }}
        onPointerMove={(e) => { const s = g.current; if (!s.down) return; if (Math.hypot(e.clientX - s.x, e.clientY - s.y) > 10) s.moved = true; s.hit = s.moved ? hit(e) : -1; setAct(s.hit); }}
        onPointerUp={(e) => { const s = g.current; if (!s.down) return; s.down = false; if (s.moved) { s.hit >= 0 ? pick(s.hit) : close(); } /* se elige lo resaltado: lo que ves es lo que abres */ else if (s.was) close(); }}
        onPointerCancel={() => { g.current.down = false; setAct(-1); }}
        onClick={(e) => { if (e.detail === 0) { kb.current = true; open ? close() : setOpen(true); } }}
        onContextMenu={(e) => e.preventDefault()}>
        <span className="fx-spiral__ico">{icon ?? <Swirl />}</span><span className="fx-spiral__x"><Close /></span>
      </button>
    </div>
  );
}
