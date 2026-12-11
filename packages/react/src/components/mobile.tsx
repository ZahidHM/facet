import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type ButtonHTMLAttributes, type CSSProperties, type KeyboardEvent as RKeyboardEvent, type ReactNode, type RefObject } from "react";
import { cx } from "../lib/cx";

/* ───────────── utilidades ───────────── */

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';
const reduced = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Vibración segura: no hace nada (y no lanza) si el dispositivo no la tiene, el navegador la bloquea o hay reduced-motion. */
export const Haptics = {
  vibrate(p: number | number[]): boolean { try { return typeof navigator !== "undefined" && "vibrate" in navigator && !reduced() ? navigator.vibrate(p) : false; } catch { return false; } },
  tap: () => Haptics.vibrate(8), select: () => Haptics.vibrate(4), success: () => Haptics.vibrate([12, 40, 12]), warning: () => Haptics.vibrate([30, 50, 30]), error: () => Haptics.vibrate([40, 40, 40, 40, 40]),
};

/** Márgenes seguros del dispositivo (notch, barra de gestos) en px, vía env(safe-area-inset-*). */
export function useSafeArea() {
  const [s, set] = useState({ top: 0, right: 0, bottom: 0, left: 0 });
  useEffect(() => {
    const el = document.createElement("div");
    el.style.cssText = "position:fixed;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)";
    document.body.appendChild(el);
    const read = () => { const c = getComputedStyle(el), n = { top: parseFloat(c.paddingTop) || 0, right: parseFloat(c.paddingRight) || 0, bottom: parseFloat(c.paddingBottom) || 0, left: parseFloat(c.paddingLeft) || 0 }; set((o) => (o.top === n.top && o.right === n.right && o.bottom === n.bottom && o.left === n.left ? o : n)); };
    read(); addEventListener("resize", read); addEventListener("orientationchange", read);
    return () => { removeEventListener("resize", read); removeEventListener("orientationchange", read); el.remove(); };
  }, []);
  return s;
}

/** Alto (px) que ocupa el teclado en pantalla, medido con visualViewport. 0 si no hay teclado o el navegador redimensiona solo. */
export function useKeyboardInset() {
  const [h, set] = useState(0);
  useEffect(() => {
    const v = window.visualViewport; if (!v) return;
    const f = () => set(v.scale > 1.01 ? 0 : Math.max(0, Math.round(innerHeight - v.height - v.offsetTop)));
    f(); v.addEventListener("resize", f); v.addEventListener("scroll", f);
    return () => { v.removeEventListener("resize", f); v.removeEventListener("scroll", f); };
  }, []);
  return h;
}

/** true cuando el usuario baja por el scroll de `ref` (o de la ventana) y false al subir o estar arriba. */
export function useScrollCollapse(ref?: RefObject<HTMLElement | null>, threshold = 12) {
  const [c, set] = useState(false);
  useEffect(() => {
    const t: HTMLElement | Window = ref?.current ?? window, top = () => (t instanceof Window ? t.scrollY : t.scrollTop);
    let last = top(), acc = 0;
    const on = () => {
      const y = top(), d = y - last; last = y;
      if (y <= 4) { acc = 0; return set(false); }
      acc = Math.sign(d) === Math.sign(acc) ? acc + d : d;
      if (acc > threshold) set(true); else if (acc < -threshold) set(false);
    };
    t.addEventListener("scroll", on, { passive: true });
    return () => t.removeEventListener("scroll", on);
  }, [ref, threshold]);
  return c;
}

function useControlled<T>(value: T | undefined, def: T, on?: (v: T) => void): [T, (v: T) => void] {
  const [own, setOwn] = useState(def), ctl = value !== undefined;
  return [ctl ? value : own, useCallback((v: T) => { if (!ctl) setOwn(v); on?.(v); }, [ctl, on])];
}

/** Foco: entra al abrir, queda atrapado (si es modal), Esc cierra y el foco vuelve a donde estaba. */
function useLayer(open: boolean, ref: RefObject<HTMLElement | null>, onClose: () => void, { trap = true, dismissible = true } = {}) {
  const prev = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (!open) return;
    prev.current = document.activeElement as HTMLElement | null;
    const raf = requestAnimationFrame(() => { const el = ref.current; (el?.querySelector<HTMLElement>("[data-autofocus]") ?? el)?.focus({ preventScroll: true }); });
    return () => { cancelAnimationFrame(raf); const p = prev.current; if (p && document.contains(p)) p.focus({ preventScroll: true }); };
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps
  return (e: RKeyboardEvent) => {
    if (e.key === "Escape" && dismissible) { e.stopPropagation(); onClose(); return; }
    if (e.key !== "Tab" || !trap || !ref.current) return;
    const f = [...ref.current.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((x) => x.getClientRects().length), a = document.activeElement;
    if (!f.length) { e.preventDefault(); return; }
    const first = f[0]!, last = f[f.length - 1]!;
    if (e.shiftKey && (a === first || a === ref.current)) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && a === last) { e.preventDefault(); first.focus(); }
  };
}

function useLockScroll(on: boolean) {
  useEffect(() => { if (!on) return; const o = document.body.style.overflow; document.body.style.overflow = "hidden"; return () => { document.body.style.overflow = o; }; }, [on]);
}

/* ───────────── BottomSheet ───────────── */

export type BottomSheetProps = {
  open: boolean; onOpenChange: (open: boolean) => void;
  /** Alturas (fracción 0–1 del contenedor) a las que se ancla la hoja, de menor a mayor. */
  snapPoints?: number[]; snap?: number; defaultSnap?: number; onSnapChange?: (index: number) => void;
  /** Permite cerrar arrastrando hacia abajo, con Esc o tocando el fondo. */
  dismissible?: boolean; modal?: boolean; title?: ReactNode; label?: string;
  /** Se posiciona dentro del padre (que debe ser `position: relative`) en vez de la ventana: marcos de teléfono, vistas previas. */
  contained?: boolean; className?: string; children?: ReactNode;
};

export function BottomSheet({ open, onOpenChange, snapPoints = [0.5, 1], snap, defaultSnap, onSnapChange, dismissible = true, modal = true, title, label, contained, className, children }: BottomSheetProps) {
  const pts = [...snapPoints].sort((a, b) => a - b), last = pts.length - 1, maxF = pts[last] ?? 1;
  const [idx, setIdx] = useControlled<number>(snap, clamp(defaultSnap ?? Math.min(1, last), 0, last), onSnapChange);
  const host = useRef<HTMLDivElement>(null), sheet = useRef<HTMLDivElement>(null), body = useRef<HTMLDivElement>(null), [H, setH] = useState(0), tid = useId();
  const closedY = H * maxF, yOf = (i: number) => H * (maxF - (pts[i] ?? maxF));
  const kb = useKeyboardInset();
  useLockScroll(open && modal && !contained);
  useLayoutEffect(() => {
    const el = host.current; if (!el) return;
    setH(el.clientHeight); const ro = new ResizeObserver(() => setH(el.clientHeight)); ro.observe(el); return () => ro.disconnect();
  }, []);
  const targetY = open ? yOf(Math.min(idx, last)) : closedY;
  const curY = useRef(0);
  // En escritorio (ratón, ≥720px) la hoja flota con margen: en vez de desplazarla, CSS cambia su altura según --fx-sh-y.
  const apply = (y: number) => { const s = sheet.current; if (!s) return; curY.current = y; host.current?.style.setProperty("--fx-sh-y", `${y}px`); s.style.transform = matchMedia("(min-width: 720px) and (pointer: fine)").matches ? "none" : `translate3d(0,${y}px,0)`; host.current?.style.setProperty("--fx-sh-p", String(clamp(1 - y / (closedY || 1), 0, 1))); };
  useLayoutEffect(() => { apply(targetY); }, [targetY, H]); // eslint-disable-line react-hooks/exhaustive-deps

  const drag = useRef({ on: false, sy: 0, y0: 0, y: 0, moved: false, s: [] as [number, number][] });
  const start = (cy: number) => { const d = drag.current; d.on = true; d.moved = false; d.sy = cy; d.y0 = d.y = curY.current; d.s = [[performance.now(), cy]]; sheet.current?.setAttribute("data-drag", ""); };
  const move = (cy: number) => {
    const d = drag.current; if (!d.on) return;
    if (Math.abs(cy - d.sy) > 4) d.moved = true;
    let y = d.y0 + cy - d.sy; const lo = dismissible ? closedY : yOf(0);
    if (y < 0) y *= 0.2; else if (y > lo) y = lo + (y - lo) * 0.2;
    d.y = y; d.s.push([performance.now(), cy]); if (d.s.length > 6) d.s.shift(); apply(y);
  };
  const end = () => {
    const d = drag.current; if (!d.on) return; d.on = false; sheet.current?.removeAttribute("data-drag");
    const a = d.s[0]!, b = d.s[d.s.length - 1]!, v = b[0] > a[0] ? (b[1] - a[1]) / (b[0] - a[0]) : 0, proj = d.y + v * 180;
    const cands = pts.map((_, i) => ({ i, y: yOf(i) })); if (dismissible) cands.push({ i: -1, y: closedY });
    const best = cands.reduce((m, c) => (Math.abs(c.y - proj) < Math.abs(m.y - proj) ? c : m));
    if (best.i < 0) { apply(closedY); onOpenChange(false); } else { apply(best.y); setIdx(best.i); }
  };
  const api = useRef({ start, move, end }); api.current = { start, move, end };

  // El contenido desliza la hoja solo si el scroll interno no puede absorber el gesto (arriba del todo o hoja no expandida).
  useEffect(() => {
    const b = body.current; if (!b) return;
    let mode: "" | "sheet" | "scroll" = "", sy = 0;
    const ts = (e: TouchEvent) => { mode = ""; sy = e.touches[0]!.clientY; };
    const tm = (e: TouchEvent) => {
      const y = e.touches[0]!.clientY, dy = y - sy;
      if (!mode) {
        if (Math.abs(dy) < 4) return;
        mode = (dy > 0 && b.scrollTop <= 0) || (dy < 0 && idxRef.current < last) ? "sheet" : "scroll";
        if (mode === "sheet") api.current.start(y);
      }
      if (mode === "sheet") { if (e.cancelable) e.preventDefault(); api.current.move(y); }
    };
    const te = () => { if (mode === "sheet") api.current.end(); mode = ""; };
    b.addEventListener("touchstart", ts, { passive: true }); b.addEventListener("touchmove", tm, { passive: false }); b.addEventListener("touchend", te); b.addEventListener("touchcancel", te);
    return () => { b.removeEventListener("touchstart", ts); b.removeEventListener("touchmove", tm); b.removeEventListener("touchend", te); b.removeEventListener("touchcancel", te); };
  }, [last]);
  const idxRef = useRef(idx); idxRef.current = idx;

  const onKey = useLayer(open, sheet, () => onOpenChange(false), { trap: modal, dismissible });
  const step = (d: number) => setIdx(clamp(idx + d, 0, last));
  const handleKey = (e: RKeyboardEvent) => {
    if (e.key === "ArrowUp") { e.preventDefault(); step(1); } else if (e.key === "ArrowDown") { e.preventDefault(); if (idx === 0 && dismissible) onOpenChange(false); else step(-1); }
    else if (e.key === "Home") { e.preventDefault(); setIdx(last); } else if (e.key === "End") { e.preventDefault(); setIdx(0); }
  };
  const pointer = {
    onPointerDown: (e: React.PointerEvent) => { if (e.button !== 0) return; (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); start(e.clientY); },
    onPointerMove: (e: React.PointerEvent) => move(e.clientY), onPointerUp: end, onPointerCancel: end,
  };
  const host_style = { ["--fx-sh-kb" as string]: contained ? "0px" : `${kb}px`, ["--fx-sh-h" as string]: `${H * maxF}px` } as CSSProperties;
  return (
    <div ref={host} className={cx("fx-sheet", contained && "fx-sheet--in", className)} data-open={open || undefined} style={host_style}>
      {modal && <div className="fx-sheet__scrim" onClick={() => dismissible && onOpenChange(false)} aria-hidden="true" />}
      <div ref={sheet} className="fx-sheet__panel" role="dialog" aria-modal={modal} aria-labelledby={title ? tid : undefined} aria-label={title ? undefined : label ?? "Hoja inferior"} tabIndex={-1} inert={!open} onKeyDown={onKey}>
        <div className="fx-sheet__grab" {...pointer}>
          <button type="button" className="fx-sheet__handle" aria-label={`Tamaño de la hoja: ${Math.round((pts[idx] ?? 1) * 100)} %. Flechas arriba y abajo para cambiarlo`} onKeyDown={handleKey} onClick={() => { if (!drag.current.moved) setIdx(idx >= last ? 0 : idx + 1); }} />
          {title && <h2 id={tid} className="fx-sheet__title">{title}</h2>}
        </div>
        <div ref={body} className="fx-sheet__body" data-full={idx >= last || undefined}>{children}</div>
      </div>
    </div>
  );
}

/* ───────────── ActionSheet ───────────── */

export type SheetAction = { label: ReactNode; onSelect?: () => void; tone?: "danger"; disabled?: boolean; icon?: ReactNode };

export function ActionSheet({ open, onOpenChange, title, message, actions, cancelLabel = "Cancelar", contained, className }: {
  open: boolean; onOpenChange: (open: boolean) => void; title?: ReactNode; message?: ReactNode; actions: SheetAction[]; cancelLabel?: string; contained?: boolean; className?: string;
}) {
  const panel = useRef<HTMLDivElement>(null), tid = useId(), mid = useId();
  useLockScroll(open && !contained);
  const onKey = useLayer(open, panel, () => onOpenChange(false));
  const arrows = (e: RKeyboardEvent) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    const f = [...panel.current!.querySelectorAll<HTMLElement>("button:not([disabled])")], i = f.indexOf(document.activeElement as HTMLElement);
    e.preventDefault(); f[(i + (e.key === "ArrowDown" ? 1 : -1) + f.length) % f.length]?.focus();
  };
  return (
    <div className={cx("fx-as", contained && "fx-sheet--in", className)} data-open={open || undefined}>
      <div className="fx-sheet__scrim" onClick={() => onOpenChange(false)} aria-hidden="true" />
      <div ref={panel} className="fx-as__panel" role="dialog" aria-modal="true" aria-labelledby={title ? tid : undefined} aria-describedby={message ? mid : undefined} aria-label={title ? undefined : "Acciones"} tabIndex={-1} inert={!open} onKeyDown={(e) => { onKey(e); arrows(e); }}>
        <div className="fx-as__group">
          {(title || message) && <div className="fx-as__head">{title && <h2 id={tid}>{title}</h2>}{message && <p id={mid}>{message}</p>}</div>}
          {actions.map((a, i) => (
            <button key={i} type="button" className="fx-as__btn" data-tone={a.tone} disabled={a.disabled} data-autofocus={i === 0 || undefined} onClick={() => { a.onSelect?.(); onOpenChange(false); }}>{a.icon && <span aria-hidden="true">{a.icon}</span>}{a.label}</button>
          ))}
        </div>
        <div className="fx-as__group"><button type="button" className="fx-as__btn fx-as__btn--cancel" onClick={() => onOpenChange(false)}>{cancelLabel}</button></div>
      </div>
    </div>
  );
}

/* ───────────── SwipeActions ───────────── */

export type SwipeAction = { id: string; label: string; icon?: ReactNode; tone?: "accent" | "danger" | "ok" | "neutral"; onSelect: () => void };
const ACT_W = 84;

/**
 * Fila deslizable. `leading` se revela deslizando a la derecha, `trailing` a la izquierda; la primera acción de cada lista
 * es la del borde y se ejecuta con un deslizamiento largo (`fullSwipe`). Teclado: flechas abren, Esc cierra, Tab recorre los botones.
 */
export function SwipeActions({ leading = [], trailing = [], fullSwipe = true, label = "Fila con acciones", children, className }: {
  leading?: SwipeAction[]; trailing?: SwipeAction[]; fullSwipe?: boolean; label?: string; children: ReactNode; className?: string;
}) {
  const root = useRef<HTMLDivElement>(null), s = useRef({ x: 0, sx: 0, sy: 0, x0: 0, mode: "" as "" | "x" | "y", id: -1, t: 0, vx: 0, lx: 0, full: false, swallow: false });
  const [side, setSide] = useState<"" | "leading" | "trailing">("");
  const lw = leading.length * ACT_W, tw = trailing.length * ACT_W;
  const set = (x: number, full = false) => {
    const r = root.current; if (!r) return; s.current.x = x;
    r.style.setProperty("--x", `${x}px`); r.style.setProperty("--lw", `${Math.max(x, 0)}px`); r.style.setProperty("--tw", `${Math.max(-x, 0)}px`);
    const sd = x > 0.5 ? "leading" : x < -0.5 ? "trailing" : ""; if (r.dataset.side !== sd) { r.dataset.side = sd; setSide(sd); }
    if (full !== s.current.full) { s.current.full = full; r.toggleAttribute("data-full", full); if (full) Haptics.tap(); }
  };
  const settle = (x: number) => { root.current?.removeAttribute("data-drag"); set(x); };
  const close = () => settle(0);
  const run = (a: SwipeAction) => { a.onSelect(); close(); };
  const complete = (dir: 1 | -1) => {
    const w = root.current!.clientWidth, a = dir > 0 ? leading[0] : trailing[0]; root.current!.removeAttribute("data-drag"); set(dir * w, true);
    setTimeout(() => { a?.onSelect(); settle(0); }, 220);
  };
  const down = (e: React.PointerEvent) => {
    const t = s.current; if (e.button !== 0 || (e.target as HTMLElement).closest(".fx-sa__acts")) return;
    t.id = e.pointerId; t.sx = e.clientX; t.sy = e.clientY; t.x0 = t.x; t.mode = ""; t.t = performance.now(); t.lx = e.clientX; t.vx = 0;
  };
  const moveP = (e: React.PointerEvent) => {
    const t = s.current; if (e.pointerId !== t.id) return;
    const dx = e.clientX - t.sx, dy = e.clientY - t.sy;
    if (!t.mode) {
      if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) { t.mode = "x"; (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); root.current!.setAttribute("data-drag", ""); }
      else if (Math.abs(dy) > 8) { t.mode = "y"; return; } else return;
    }
    if (t.mode !== "x") return;
    const now = performance.now(), W = root.current!.clientWidth, lim = fullSwipe ? W : 0;
    t.vx = (e.clientX - t.lx) / Math.max(1, now - t.t); t.t = now; t.lx = e.clientX;
    let x = t.x0 + dx;
    const maxR = leading.length ? (fullSwipe ? W : lw) : 0, maxL = trailing.length ? (fullSwipe ? W : tw) : 0;
    if (x > maxR) x = maxR + (x - maxR) * 0.15; else if (-x > maxL) x = -(maxL + (-x - maxL) * 0.15);
    void lim; set(x, fullSwipe && (x > W * 0.55 || -x > W * 0.55) && (x > 0 ? leading.length > 0 : trailing.length > 0));
  };
  const up = (e: React.PointerEvent) => {
    const t = s.current; if (e.pointerId !== t.id) return; t.id = -1;
    if (t.mode !== "x") return;
    t.swallow = true; setTimeout(() => { t.swallow = false; }, 0);
    const x = t.x, W = root.current!.clientWidth, v = t.vx;
    if (t.full) return complete(x > 0 ? 1 : -1);
    if (x > 0 && leading.length) settle(x > lw * 0.4 || v > 0.5 ? lw : v < -0.5 ? 0 : x > lw * 0.5 ? lw : 0);
    else if (x < 0 && trailing.length) settle(-x > tw * 0.4 || v < -0.5 ? -tw : v > 0.5 ? 0 : -x > tw * 0.5 ? -tw : 0);
    else settle(0);
    void W;
  };
  useEffect(() => {
    if (!side) return;
    const away = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) close(); };
    document.addEventListener("pointerdown", away, true); return () => document.removeEventListener("pointerdown", away, true);
  }, [side]); // eslint-disable-line react-hooks/exhaustive-deps
  const key = (e: RKeyboardEvent) => {
    if (e.target !== e.currentTarget && e.key !== "Escape") return;
    const x = s.current.x, open = (sd: "leading" | "trailing") => { settle(sd === "leading" ? lw : -tw); requestAnimationFrame(() => root.current?.querySelector<HTMLElement>(`.fx-sa__acts--${sd === "leading" ? "l" : "t"} button`)?.focus()); };
    if (e.key === "ArrowLeft") { e.preventDefault(); if (x > 0) close(); else if (trailing.length) open("trailing"); }
    else if (e.key === "ArrowRight") { e.preventDefault(); if (x < 0) close(); else if (leading.length) open("leading"); }
    else if (e.key === "Escape" && x !== 0) { e.stopPropagation(); close(); root.current?.focus(); }
  };
  const layer = (acts: SwipeAction[], k: "l" | "t") => acts.length > 0 && (
    <div className={`fx-sa__acts fx-sa__acts--${k}`} style={{ ["--w" as string]: `${ACT_W}px` }}>
      {acts.map((a) => <button key={a.id} type="button" className="fx-sa__btn" data-tone={a.tone ?? "neutral"} tabIndex={side === (k === "l" ? "leading" : "trailing") ? 0 : -1} onClick={() => run(a)}>{a.icon && <span aria-hidden="true">{a.icon}</span>}<span>{a.label}</span></button>)}
    </div>
  );
  return (
    <div ref={root} className={cx("fx-sa", className)} role="group" aria-label={label} tabIndex={0} onKeyDown={key} onPointerDown={down} onPointerMove={moveP} onPointerUp={up} onPointerCancel={up}
      onClickCapture={(e) => { if (s.current.swallow) { e.stopPropagation(); e.preventDefault(); } else if (s.current.x !== 0 && !(e.target as HTMLElement).closest(".fx-sa__acts")) { e.stopPropagation(); e.preventDefault(); close(); } }}>
      {layer(leading, "l")}{layer(trailing, "t")}
      <div className="fx-sa__row">{children}</div>
    </div>
  );
}

/* ───────────── PullToRefresh ───────────── */

/** Tirar hacia abajo desde el tope del scroll (solo táctil). `onRefresh` devuelve una promesa; el spinner se mantiene hasta que termina. */
export function PullToRefresh({ onRefresh, threshold = 64, children, className, style }: { onRefresh: () => Promise<unknown> | void; threshold?: number; children: ReactNode; className?: string; style?: CSSProperties }) {
  const root = useRef<HTMLDivElement>(null), sc = useRef<HTMLDivElement>(null), [busy, setBusy] = useState(false), cb = useRef(onRefresh); cb.current = onRefresh;
  const busyRef = useRef(false);
  useEffect(() => {
    const el = sc.current, r = root.current; if (!el || !r) return;
    let y0 = 0, armed = false, pulling = false, p = 0, crossed = false;
    const show = (v: number, drag: boolean) => { p = v; r.style.setProperty("--ptr", `${v}px`); r.style.setProperty("--ptr-p", String(clamp(v / threshold, 0, 1))); r.toggleAttribute("data-drag", drag); };
    const ts = (e: TouchEvent) => { armed = !busyRef.current && el.scrollTop <= 0; pulling = false; crossed = false; y0 = e.touches[0]!.clientY; };
    const tm = (e: TouchEvent) => {
      if (!armed) return; const dy = e.touches[0]!.clientY - y0;
      if (!pulling) { if (dy < -2 || el.scrollTop > 0) { armed = false; return; } if (dy < 6) return; pulling = true; y0 += 6; return; }
      if (e.cancelable) e.preventDefault();
      const cap = threshold * 2, v = cap * (1 - Math.exp(-(dy - 6) * 0.7 / cap));
      show(v, true); if (!crossed && v >= threshold) { crossed = true; Haptics.tap(); } else if (crossed && v < threshold) crossed = false;
    };
    const te = async () => {
      if (!pulling) return; pulling = false; armed = false;
      if (p < threshold) return show(0, false);
      busyRef.current = true; setBusy(true); show(threshold * 0.85, false);
      try { await cb.current(); } catch { /* el llamador gestiona su error */ }
      busyRef.current = false; setBusy(false); show(0, false);
    };
    el.addEventListener("touchstart", ts, { passive: true }); el.addEventListener("touchmove", tm, { passive: false }); el.addEventListener("touchend", te); el.addEventListener("touchcancel", te);
    return () => { el.removeEventListener("touchstart", ts); el.removeEventListener("touchmove", tm); el.removeEventListener("touchend", te); el.removeEventListener("touchcancel", te); };
  }, [threshold]);
  return (
    <div ref={root} className={cx("fx-ptr", className)} style={style} data-busy={busy || undefined}>
      <div className="fx-ptr__ind" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" pathLength="100" /></svg></div>
      <span className="fx-sr" role="status">{busy ? "Actualizando…" : ""}</span>
      <div ref={sc} className="fx-ptr__scroll" aria-busy={busy}>{children}</div>
    </div>
  );
}

/* ───────────── Fab / SpeedDial ───────────── */

type FabBase = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> & { icon: ReactNode; label?: string };
export type FabProps = FabBase & {
  /** Muestra la etiqueta junto al icono. Sin valor se pliega solo al bajar por el scroll de `scrollRef` (o la ventana). */
  extended?: boolean; scrollRef?: RefObject<HTMLElement | null>; contained?: boolean; position?: "end" | "start" | "center"; inline?: boolean;
};

/** Botón de acción flotante. `inline` lo deja en el flujo (sin posicionarlo). */
export function Fab({ icon, label, extended, scrollRef, contained, position = "end", inline, className, ...rest }: FabProps) {
  const collapsed = useScrollCollapse(scrollRef), ext = !!label && (extended ?? !collapsed);
  return (
    <button type="button" {...rest} aria-label={rest["aria-label"] ?? (label ? undefined : "Acción")} className={cx("fx-fab", !inline && "fx-fab--pos", contained && "fx-sheet--in", className)} data-pos={position} data-extended={ext || undefined}>
      <span className="fx-fab__i" aria-hidden="true">{icon}</span>
      {label && <span className="fx-fab__l"><span>{label}</span></span>}
    </button>
  );
}

const PLUS = <svg viewBox="0 0 24 24" className="fx-fab__plus" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg>;

export type SpeedDialAction = { id: string; label: string; icon: ReactNode; onSelect: () => void };

/** FAB que abre un abanico de acciones hacia arriba. Esc cierra, flechas arriba y abajo recorren las acciones. */
export function SpeedDial({ actions, icon = PLUS, label = "Acciones", open, defaultOpen = false, onOpenChange, contained, position = "end", className }: {
  actions: SpeedDialAction[]; icon?: ReactNode; label?: string; open?: boolean; defaultOpen?: boolean; onOpenChange?: (o: boolean) => void; contained?: boolean; position?: "end" | "start" | "center"; className?: string;
}) {
  const [o, setO] = useControlled(open, defaultOpen, onOpenChange), box = useRef<HTMLDivElement>(null), main = useRef<HTMLButtonElement>(null), id = useId();
  useEffect(() => { if (o) requestAnimationFrame(() => box.current?.querySelector<HTMLElement>(".fx-dial__act")?.focus()); }, [o]);
  const key = (e: RKeyboardEvent) => {
    if (e.key === "Escape" && o) { e.stopPropagation(); setO(false); main.current?.focus(); return; }
    if (!o || (e.key !== "ArrowUp" && e.key !== "ArrowDown")) return;
    const f = [...box.current!.querySelectorAll<HTMLElement>(".fx-dial__act")], i = f.indexOf(document.activeElement as HTMLElement); e.preventDefault();
    f[(i + (e.key === "ArrowUp" ? 1 : -1) + f.length) % f.length]?.focus();
  };
  return (
    <>
      <div className={cx("fx-dial__scrim", contained && "fx-sheet--in")} data-open={o || undefined} onClick={() => setO(false)} aria-hidden="true" />
      <div ref={box} className={cx("fx-dial", contained && "fx-sheet--in", className)} data-pos={position} data-open={o || undefined} onKeyDown={key}>
        <ul id={id} className="fx-dial__list" role="menu" aria-label={label}>
          {actions.map((a, i) => (
            <li key={a.id} role="none" style={{ ["--i" as string]: i }}>
              <button type="button" role="menuitem" className="fx-dial__act" tabIndex={o ? 0 : -1} onClick={() => { a.onSelect(); setO(false); main.current?.focus(); }}><span className="fx-dial__lbl">{a.label}</span><span className="fx-dial__ico" aria-hidden="true">{a.icon}</span></button>
            </li>
          ))}
        </ul>
        <button ref={main} type="button" className="fx-fab fx-dial__main" aria-label={label} aria-haspopup="menu" aria-expanded={o} aria-controls={id} onClick={() => setO(!o)}><span className="fx-fab__i" aria-hidden="true">{icon}</span></button>
      </div>
    </>
  );
}

/* ───────────── MobileTopBar ───────────── */

function scrollParent(el: HTMLElement | null): HTMLElement | Window {
  for (let p = el?.parentElement; p; p = p.parentElement) { const o = getComputedStyle(p).overflowY; if ((o === "auto" || o === "scroll") && p.scrollHeight > p.clientHeight + 1) return p; }
  return window;
}

/**
 * Barra superior estilo iOS: título grande que, al hacer scroll, se pliega al título centrado de la barra (que gana fondo y línea).
 * Colócala como primer hijo del contenedor que hace scroll; lo detecta sola o recibe `scrollRef`.
 */
export function MobileTopBar({ title, leading, trailing, large = true, scrollRef, className }: { title: ReactNode; leading?: ReactNode; trailing?: ReactNode; large?: boolean; scrollRef?: RefObject<HTMLElement | null>; className?: string }) {
  const root = useRef<HTMLDivElement>(null), lg = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const r = root.current; if (!r) return;
    const t = scrollRef?.current ?? scrollParent(r), top = () => (t instanceof Window ? t.scrollY : t.scrollTop); let raf = 0;
    const upd = () => { raf = 0; const h = lg.current?.offsetHeight ?? 0, y = top(), p = large ? clamp(y / Math.max(1, h * 0.75), 0, 1) : 1; r.style.setProperty("--p", String(p)); r.toggleAttribute("data-stuck", y > 1); };
    const on = () => { if (!raf) raf = requestAnimationFrame(upd); };
    upd(); t.addEventListener("scroll", on, { passive: true });
    return () => { t.removeEventListener("scroll", on); cancelAnimationFrame(raf); };
  }, [scrollRef, large]);
  return (
    <div ref={root} className={cx("fx-mtb", className)}>
      <header className="fx-mtb__bar"><div className="fx-mtb__side">{leading}</div><div className="fx-mtb__t">{title}</div><div className="fx-mtb__side fx-mtb__side--end">{trailing}</div></header>
      {large && <div ref={lg} className="fx-mtb__large"><h1>{title}</h1></div>}
    </div>
  );
}

/* ───────────── PickerWheel ───────────── */

export type WheelItem<T> = { value: T; label: ReactNode };

/** Rueda de selección tipo iOS: scroll con snap, flechas/Inicio/Fin, vibración sutil por fila. Varias ruedas juntas forman un selector (hora, fecha…). */
export function PickerWheel<T extends string | number>({ items, value, defaultValue, onChange, label, rows = 5, haptics = true, className }: {
  items: WheelItem<T>[]; value?: T; defaultValue?: T; onChange?: (v: T) => void; label: string; rows?: number; haptics?: boolean; className?: string;
}) {
  const [v, setV] = useControlled<T>(value, defaultValue ?? items[0]!.value, onChange), sc = useRef<HTMLDivElement>(null), uid = useId();
  const idx = Math.max(0, items.findIndex((x) => x.value === v)), [near, setNear] = useState(idx), live = useRef(idx), timer = useRef(0), first = useRef(true), goal = useRef<number | null>(null);
  const h = () => sc.current?.querySelector<HTMLElement>(".fx-wheel__it")?.offsetHeight || 40;
  useLayoutEffect(() => {
    const el = sc.current!, y = idx * h();
    if (Math.abs(el.scrollTop - y) > 1) el.scrollTo({ top: y, behavior: first.current || reduced() ? "auto" : "smooth" });
    first.current = false; live.current = idx; setNear(idx);
  }, [idx, items.length]); // eslint-disable-line react-hooks/exhaustive-deps
  const onScroll = () => {
    const el = sc.current!, i = clamp(Math.round(el.scrollTop / h()), 0, items.length - 1);
    if (i !== live.current) { live.current = i; setNear(i); if (haptics) Haptics.select(); }
    clearTimeout(timer.current); timer.current = window.setTimeout(() => { goal.current = null; const it = items[live.current]; if (it && it.value !== v) setV(it.value); }, 110);
  };
  useEffect(() => () => clearTimeout(timer.current), []);
  const go = (i: number) => { goal.current = clamp(i, 0, items.length - 1); sc.current?.scrollTo({ top: goal.current * h(), behavior: reduced() ? "auto" : "smooth" }); };
  const key = (e: RKeyboardEvent) => {
    const c = goal.current ?? live.current, m: Record<string, number> = { ArrowDown: c + 1, ArrowUp: c - 1, PageDown: c + rows - 1, PageUp: c - rows + 1, Home: 0, End: items.length - 1 };
    if (e.key in m) { e.preventDefault(); go(m[e.key]!); }
  };
  return (
    <div className={cx("fx-wheel", className)} style={{ ["--rows" as string]: rows }}>
      <div ref={sc} className="fx-wheel__sc" role="listbox" tabIndex={0} aria-label={label} aria-activedescendant={`${uid}-${idx}`} onScroll={onScroll} onKeyDown={key}>
        {items.map((it, i) => (
          <div key={String(it.value)} id={`${uid}-${i}`} role="option" aria-selected={i === idx} className="fx-wheel__it" data-d={Math.min(Math.abs(i - near), 3)} onClick={() => go(i)}>{it.label}</div>
        ))}
      </div>
    </div>
  );
}
