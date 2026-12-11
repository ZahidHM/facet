import { forwardRef, useEffect, useId, useImperativeHandle, useLayoutEffect, useRef, useState, type ButtonHTMLAttributes, type CSSProperties, type HTMLAttributes, type KeyboardEvent as RKey, type PointerEvent as RPtr, type ReactNode } from "react";
import { cx } from "../lib/cx";

/* Interacciones firma: un gesto físico con función real. Pointer Events (ratón, táctil y lápiz), sin dependencias.
   Todas respetan prefers-reduced-motion (patrón del repo: el atributo data-fx-motion en <html> lo fuerza) y tienen alternativa de teclado. */

const css = (o: Record<string, string | number>) => o as CSSProperties;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const buzz = (p: number | number[]) => { try { navigator.vibrate?.(p); } catch { /* sin háptica */ } };
const reduced = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches && !document.documentElement.hasAttribute("data-fx-motion");
const decimals = (n: number) => (String(n).split(".")[1] ?? "").length;
function useControlled<T>(value: T | undefined, def: T, onChange?: (v: T) => void) {
  const [inner, setInner] = useState(def), v = value ?? inner;
  return [v, (n: T) => { if (value === undefined) setInner(n); onChange?.(n); }] as const;
}

/* ───────────── HoldToConfirm ───────────── */
export interface HoldToConfirmProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onClick" | "children"> {
  onConfirm: () => void; /** ms que hay que mantener (por defecto 1000) */ duration?: number;
  children?: ReactNode; doneLabel?: ReactNode; /** descripción para lectores de pantalla */ hint?: string; tone?: "danger" | "accent";
}
/** Botón de acción destructiva: se confirma manteniendo pulsado (ratón, dedo o Espacio/Intro). Soltar antes cancela. */
export function HoldToConfirm({ onConfirm, duration = 1000, children = "Mantén para confirmar", doneLabel = "Hecho", hint = "Mantén pulsado el botón, o mantén Espacio o Intro, hasta que el anillo se llene.", tone = "danger", className, disabled, ...p }: HoldToConfirmProps) {
  const [st, setSt] = useState<"idle" | "holding" | "done">("idle"), s = useRef(st), t = useRef(0), id = useId();
  const put = (v: typeof st) => { s.current = v; setSt(v); };
  const stop = () => { if (s.current === "holding") { clearTimeout(t.current); put("idle"); } };
  const start = () => {
    if (disabled || s.current !== "idle") return;
    put("holding");
    t.current = window.setTimeout(() => { put("done"); buzz([18, 50, 18]); onConfirm(); t.current = window.setTimeout(() => put("idle"), 1800); }, duration);
  };
  useEffect(() => () => clearTimeout(t.current), []);
  return (
    <>
      <button type="button" {...p} disabled={disabled} aria-describedby={id} data-st={st} data-tone={tone} className={cx("fx-hold", className)} style={css({ "--fx-hold-ms": `${duration}ms` })}
        onPointerDown={(e) => { if (e.button !== 0) return; e.currentTarget.setPointerCapture(e.pointerId); start(); }}
        onPointerUp={stop} onPointerCancel={stop} onLostPointerCapture={stop} onContextMenu={(e) => e.preventDefault()} onBlur={stop}
        onKeyDown={(e) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); if (!e.repeat) start(); } }}
        onKeyUp={(e) => { if (e.key === " " || e.key === "Enter") stop(); }} onClick={(e) => e.preventDefault()}>
        <span className="fx-hold__fill" aria-hidden />
        <svg className="fx-hold__ring" viewBox="0 0 24 24" aria-hidden>
          <circle className="fx-hold__track" cx="12" cy="12" r="9.5" />
          <circle className="fx-hold__arc" cx="12" cy="12" r="9.5" pathLength="1" />
          <path className="fx-hold__ok" d="M7.5 12.5l3 3 6-6.5" />
        </svg>
        <span className="fx-hold__txt">{st === "done" ? doneLabel : children}</span>
      </button>
      <span id={id} className="fx-sr">{hint}</span>
      <span role="status" className="fx-sr">{st === "done" ? "Confirmado" : ""}</span>
    </>
  );
}

/* ───────────── Knob ───────────── */
export interface KnobProps {
  value?: number; defaultValue?: number; onChange?: (v: number) => void; min?: number; max?: number; step?: number;
  /** el valor salta de paso en paso al arrastrar, con tic háptico */ snap?: boolean; /** marcas del dial (por defecto: una por paso si son ≤ 41) */ ticks?: number;
  size?: number; label?: string; format?: (v: number) => string; disabled?: boolean; className?: string; "aria-label"?: string;
}
const pt = (a: number, r: number) => { const t = (a * Math.PI) / 180; return [50 + r * Math.sin(t), 50 - r * Math.cos(t)] as const; };
const arc = (a0: number, a1: number, r: number) => { const [x0, y0] = pt(a0, r), [x1, y1] = pt(a1, r); return `M${x0} ${y0}A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1} ${y1}`; };
/** Dial rotatorio: arrastre circular, rueda (con foco), teclado. role=slider. */
export function Knob({ value, defaultValue, onChange, min = 0, max = 100, step = 1, snap, ticks, size = 128, label, format, disabled, className, ...a }: KnobProps) {
  const [v, set] = useControlled(value, defaultValue ?? min, onChange), vr = useRef(v), el = useRef<HTMLDivElement>(null);
  vr.current = v;
  const dec = decimals(step), t = clamp((v - min) / (max - min), 0, 1), ang = -135 + 270 * t;
  const N = ticks ?? ((max - min) / step <= 40 ? Math.round((max - min) / step) + 1 : 11);
  const put = (n: number, tick?: boolean) => { n = clamp(Number(n.toFixed(dec + 3)), min, max); if (n !== vr.current) { if (tick) buzz(4); set(n); } };
  const quant = (n: number) => clamp(Number((Math.round((n - min) / step) * step + min).toFixed(dec)), min, max);
  const drag = useRef<{ raw: number; last: number } | null>(null);
  const angleOf = (e: RPtr) => { const r = el.current!.getBoundingClientRect(); return (Math.atan2(e.clientX - (r.left + r.width / 2), -(e.clientY - (r.top + r.height / 2))) * 180) / Math.PI; };
  useEffect(() => {
    const n = el.current; if (!n) return;
    const w = (e: WheelEvent) => { if (disabled || document.activeElement !== n) return; e.preventDefault(); put(quant(vr.current + (e.deltaY < 0 ? 1 : -1) * step * (e.shiftKey ? 10 : 1)), true); };
    n.addEventListener("wheel", w, { passive: false }); return () => n.removeEventListener("wheel", w);
  }); // eslint-disable-line react-hooks/exhaustive-deps
  const key = (e: RKey) => {
    const big = Math.max(step, (max - min) / 10); const m: Record<string, number> = { ArrowUp: step, ArrowRight: step, ArrowDown: -step, ArrowLeft: -step, PageUp: big, PageDown: -big };
    if (e.key in m) { e.preventDefault(); put(quant(v + m[e.key]), true); } else if (e.key === "Home") { e.preventDefault(); put(min, true); } else if (e.key === "End") { e.preventDefault(); put(max, true); }
  };
  const shown = format ? format(v) : v.toFixed(dec);
  return (
    <div className={cx("fx-knob", className)} style={css({ "--fx-knob": `${size}px` })} data-disabled={disabled || undefined}>
      <div ref={el} className="fx-knob__dial" role="slider" tabIndex={disabled ? -1 : 0} aria-valuemin={min} aria-valuemax={max} aria-valuenow={v} aria-valuetext={shown} aria-label={a["aria-label"] ?? label} aria-disabled={disabled || undefined}
        onKeyDown={key}
        onPointerDown={(e) => { if (disabled || e.button !== 0) return; e.currentTarget.setPointerCapture(e.pointerId); el.current!.focus(); drag.current = { raw: t, last: angleOf(e) }; e.currentTarget.dataset.drag = ""; }}
        onPointerMove={(e) => {
          const d = drag.current; if (!d) return;
          const cur = angleOf(e); let dl = cur - d.last; if (dl > 180) dl -= 360; if (dl < -180) dl += 360; d.last = cur;
          d.raw = clamp(d.raw + dl / 270, 0, 1); const n = min + d.raw * (max - min);
          put(snap ? quant(n) : n, snap);
        }}
        onPointerUp={(e) => { drag.current = null; delete e.currentTarget.dataset.drag; }} onPointerCancel={(e) => { drag.current = null; delete e.currentTarget.dataset.drag; }}>
        <svg viewBox="0 0 100 100" aria-hidden>
          <path className="fx-knob__trk" d={arc(-135, 135, 45)} />
          {t > 0 && <path className="fx-knob__val" d={arc(-135, ang, 45)} />}
          {Array.from({ length: N }, (_, i) => { const f = N > 1 ? i / (N - 1) : 0, [x0, y0] = pt(-135 + 270 * f, 36), [x1, y1] = pt(-135 + 270 * f, 40.5); return <line key={i} className="fx-knob__tick" data-on={f <= t + 1e-6 || undefined} x1={x0} y1={y0} x2={x1} y2={y1} />; })}
        </svg>
        <div className="fx-knob__face" style={{ transform: `rotate(${ang}deg)` }}><i /></div>
      </div>
      <output className="fx-knob__out">{shown}</output>
      {label && <span className="fx-knob__lbl">{label}</span>}
    </div>
  );
}

/* ───────────── RulerPicker ───────────── */
export interface RulerPickerProps {
  value?: number; defaultValue?: number; onChange?: (v: number) => void; min?: number; max?: number; step?: number;
  /** pasos entre marcas mayores con número (por defecto 10) */ major?: number; /** px entre marcas */ gap?: number;
  unit?: string; format?: (v: number) => string; label?: string; disabled?: boolean; className?: string;
}
/** Cinta métrica horizontal: arrastra con inercia, toca para ir a una marca, flechas/Re Pág, háptica por marca. role=slider. */
export function RulerPicker({ value, defaultValue, onChange, min = 0, max = 100, step = 1, major = 10, gap = 10, unit, format, label, disabled, className }: RulerPickerProps) {
  const [v, set] = useControlled(value, defaultValue ?? min, onChange), dec = decimals(step), total = Math.round((max - min) / step);
  const root = useRef<HTMLDivElement>(null), track = useRef<HTMLDivElement>(null);
  const E = useRef({ pos: clamp(Math.round((v - min) / step), 0, total), vel: 0, raf: 0, idx: -1, drag: null as null | { x0: number; x: number; t: number; moved: number } });
  const L = useRef({ set, v }); L.current = { set, v };
  const paint = (emit = true) => {
    const e = E.current; track.current!.style.transform = `translate3d(${-e.pos * gap}px,0,0)`;
    const i = Math.round(e.pos); if (i !== e.idx) { e.idx = i; if (emit) { buzz(3); const n = Number((min + i * step).toFixed(dec)); if (n !== L.current.v) L.current.set(n); } }
  };
  const stopAnim = () => { cancelAnimationFrame(E.current.raf); E.current.vel = 0; };
  const glide = (target: number) => {
    stopAnim(); target = clamp(Math.round(target), 0, total); const e = E.current;
    if (reduced()) { e.pos = target; paint(); return; }
    const tick = () => { e.pos += (target - e.pos) * 0.22; if (Math.abs(target - e.pos) < 0.004) { e.pos = target; paint(); return; } paint(); e.raf = requestAnimationFrame(tick); };
    e.raf = requestAnimationFrame(tick);
  };
  const coast = () => {
    const e = E.current; let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(48, now - last); last = now; e.pos += e.vel * dt; e.vel *= Math.exp(-dt * 0.0042);
      if (e.pos < 0 || e.pos > total) { e.pos = clamp(e.pos, 0, total); e.vel = 0; }
      paint(); if (Math.abs(e.vel) < 0.0025) { glide(e.pos); return; } e.raf = requestAnimationFrame(tick);
    };
    e.raf = requestAnimationFrame(tick);
  };
  useLayoutEffect(() => { // valor externo → posición, salvo si vino de aquí mismo
    const e = E.current, i = clamp(Math.round((v - min) / step), 0, total);
    if (!e.drag && i !== e.idx) { e.pos = i; e.idx = i; track.current!.style.transform = `translate3d(${-i * gap}px,0,0)`; }
  }, [v, min, step, gap, total]);
  useEffect(() => { track.current!.style.transform = `translate3d(${-E.current.pos * gap}px,0,0)`; E.current.idx = Math.round(E.current.pos); return () => cancelAnimationFrame(E.current.raf); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const n = root.current; if (!n) return;
    const w = (e: WheelEvent) => { if (disabled || document.activeElement !== n) return; e.preventDefault(); glide(Math.round(E.current.pos) + ((e.deltaX || e.deltaY) > 0 ? 1 : -1)); };
    n.addEventListener("wheel", w, { passive: false }); return () => n.removeEventListener("wheel", w);
  }); // eslint-disable-line react-hooks/exhaustive-deps
  const down = (e: RPtr) => {
    if (disabled || e.button !== 0) return; stopAnim(); root.current!.focus({ preventScroll: true }); e.currentTarget.setPointerCapture(e.pointerId);
    E.current.drag = { x0: e.clientX, x: e.clientX, t: performance.now(), moved: 0 }; root.current!.dataset.drag = "";
  };
  const move = (e: RPtr) => {
    const d = E.current.drag; if (!d) return; const e0 = E.current, now = performance.now(), dx = e.clientX - d.x, dt = Math.max(1, now - d.t);
    d.moved += Math.abs(dx); d.x = e.clientX; d.t = now;
    let p = e0.pos - dx / gap; if (p < 0 || p > total) p = clamp(p, 0, total);
    e0.vel = 0.75 * e0.vel + 0.25 * (-dx / gap / dt); e0.pos = p; paint();
  };
  const up = (e: RPtr) => {
    const d = E.current.drag; if (!d) return; E.current.drag = null; delete root.current!.dataset.drag;
    if (d.moved < 4) { const r = root.current!.getBoundingClientRect(); glide(E.current.pos + (e.clientX - (r.left + r.width / 2)) / gap); return; }
    if (reduced() || Math.abs(E.current.vel) < 0.004 || performance.now() - d.t > 90) glide(E.current.pos); else coast();
  };
  const key = (e: RKey) => {
    const cur = Math.round(E.current.pos), m: Record<string, number> = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: major, PageDown: -major };
    if (e.key in m) { e.preventDefault(); glide(cur + m[e.key]); } else if (e.key === "Home") { e.preventDefault(); glide(0); } else if (e.key === "End") { e.preventDefault(); glide(total); }
  };
  const fmt = (n: number) => (format ? format(n) : n.toLocaleString("es-ES", { minimumFractionDigits: dec, maximumFractionDigits: dec }));
  const labels = Array.from({ length: Math.floor(total / major) + 1 }, (_, j) => j);
  return (
    <div className={cx("fx-ruler", className)} data-disabled={disabled || undefined}>
      <div className="fx-ruler__out" aria-hidden><b>{fmt(v)}</b>{unit && <small>{unit}</small>}</div>
      <div ref={root} className="fx-ruler__tape" role="slider" tabIndex={disabled ? -1 : 0} aria-label={label} aria-valuemin={min} aria-valuemax={max} aria-valuenow={v} aria-valuetext={`${fmt(v)}${unit ? " " + unit : ""}`} aria-disabled={disabled || undefined}
        style={css({ "--fx-gap": `${gap}px`, "--fx-major": major })} onKeyDown={key} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
        <div ref={track} className="fx-ruler__track" style={{ width: total * gap + 1 }}>
          {labels.map((j) => <span key={j} className="fx-ruler__n" style={{ left: j * major * gap }}>{fmt(Number((min + j * major * step).toFixed(dec)))}</span>)}
        </div>
        <i className="fx-ruler__needle" aria-hidden />
      </div>
    </div>
  );
}

/* ───────────── ScratchCard ───────────── */
export interface ScratchCardProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /** lo que hay debajo de la capa */ children: ReactNode; cover?: ReactNode; /** fracción rascada (0–1) a partir de la cual se revela todo */ threshold?: number; brush?: number;
  revealLabel?: string; onReveal?: () => void;
}
/** Rasca para revelar sobre canvas. Alternativa accesible: botón «Revelar sin rascar». El contenido se oculta a lectores hasta revelarse. */
export function ScratchCard({ children, cover = "Rasca aquí", threshold = 0.5, brush = 26, revealLabel = "Revelar sin rascar", onReveal, className, ...p }: ScratchCardProps) {
  const wrap = useRef<HTMLDivElement>(null), cv = useRef<HTMLCanvasElement>(null), [done, setDone] = useState(false), S = useRef({ touched: false, last: null as null | [number, number], t: 0, done: false });
  const coverText = typeof cover === "string" ? cover : "Rasca aquí";
  const paint = () => {
    const c = cv.current!, w = wrap.current!, r = w.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
    c.width = Math.round(r.width * d); c.height = Math.round(r.height * d);
    const x = c.getContext("2d")!, base = getComputedStyle(c).color; x.scale(d, d); x.globalCompositeOperation = "source-over";
    x.fillStyle = base; x.fillRect(0, 0, r.width, r.height);
    const g = x.createLinearGradient(0, 0, r.width, r.height); g.addColorStop(0, "rgba(255,255,255,.34)"); g.addColorStop(.45, "rgba(255,255,255,0)"); g.addColorStop(.7, "rgba(0,0,0,.14)"); g.addColorStop(1, "rgba(255,255,255,.22)");
    x.fillStyle = g; x.fillRect(0, 0, r.width, r.height);
    x.strokeStyle = "rgba(0,0,0,.09)"; x.lineWidth = 1; x.beginPath(); for (let i = -r.height; i < r.width; i += 5) { x.moveTo(i, r.height); x.lineTo(i + r.height, 0); } x.stroke();
    let s = 7; for (let i = 0; i < r.width * r.height / 90; i++) { s = (s * 16807) % 2147483647; const a = (s % 1000) / 1000; x.fillStyle = a > .5 ? "rgba(255,255,255,.16)" : "rgba(0,0,0,.12)"; x.fillRect((s % 997) / 997 * r.width, ((s >> 3) % 991) / 991 * r.height, 1.4, 1.4); }
    x.fillStyle = "rgba(0,0,0,.42)"; x.textAlign = "center"; x.textBaseline = "middle"; x.font = `700 ${Math.min(26, r.width / 9)}px ${getComputedStyle(c).fontFamily}`; x.fillText(coverText, r.width / 2, r.height / 2);
  };
  useLayoutEffect(() => { paint(); const ro = new ResizeObserver(() => { if (!S.current.touched && !S.current.done) paint(); }); ro.observe(wrap.current!); return () => ro.disconnect(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const reveal = () => { if (S.current.done) return; S.current.done = true; setDone(true); buzz([12, 40, 24]); onReveal?.(); };
  const measure = () => {
    const c = cv.current!, x = c.getContext("2d")!, im = x.getImageData(0, 0, c.width, c.height).data; let hit = 0, all = 0;
    for (let i = 3; i < im.length; i += 4 * 9) { all++; if (im[i] < 100) hit++; }
    if (hit / all >= threshold) reveal();
  };
  const pos = (e: RPtr): [number, number] => { const r = cv.current!.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const dab = (e: RPtr) => {
    const x = cv.current!.getContext("2d")!, d = Math.min(2, devicePixelRatio || 1), s = S.current, [px, py] = pos(e);
    x.setTransform(d, 0, 0, d, 0, 0); x.globalCompositeOperation = "destination-out"; x.strokeStyle = "#000"; x.lineCap = x.lineJoin = "round"; x.lineWidth = brush; x.beginPath(); x.moveTo(...(s.last ?? [px, py])); x.lineTo(px + .01, py); x.stroke(); s.last = [px, py];
    if (performance.now() - s.t > 140) { s.t = performance.now(); measure(); }
  };
  return (
    <div className={cx("fx-scratch", className)} {...p}>
      <div ref={wrap} className="fx-scratch__box" data-done={done || undefined}>
        <div className="fx-scratch__under" aria-hidden={!done} aria-live="polite">{children}</div>
        <canvas ref={cv} className="fx-scratch__cv" aria-hidden
          onPointerDown={(e) => { if (e.button !== 0) return; e.currentTarget.setPointerCapture(e.pointerId); S.current.touched = true; S.current.last = null; dab(e); }}
          onPointerMove={(e) => { if (e.buttons || (e.pointerType === "touch")) { if (e.currentTarget.hasPointerCapture(e.pointerId)) dab(e); } }}
          onPointerUp={(e) => { S.current.last = null; if (!S.current.done) measure(); e.currentTarget.releasePointerCapture?.(e.pointerId); }} onPointerCancel={() => { S.current.last = null; }} />
      </div>
      <button type="button" className="fx-btn fx-btn--ghost fx-btn--sm" disabled={done} onClick={reveal}>{done ? "Revelado" : revealLabel}</button>
    </div>
  );
}

/* ───────────── SwipeDeck ───────────── */
export interface SwipeDeckProps<T> {
  items: T[]; renderCard: (item: T, index: number) => ReactNode; onSwipe?: (item: T, dir: "left" | "right", index: number) => void;
  labels?: { left: string; right: string }; /** nombre del elemento para los avisos a lectores */ labelOf?: (item: T) => string;
  /** px de arrastre a partir de los cuales se decide (por defecto 110) */ threshold?: number; empty?: ReactNode; className?: string;
}
/** Mazo de tarjetas: arrastra con rotación, umbral/velocidad, botones y flechas ← →, Retroceso para deshacer. */
export function SwipeDeck<T>({ items, renderCard, onSwipe, labels = { left: "No", right: "Sí" }, labelOf, threshold = 110, empty, className }: SwipeDeckProps<T>) {
  const [i, setI] = useState(0), [hist, setHist] = useState<("left" | "right")[]>([]), [exits, setExits] = useState<{ i: number; dir: "left" | "right" }[]>([]), [back, setBack] = useState<{ i: number; dir: "left" | "right" } | null>(null), [say, setSay] = useState("");
  const drag = useRef<{ x0: number; y0: number; dx: number; dy: number; t: number; vx: number; el: HTMLElement } | null>(null), stage = useRef<HTMLDivElement>(null);
  const swipe = (dir: "left" | "right") => {
    if (i >= items.length) return; const it = items[i]; setExits((x) => [...x.filter((q) => q.i !== i), { i, dir }]); setHist((h) => [...h, dir]); setBack(null); setI(i + 1);
    setSay(`${labels[dir]}: ${labelOf?.(it) ?? `tarjeta ${i + 1}`}`); onSwipe?.(it, dir, i); buzz(8);
    const k = i; setTimeout(() => setExits((x) => x.filter((q) => q.i !== k)), 520);
  };
  const undo = () => { if (!i) return; const old = stage.current?.querySelector<HTMLElement>(`[data-k="${i - 1}"]`); if (old) { old.style.transform = ""; old.style.removeProperty("--p"); } const dir = hist[hist.length - 1]; setExits((x) => x.filter((q) => q.i !== i - 1)); setBack({ i: i - 1, dir }); setHist((h) => h.slice(0, -1)); setI(i - 1); setSay(`Deshecho: ${labelOf?.(items[i - 1]) ?? `tarjeta ${i}`}`); };
  const set = (el: HTMLElement, dx: number, dy: number) => { el.style.transform = `translate3d(${dx}px,${dy}px,0) rotate(${dx / 16}deg)`; el.style.setProperty("--p", String(clamp(dx / threshold, -1, 1))); };
  const down = (e: RPtr<HTMLDivElement>) => { if (e.button !== 0) return; e.currentTarget.setPointerCapture(e.pointerId); e.currentTarget.dataset.drag = ""; drag.current = { x0: e.clientX, y0: e.clientY, dx: 0, dy: 0, t: performance.now(), vx: 0, el: e.currentTarget }; };
  const move = (e: RPtr) => { const d = drag.current; if (!d) return; const n = performance.now(), dx = e.clientX - d.x0; d.vx = 0.6 * d.vx + 0.4 * ((dx - d.dx) / Math.max(1, n - d.t)); d.dx = dx; d.dy = (e.clientY - d.y0) * 0.5; d.t = n; set(d.el, d.dx, d.dy); };
  const up = () => {
    const d = drag.current; if (!d) return; drag.current = null; delete d.el.dataset.drag;
    const go = Math.abs(d.dx) > threshold || (Math.abs(d.vx) > 0.55 && Math.abs(d.dx) > 36);
    if (go) swipe(d.dx > 0 ? "right" : "left"); // el transform inline se queda: la salida (!important en CSS) parte de donde la soltaste
    else { d.el.style.transform = ""; d.el.style.removeProperty("--p"); }
  };
  const key = (e: RKey) => { if (e.key === "ArrowRight") { e.preventDefault(); swipe("right"); } else if (e.key === "ArrowLeft") { e.preventDefault(); swipe("left"); } else if (e.key === "Backspace" || ((e.ctrlKey || e.metaKey) && e.key === "z")) { e.preventDefault(); undo(); } };
  const shown = [...exits.map((q) => q.i), ...[0, 1, 2].map((d) => i + d)].filter((k, x, a) => k < items.length && a.indexOf(k) === x).sort((a, b) => b - a);
  const empty_ = i >= items.length;
  return (
    <div className={cx("fx-deck", className)}>
      <div ref={stage} className="fx-deck__stage" tabIndex={0} role="group" aria-roledescription="mazo de tarjetas" aria-label={`Tarjeta ${Math.min(i + 1, items.length)} de ${items.length}. Flecha derecha: ${labels.right}. Flecha izquierda: ${labels.left}. Retroceso: deshacer.`} onKeyDown={key}>
        {shown.map((k) => {
          const ex = exits.find((q) => q.i === k), d = k - i, top = d === 0 && !ex;
          return (
            <div key={k} data-k={k} className="fx-deck__c" data-top={top || undefined} data-exit={ex?.dir} data-back={back?.i === k ? back.dir : undefined} style={css({ "--d": Math.max(0, d) })} aria-hidden={!top || undefined}
              onPointerDown={top ? down : undefined} onPointerMove={top ? move : undefined} onPointerUp={top ? up : undefined} onPointerCancel={top ? up : undefined}>
              {renderCard(items[k], k)}
              {top && <><span className="fx-deck__stamp" data-side="left" aria-hidden>{labels.left}</span><span className="fx-deck__stamp" data-side="right" aria-hidden>{labels.right}</span></>}
            </div>
          );
        })}
        {empty_ && <div className="fx-deck__empty">{empty ?? <><b>No quedan más tarjetas</b><span>Has revisado las {items.length}.</span></>}<button type="button" className="fx-btn fx-btn--outline fx-btn--sm" onClick={() => { setI(0); setHist([]); setBack(null); }}>Empezar de nuevo</button></div>}
      </div>
      <div className="fx-deck__bar">
        <button type="button" className="fx-deck__btn" data-tone="left" aria-label={labels.left} disabled={empty_} onClick={() => swipe("left")}><svg viewBox="0 0 24 24" aria-hidden><path d="M6 6l12 12M18 6L6 18" /></svg></button>
        <button type="button" className="fx-deck__btn fx-deck__btn--sm" aria-label="Deshacer" disabled={!i} onClick={undo}><svg viewBox="0 0 24 24" aria-hidden><path d="M9 7L4 12l5 5M4 12h10a6 6 0 010 12" transform="translate(0 -3)" /></svg></button>
        <button type="button" className="fx-deck__btn" data-tone="right" aria-label={labels.right} disabled={empty_} onClick={() => swipe("right")}><svg viewBox="0 0 24 24" aria-hidden><path d="M4.5 12.5l5 5 10-11" /></svg></button>
      </div>
      <span className="fx-deck__count">{Math.min(i + 1, items.length)} de {items.length}</span>
      <span role="status" className="fx-sr">{say}</span>
    </div>
  );
}

/* ───────────── PageFlip ───────────── */
export interface PageFlipProps { pages: ReactNode[]; defaultPage?: number; onPageChange?: (page: number) => void; ruled?: boolean; label?: string; className?: string }
/** Cuaderno que pasa hoja en 3D: arrastra desde el borde exterior de la página, flechas o botones. En ancho < 520px muestra una sola página. */
export function PageFlip({ pages, defaultPage = 0, onPageChange, ruled = true, label = "Cuaderno", className }: PageFlipProps) {
  const box = useRef<HTMLDivElement>(null), leaves = useRef<(HTMLDivElement | null)[]>([]), [single, setSingle] = useState(false), [p, setP] = useState(defaultPage), [turn, setTurn] = useState(-1), tt = useRef(0);
  useLayoutEffect(() => { const el = box.current!, f = () => setSingle(el.clientWidth < 520); f(); const ro = new ResizeObserver(f); ro.observe(el); return () => ro.disconnect(); }, []);
  const n = pages.length, per = single ? 1 : 2, L = Math.ceil(n / per), maxAt = single ? L - 1 : L, at = clamp(Math.floor(p / per), 0, maxAt);
  const go = (to: number, k: number) => { to = clamp(to, 0, maxAt); if (to === at) return; setTurn(k); clearTimeout(tt.current); tt.current = window.setTimeout(() => setTurn(-1), 800); setP(to * per); onPageChange?.(to * per); };
  const next = () => go(at + 1, at), prev = () => go(at - 1, at - 1);
  const D = useRef<{ dir: 1 | -1; k: number; x0: number; vx: number; lx: number; t: number; th: number } | null>(null);
  const zone = (e: RPtr) => { const r = box.current!.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, edge = single ? 0.25 : 0.15; return x > 1 - edge && at < maxAt ? 1 : x < edge && at > 0 ? -1 : 0; };
  const [hot, setHot] = useState<"" | "next" | "prev">("");
  const down = (e: RPtr) => {
    if (e.button !== 0) return; const dir = zone(e); if (!dir) return; e.currentTarget.setPointerCapture(e.pointerId);
    const k = dir === 1 ? at : at - 1; D.current = { dir, k, x0: e.clientX, vx: 0, lx: e.clientX, t: performance.now(), th: dir === 1 ? 0 : 180 }; leaves.current[k]?.setAttribute("data-drag", ""); setTurn(k); setHot("");
  };
  const move = (e: RPtr) => {
    const d = D.current;
    if (!d) { setHot(e.pointerType === "mouse" ? (zone(e) === 1 ? "next" : zone(e) === -1 ? "prev" : "") : ""); return; }
    const r = box.current!.getBoundingClientRect(), now = performance.now(); d.vx = (e.clientX - d.lx) / Math.max(1, now - d.t); d.lx = e.clientX; d.t = now;
    let th: number;
    if (!single) { const pw = r.width / 2, eff = e.clientX - (d.x0 - (d.dir === 1 ? r.right : r.left)); th = (Math.acos(clamp((eff - (r.left + pw)) / pw, -1, 1)) * 180) / Math.PI; }
    else th = d.dir === 1 ? 180 * clamp((d.x0 - e.clientX) / (r.width * 0.8), 0, 1) : 180 - 180 * clamp((e.clientX - d.x0) / (r.width * 0.8), 0, 1);
    d.th = th; const el = leaves.current[d.k]; el?.style.setProperty("--a", `${-th}deg`); el?.style.setProperty("--s", String(Math.sin((th * Math.PI) / 180)));
  };
  const up = () => {
    const d = D.current; if (!d) return; D.current = null; const el = leaves.current[d.k];
    const done = d.dir === 1 ? d.th > 55 || d.vx < -0.4 : d.th < 125 || d.vx > 0.4;
    el?.removeAttribute("data-drag"); el?.style.setProperty("--s", "0");
    const target = d.dir === 1 ? (done ? -180 : 0) : done ? 0 : -180; el?.style.setProperty("--a", `${target}deg`);
    if (done) { const to = at + d.dir; clearTimeout(tt.current); tt.current = window.setTimeout(() => setTurn(-1), 800); setP(clamp(to, 0, maxAt) * per); onPageChange?.(clamp(to, 0, maxAt) * per); } else { clearTimeout(tt.current); tt.current = window.setTimeout(() => setTurn(-1), 800); }
  };
  const key = (e: RKey) => { if (e.key === "ArrowRight") { e.preventDefault(); next(); } else if (e.key === "ArrowLeft") { e.preventDefault(); prev(); } else if (e.key === "Home") { e.preventDefault(); go(0, at - 1); } else if (e.key === "End") { e.preventDefault(); go(maxAt, at); } };
  const face = (i: number) => (i < n ? <div className="fx-book__pg">{pages[i]}<span className="fx-book__no">{i + 1}</span></div> : <div className="fx-book__pg fx-book__pg--end" />);
  const lo = single ? at + 1 : at * 2, info = single ? `Página ${at + 1} de ${n}` : at === 0 ? `Página 1 de ${n}` : lo >= n ? `Página ${n} de ${n}` : `Páginas ${lo} y ${lo + 1} de ${n}`;
  return (
    <div className={cx("fx-book", className)} data-single={single || undefined} data-ruled={ruled || undefined}>
      <div ref={box} className="fx-book__stage" tabIndex={0} role="group" aria-roledescription="cuaderno" aria-label={`${label}. ${info}. Flechas izquierda y derecha para pasar hoja.`} data-hot={hot || undefined} style={{ aspectRatio: single ? "3 / 4" : "3 / 2" }}
        onKeyDown={key} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onPointerLeave={() => setHot("")}>
        {Array.from({ length: L }, (_, k) => {
          const flipped = k < at;
          return (
            <div key={k} ref={(el) => { leaves.current[k] = el; }} className="fx-book__leaf" data-edge={k === at ? "next" : k === at - 1 ? "prev" : undefined}
              style={css({ "--a": flipped ? "-180deg" : "0deg", "--s": 0, zIndex: turn === k ? 100 : flipped ? k + 1 : L - k })}>
              <div className="fx-book__face fx-book__front">{single ? face(k) : face(2 * k)}<i className="fx-book__shade" /></div>
              <div className="fx-book__face fx-book__back">{single ? <div className="fx-book__pg fx-book__pg--end" /> : face(2 * k + 1)}<i className="fx-book__shade" /></div>
            </div>
          );
        })}
      </div>
      <div className="fx-book__bar">
        <button type="button" className="fx-btn fx-btn--ghost fx-btn--sm" disabled={at === 0} onClick={prev}>Anterior</button>
        <span aria-live="polite">{info}</span>
        <button type="button" className="fx-btn fx-btn--ghost fx-btn--sm" disabled={at >= maxAt} onClick={next}>Siguiente</button>
      </div>
    </div>
  );
}

/* ───────────── RadialMenu ───────────── */
export interface RadialItem { id: string; label: string; icon?: ReactNode; onSelect?: () => void; disabled?: boolean; danger?: boolean }
export interface RadialMenuProps extends Omit<HTMLAttributes<HTMLDivElement>, "onSelect"> { items: RadialItem[]; label?: string; radius?: number; holdMs?: number }
/** Menú radial: se abre al mantener pulsado (ratón o dedo, suelta sobre una opción), con clic derecho, o con Intro / Menú contextual / Mayús+F10. Flechas, Intro y Esc dentro. */
export function RadialMenu({ items, label = "Menú radial", radius = 86, holdMs = 380, className, children, ...p }: RadialMenuProps) {
  const area = useRef<HTMLDivElement>(null), pop = useRef<HTMLDivElement>(null), [at, setAt] = useState<null | { x: number; y: number; kb: boolean }>(null), [act, setAct] = useState(-1), id = useId();
  const H = useRef<{ timer: number; x: number; y: number; held: boolean; pid: number }>({ timer: 0, x: 0, y: 0, held: false, pid: -1 }), actR = useRef(-1); actR.current = act;
  const n = items.length, open = !!at;
  const place = (x: number, y: number) => { const m = radius + 44; return { x: clamp(x, m, innerWidth - m), y: clamp(y, m, innerHeight - m) }; };
  const show = (x: number, y: number, kb = false) => { setAt({ ...place(x, y), kb }); setAct(kb ? items.findIndex((i) => !i.disabled) : -1); buzz(10); };
  const close = (refocus = false) => { setAt(null); setAct(-1); if (refocus) area.current?.focus(); };
  const choose = (k: number) => { const it = items[k]; if (!it || it.disabled) return; close(true); it.onSelect?.(); buzz(6); };
  useLayoutEffect(() => { const e = pop.current; if (!e) return; if (open && !e.matches(":popover-open")) e.showPopover(); else if (!open && e.matches(":popover-open")) e.hidePopover(); }, [open]);
  useEffect(() => { if (open && at?.kb) pop.current?.focus(); }, [open, at]);
  useEffect(() => {
    if (!open) return;
    const kd = (e: KeyboardEvent) => {
      const step = (d: number) => { let k = actR.current; for (let j = 0; j < n; j++) { k = (k + d + n) % n; if (!items[k].disabled) break; } setAct(k); buzz(2); };
      if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); close(true); }
      else if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); step(1); } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); step(-1); }
      else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); if (actR.current >= 0) choose(actR.current); } else if (e.key === "Tab") close();
    };
    const pd = (e: PointerEvent) => { if (!pop.current?.contains(e.target as Node) && !H.current.held) close(); };
    addEventListener("keydown", kd, true); addEventListener("pointerdown", pd, true); return () => { removeEventListener("keydown", kd, true); removeEventListener("pointerdown", pd, true); };
  }, [open, items]); // eslint-disable-line react-hooks/exhaustive-deps
  const pick = (e: RPtr) => {
    if (!at) return; const dx = e.clientX - at.x, dy = e.clientY - at.y, dist = Math.hypot(dx, dy);
    if (dist < 26) { if (actR.current !== -1) setAct(-1); return; }
    const a = (Math.atan2(dy, dx) * 180) / Math.PI + 90, k = Math.round((((a % 360) + 360) % 360) / (360 / n)) % n;
    if (k !== actR.current && !items[k].disabled) { setAct(k); buzz(3); } else if (items[k].disabled && actR.current !== -1) setAct(-1);
  };
  const stopHold = () => { clearTimeout(H.current.timer); };
  return (
    <div ref={area} className={cx("fx-rad", className)} tabIndex={0} aria-haspopup="menu" aria-expanded={open} aria-label={label} {...p}
      onPointerDown={(e) => {
        p.onPointerDown?.(e); if (e.button !== 0) return; const h = H.current; h.x = e.clientX; h.y = e.clientY; h.pid = e.pointerId; stopHold();
        h.timer = window.setTimeout(() => { h.held = true; area.current?.setPointerCapture(h.pid); show(h.x, h.y); }, holdMs);
      }}
      onPointerMove={(e) => { const h = H.current; if (!h.held && h.timer && Math.hypot(e.clientX - h.x, e.clientY - h.y) > 10) stopHold(); if (h.held) pick(e); }}
      onPointerUp={() => { const h = H.current; stopHold(); if (h.held) { h.held = false; if (actR.current >= 0) choose(actR.current); } }}
      onPointerCancel={() => { stopHold(); H.current.held = false; }}
      onContextMenu={(e) => { e.preventDefault(); if (!open && !H.current.held) show(e.clientX, e.clientY); }}
      onKeyDown={(e) => {
        p.onKeyDown?.(e); if (e.target !== e.currentTarget) return;
        if (e.key === "ContextMenu" || (e.shiftKey && e.key === "F10") || e.key === "Enter" || e.key === " ") { e.preventDefault(); const r = e.currentTarget.getBoundingClientRect(); show(r.left + r.width / 2, r.top + r.height / 2, true); }
      }}>
      {children}
      <div ref={pop} popover="manual" className="fx-rad__pop" role="menu" aria-label={label} tabIndex={-1} aria-activedescendant={act >= 0 ? `${id}${act}` : undefined} style={at ? { left: at.x, top: at.y } : undefined}>
        {at && <>
          <div className="fx-rad__disc" style={{ width: (radius + 40) * 2, height: (radius + 40) * 2 }} aria-hidden />
          <div className="fx-rad__hub" aria-hidden>{act >= 0 ? items[act].label : "Suelta sobre una opción"}</div>
          {items.map((it, k) => {
            const a = ((-90 + (360 / n) * k) * Math.PI) / 180;
            return (
              <button key={it.id} id={`${id}${k}`} type="button" role="menuitem" tabIndex={-1} className="fx-rad__it" data-active={act === k || undefined} data-danger={it.danger || undefined} aria-disabled={it.disabled || undefined}
                style={css({ "--x": `${Math.cos(a) * radius}px`, "--y": `${Math.sin(a) * radius}px`, "--i": k })} onPointerEnter={() => !H.current.held && !it.disabled && setAct(k)} onClick={() => choose(k)}>
                <span aria-hidden>{it.icon}</span><span className="fx-rad__lbl">{it.label}</span>
              </button>
            );
          })}
        </>}
      </div>
    </div>
  );
}

/* ───────────── SignaturePad ───────────── */
type Pt = { x: number; y: number; w: number };
export interface SignatureValue { empty: boolean; png: string | null; svg: string | null; name: string }
export interface SignaturePadHandle { clear: () => void; undo: () => void; toPNG: () => string | null; toSVG: () => string | null; isEmpty: () => boolean }
export interface SignaturePadProps { onChange?: (v: SignatureValue) => void; height?: number; label?: string; nameLabel?: string; showName?: boolean; toolbar?: boolean; disabled?: boolean; className?: string }
const mid = (a: Pt, b: Pt) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
/** trazo suavizado (curvas por puntos medios) con grosor según la velocidad: lista de segmentos [x0,y0,cx,cy,x1,y1,w] */
function segsOf(s: Pt[]) {
  const o: number[][] = []; if (s.length === 1) return [[s[0].x, s[0].y, s[0].x, s[0].y, s[0].x + .01, s[0].y, s[0].w * 1.4]];
  const m0 = mid(s[0], s[1]); o.push([s[0].x, s[0].y, s[0].x, s[0].y, m0.x, m0.y, s[0].w]);
  for (let j = 1; j < s.length - 1; j++) { const a = mid(s[j - 1], s[j]), b = mid(s[j], s[j + 1]); o.push([a.x, a.y, s[j].x, s[j].y, b.x, b.y, s[j].w]); }
  const l = s[s.length - 1], a = mid(s[s.length - 2], l); if (s.length > 2) o.push([a.x, a.y, l.x, l.y, l.x, l.y, l.w]); return o;
}
const paintSeg = (x: CanvasRenderingContext2D, g: number[]) => { x.beginPath(); x.moveTo(g[0], g[1]); x.quadraticCurveTo(g[2], g[3], g[4], g[5]); x.lineWidth = g[6]; x.stroke(); };
/** Firma sobre canvas: trazo suavizado, deshacer, limpiar, PNG/SVG, campo de nombre como alternativa accesible. */
export const SignaturePad = forwardRef<SignaturePadHandle, SignaturePadProps>(function SignaturePad({ onChange, height = 190, label = "Firma", nameLabel = "Nombre completo", showName = true, toolbar = true, disabled, className }, ref) {
  const cv = useRef<HTMLCanvasElement>(null), strokes = useRef<Pt[][]>([]), cur = useRef<{ pts: Pt[]; t: number } | null>(null), size = useRef({ w: 0 }), [n, setN] = useState(0), [name, setName] = useState(""), id = useId();
  const ink = () => getComputedStyle(cv.current!).color;
  const redraw = () => {
    const c = cv.current!, x = c.getContext("2d")!, d = Math.min(2, devicePixelRatio || 1); x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, c.width, c.height);
    x.strokeStyle = ink(); x.lineCap = x.lineJoin = "round"; for (const s of strokes.current) for (const g of segsOf(s)) paintSeg(x, g);
  };
  const svg = () => {
    if (!strokes.current.length) return null; const w = size.current.w;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${height}" width="${w}" height="${height}" fill="none" stroke="#1a1a1a" stroke-linecap="round">${strokes.current.map((s) => segsOf(s).map((g) => `<path d="M${g[0].toFixed(1)} ${g[1].toFixed(1)}Q${g[2].toFixed(1)} ${g[3].toFixed(1)} ${g[4].toFixed(1)} ${g[5].toFixed(1)}" stroke-width="${g[6].toFixed(2)}"/>`).join("")).join("")}</svg>`;
  };
  const png = () => {
    if (!strokes.current.length) return null; const c = cv.current!, o = document.createElement("canvas"), x = o.getContext("2d")!; o.width = c.width; o.height = c.height;
    const d = c.width / size.current.w; x.scale(d, d); x.strokeStyle = "#1a1a1a"; x.lineCap = x.lineJoin = "round"; for (const s of strokes.current) for (const g of segsOf(s)) paintSeg(x, g); return o.toDataURL("image/png");
  };
  const emit = (nm = name) => { setN(strokes.current.length); onChange?.({ empty: !strokes.current.length, png: png(), svg: svg(), name: nm }); };
  const api = { clear: () => { strokes.current = []; redraw(); emit(); }, undo: () => { strokes.current.pop(); redraw(); emit(); }, toPNG: png, toSVG: svg, isEmpty: () => !strokes.current.length };
  useImperativeHandle(ref, () => api); // eslint-disable-line react-hooks/exhaustive-deps
  useLayoutEffect(() => {
    const c = cv.current!, fit = () => {
      const r = c.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1), ow = size.current.w;
      if (ow && Math.abs(ow - r.width) > 0.5) for (const s of strokes.current) for (const q of s) q.x *= r.width / ow;
      size.current.w = r.width; c.width = Math.round(r.width * d); c.height = Math.round(height * d); redraw();
    };
    fit(); const ro = new ResizeObserver(fit); ro.observe(c); return () => ro.disconnect();
  }, [height]); // eslint-disable-line react-hooks/exhaustive-deps
  const add = (e: RPtr) => {
    const k = cur.current; if (!k) return; const r = cv.current!.getBoundingClientRect(), x = cv.current!.getContext("2d")!, now = performance.now();
    const evs = (e.nativeEvent.getCoalescedEvents?.() ?? []).length ? e.nativeEvent.getCoalescedEvents() : [e.nativeEvent];
    for (const ev of evs) {
      const px = ev.clientX - r.left, py = ev.clientY - r.top, last = k.pts[k.pts.length - 1]; const dist = Math.hypot(px - last.x, py - last.y); if (dist < 1.2) continue;
      const v = dist / Math.max(1, now - k.t), target = ev.pointerType === "pen" && ev.pressure > 0 ? 1 + ev.pressure * 3 : clamp(3.4 - v * 1.5, 1.2, 3.4);
      k.pts.push({ x: px, y: py, w: last.w * 0.72 + target * 0.28 }); k.t = now;
      if (k.pts.length > 2) { x.strokeStyle = ink(); x.lineCap = "round"; const g = segsOf(k.pts.slice(-3)); paintSeg(x, g[1] ?? g[0]); }
    }
  };
  return (
    <div className={cx("fx-sig", className)} data-disabled={disabled || undefined} onKeyDown={(e) => { if ((e.ctrlKey || e.metaKey) && e.key === "z") { e.preventDefault(); api.undo(); } }}>
      <div className="fx-sig__sheet" style={{ height }} data-empty={!n || undefined}>
        <canvas ref={cv} className="fx-sig__cv" role="img" aria-label={`${label}: ${n ? `${n} trazos` : "vacía"}. Si no puedes dibujar, escribe tu nombre en el campo de debajo.`}
          onPointerDown={(e) => {
            if (disabled || e.button !== 0) return; e.currentTarget.setPointerCapture(e.pointerId); const r = e.currentTarget.getBoundingClientRect(), w = e.pointerType === "pen" && e.pressure ? 1 + e.pressure * 3 : 2.6;
            cur.current = { pts: [{ x: e.clientX - r.left, y: e.clientY - r.top, w }], t: performance.now() }; strokes.current.push(cur.current.pts);
            const x = e.currentTarget.getContext("2d")!; x.fillStyle = ink(); x.beginPath(); x.arc(cur.current.pts[0].x, cur.current.pts[0].y, w * 0.7, 0, 7); x.fill();
          }}
          onPointerMove={add} onPointerUp={() => { if (cur.current) { if (cur.current.pts.length > 1) redraw(); cur.current = null; emit(); } }} onPointerCancel={() => { cur.current = null; redraw(); emit(); }} />
        <span className="fx-sig__ph" aria-hidden>{label}</span>
      </div>
      {toolbar && (
        <div className="fx-sig__bar">
          <button type="button" className="fx-btn fx-btn--ghost fx-btn--sm" disabled={!n} onClick={api.undo}>Deshacer</button>
          <button type="button" className="fx-btn fx-btn--ghost fx-btn--sm" disabled={!n} onClick={api.clear}>Limpiar</button>
          <span className="fx-sig__sp" />
          {(["png", "svg"] as const).map((k) => <button key={k} type="button" className="fx-btn fx-btn--outline fx-btn--sm" disabled={!n} onClick={() => {
            const data = k === "png" ? png() : svg(); if (!data) return; const a = document.createElement("a"); a.download = `firma.${k}`; a.href = k === "png" ? data : URL.createObjectURL(new Blob([data], { type: "image/svg+xml" })); a.click();
          }}>{k.toUpperCase()}</button>)}
        </div>
      )}
      {showName && <label className="fx-sig__name" htmlFor={id}><span>{nameLabel}</span><input id={id} className="fx-input" autoComplete="name" value={name} disabled={disabled} onChange={(e) => { setName(e.target.value); emit(e.target.value); }} /></label>}
    </div>
  );
});

/* ───────────── Odometer ───────────── */
export interface OdometerProps { value: number; locale?: string; currency?: string; decimals?: number; format?: Intl.NumberFormatOptions; /** arranca desde cero al montar (por defecto sí) */ animateOnMount?: boolean; className?: string }
/** Cifra de cuentakilómetros: un rodillo por dígito, formato Intl (moneda con `currency`). Respeta reduced-motion. */
export function Odometer({ value, locale = "es-ES", currency, decimals, format, animateOnMount = true, className }: OdometerProps) {
  const [ready, setReady] = useState(!animateOnMount);
  useEffect(() => { if (!ready) { const r = requestAnimationFrame(() => requestAnimationFrame(() => setReady(true))); return () => cancelAnimationFrame(r); } }, [ready]);
  const o: Intl.NumberFormatOptions = currency ? { style: "currency", currency, ...(decimals !== undefined && { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) } : { minimumFractionDigits: decimals ?? 0, maximumFractionDigits: decimals ?? 0 };
  const s = new Intl.NumberFormat(locale, { ...o, ...format }).format(value), cs = [...s];
  return (
    <span className={cx("fx-odo", className)} role="img" aria-label={s}>
      {cs.map((ch, i) => {
        const from = cs.length - i;
        return /\d/.test(ch)
          ? <span key={from} className="fx-odo__d" aria-hidden><span className="fx-odo__r" style={css({ "--n": ready ? +ch : 0, "--i": from })}>{Array.from({ length: 10 }, (_, d) => <i key={d}>{d}</i>)}</span></span>
          : <span key={from} className="fx-odo__s" aria-hidden>{ch === " " ? " " : ch}</span>;
      })}
    </span>
  );
}

/* ───────────── Magnifier ───────────── */
export interface MagnifierProps { src: string; alt: string; zoom?: number; lens?: number; aspect?: string; className?: string }
/** Lupa circular sobre una imagen: sigue ratón o dedo (en táctil se eleva sobre el dedo); teclado: flechas mueven, + y − cambian el zoom, Esc la oculta. */
export function Magnifier({ src, alt, zoom = 2.6, lens = 160, aspect = "4 / 3", className }: MagnifierProps) {
  const box = useRef<HTMLDivElement>(null), len = useRef<HTMLDivElement>(null), img = useRef<HTMLImageElement>(null), M = useRef({ x: 0, y: 0, z: zoom, touch: false });
  const upd = () => {
    const b = box.current!.getBoundingClientRect(), m = M.current; img.current!.style.width = `${b.width * m.z}px`; img.current!.style.height = `${b.height * m.z}px`;
    const lift = m.touch ? lens * 0.75 : 0; len.current!.style.transform = `translate3d(${m.x - lens / 2}px,${m.y - lens / 2 - lift}px,0)`; img.current!.style.transform = `translate3d(${lens / 2 - m.x * m.z}px,${lens / 2 - m.y * m.z}px,0)`;
  };
  const at = (e: { clientX: number; clientY: number }) => { const b = box.current!.getBoundingClientRect(); M.current.x = clamp(e.clientX - b.left, 0, b.width); M.current.y = clamp(e.clientY - b.top, 0, b.height); upd(); };
  const on = (v: boolean) => { if (v) box.current!.setAttribute("data-on", ""); else box.current!.removeAttribute("data-on"); };
  return (
    <div ref={box} className={cx("fx-lens", className)} style={{ aspectRatio: aspect, "--fx-lens": `${lens}px` } as CSSProperties} tabIndex={0} role="img" aria-label={`${alt}. Lupa: pasa el puntero, o usa las flechas; más y menos cambian el zoom.`}
      onPointerDown={(e) => { M.current.touch = e.pointerType !== "mouse"; at(e); on(true); if (M.current.touch) e.currentTarget.setPointerCapture(e.pointerId); }}
      onPointerMove={(e) => { if (e.pointerType === "mouse" || e.buttons) { M.current.touch = e.pointerType !== "mouse"; at(e); on(true); } }}
      onPointerEnter={(e) => { if (e.pointerType === "mouse") { M.current.touch = false; at(e); on(true); } }}
      onPointerLeave={(e) => { if (e.pointerType === "mouse") on(false); }} onPointerUp={(e) => { if (e.pointerType !== "mouse") on(false); }} onPointerCancel={() => on(false)}
      onFocus={() => { if (!box.current!.hasAttribute("data-on")) { const b = box.current!.getBoundingClientRect(); M.current.x = b.width / 2; M.current.y = b.height / 2; M.current.touch = false; upd(); on(true); } }} onBlur={() => on(false)}
      onKeyDown={(e) => {
        const b = box.current!.getBoundingClientRect(), m = M.current, st = e.shiftKey ? 60 : 20; let used = true;
        if (e.key === "ArrowRight") m.x = Math.min(b.width, m.x + st); else if (e.key === "ArrowLeft") m.x = Math.max(0, m.x - st); else if (e.key === "ArrowDown") m.y = Math.min(b.height, m.y + st); else if (e.key === "ArrowUp") m.y = Math.max(0, m.y - st);
        else if (e.key === "+" || e.key === "=") m.z = Math.min(6, m.z + 0.4); else if (e.key === "-") m.z = Math.max(1.4, m.z - 0.4); else if (e.key === "Escape") on(false); else used = false;
        if (used) { e.preventDefault(); if (e.key !== "Escape") { on(true); upd(); } }
      }}>
      <img src={src} alt="" draggable={false} className="fx-lens__img" />
      <div ref={len} className="fx-lens__glass" aria-hidden><img ref={img} src={src} alt="" draggable={false} /></div>
    </div>
  );
}

/* ───────────── ConfettiBurst ───────────── */
export interface ConfettiHandle { fire: (origin?: { x: number; y: number }) => void }
export interface ConfettiBurstProps { children: ReactNode; count?: number; /** apertura del cono en grados (por defecto 110) */ spread?: number; power?: number; colors?: string[]; /** "click": dispara al hacer clic sobre el contenido */ on?: "click"; className?: string }
const TOKENS = ["--fx-accent", "--fx-ok", "--fx-warn", "--fx-bad"];
/** Ráfaga de confeti en canvas propio sobre toda la ventana, lanzada desde el contenido. Apagada con reduced-motion. */
export const ConfettiBurst = forwardRef<ConfettiHandle, ConfettiBurstProps>(function ConfettiBurst({ children, count = 70, spread = 110, power = 1, colors, on, className }, ref) {
  const el = useRef<HTMLSpanElement>(null), sys = useRef<{ c: HTMLCanvasElement | null; ps: { x: number; y: number; vx: number; vy: number; w: number; h: number; r: number; vr: number; ph: number; col: string; round: boolean; life: number }[]; raf: number }>({ c: null, ps: [], raf: 0 });
  const palette = () => colors ?? TOKENS.map((t) => { const e = el.current!, old = e.style.color; e.style.color = `var(${t})`; const c = getComputedStyle(e).color; e.style.color = old; return c; });
  const stop = () => { const s = sys.current; cancelAnimationFrame(s.raf); s.c?.remove(); s.c = null; s.ps = []; };
  const fire = (origin?: { x: number; y: number }) => {
    if (reduced() || !el.current) return; const b = el.current.getBoundingClientRect(), o = origin ?? { x: b.left + b.width / 2, y: b.top + b.height / 2 }, s = sys.current, pal = palette();
    if (!s.c) { const c = document.createElement("canvas"), d = Math.min(2, devicePixelRatio || 1); c.width = innerWidth * d; c.height = innerHeight * d; c.setAttribute("aria-hidden", "true"); Object.assign(c.style, { position: "fixed", inset: "0", width: "100vw", height: "100vh", pointerEvents: "none", zIndex: "2147483647" }); c.getContext("2d")!.scale(d, d); document.body.appendChild(c); s.c = c; }
    for (let i = 0; i < count; i++) {
      const a = (-90 + (Math.random() - 0.5) * spread) * Math.PI / 180, v = (7 + Math.random() * 10) * power, big = Math.random();
      s.ps.push({ x: o.x, y: o.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, w: 5 + big * 6, h: 3 + big * 4, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4, ph: Math.random() * 6, col: pal[i % pal.length], round: Math.random() < 0.22, life: 0 });
    }
    if (!s.raf) { let last = performance.now();
      const tick = (now: number) => {
        const k = Math.min(3, (now - last) / 16.67); last = now; const x = s.c!.getContext("2d")!; x.clearRect(0, 0, innerWidth, innerHeight);
        s.ps = s.ps.filter((q) => { q.life += k; q.vy += 0.36 * k; q.vx *= 0.985 ** k; q.vy *= 0.985 ** k; q.x += q.vx * k; q.y += q.vy * k; q.r += q.vr * k; q.ph += 0.18 * k; return q.life < 150 && q.y < innerHeight + 20; });
        for (const q of s.ps) { x.save(); x.globalAlpha = clamp((150 - q.life) / 40, 0, 1); x.translate(q.x, q.y); x.rotate(q.r); x.scale(1, Math.cos(q.ph)); x.fillStyle = q.col; if (q.round) { x.beginPath(); x.arc(0, 0, q.h / 1.5, 0, 7); x.fill(); } else x.fillRect(-q.w / 2, -q.h / 2, q.w, q.h); x.restore(); }
        if (s.ps.length) s.raf = requestAnimationFrame(tick); else { s.raf = 0; stop(); }
      }; s.raf = requestAnimationFrame(tick); }
  };
  useImperativeHandle(ref, () => ({ fire }));
  useEffect(() => stop, []);
  return <span ref={el} className={cx("fx-confetti", className)} onClick={on === "click" ? (e) => fire(e.detail ? { x: e.clientX, y: e.clientY } : undefined) : undefined}>{children}</span>;
});

/* ───────────── StickerPeel ───────────── */
export interface StickerPeelProps { /** la pegatina (cubre el contenido) */ sticker: ReactNode; /** lo que hay debajo */ children: ReactNode; peeled?: boolean; defaultPeeled?: boolean; onPeel?: (peeled: boolean) => void; peelLabel?: string; stickLabel?: string; className?: string }
/** Pegatina con una esquina que se despega al pasar el puntero; arrástrala o pulsa para quitarla y revelar el contenido. Botón para volver a pegarla. */
export function StickerPeel({ sticker, children, peeled, defaultPeeled, onPeel, peelLabel = "Despegar", stickLabel = "Volver a pegar", className }: StickerPeelProps) {
  const [open, set] = useControlled(peeled, !!defaultPeeled, onPeel), box = useRef<HTMLDivElement>(null), D = useRef<{ x0: number; y0: number; s: number } | null>(null);
  const size = (e: { clientX: number; clientY: number }) => { const b = box.current!.getBoundingClientRect(); return clamp(((b.right - e.clientX) + (b.bottom - e.clientY)) / 2, 22, Math.min(b.width, b.height) * 0.9); };
  const setS = (s: number | null) => { if (s === null) box.current!.style.removeProperty("--fx-peel"); else box.current!.style.setProperty("--fx-peel", `${s}px`); };
  return (
    <div ref={box} className={cx("fx-peel", className)} data-open={open || undefined}>
      <div className="fx-peel__under" aria-hidden={!open}>{children}</div>
      <div className="fx-peel__top" inert={open || undefined}>
        <div className="fx-peel__art">{sticker}</div>
        <span className="fx-peel__flap" aria-hidden />
        <button type="button" className="fx-peel__grab" aria-label={peelLabel} aria-expanded={open} onClick={() => { if (!D.current?.s || D.current.s < 6) { setS(null); set(true); } }}
          onPointerDown={(e) => { if (e.button !== 0) return; e.currentTarget.setPointerCapture(e.pointerId); D.current = { x0: e.clientX, y0: e.clientY, s: 0 }; box.current!.dataset.drag = ""; }}
          onPointerMove={(e) => { const d = D.current; if (!d) return; d.s = Math.hypot(e.clientX - d.x0, e.clientY - d.y0); setS(size(e)); }}
          onPointerUp={(e) => { const d = D.current; if (!d) return; delete box.current!.dataset.drag; const big = d.s > 6 && size(e) > Math.min(box.current!.clientWidth, box.current!.clientHeight) * 0.42; setS(null); if (big) { buzz(10); set(true); } setTimeout(() => { D.current = null; }, 0); }}
          onPointerCancel={() => { delete box.current!.dataset.drag; setS(null); D.current = null; }} />
      </div>
      {open && <button type="button" className="fx-btn fx-btn--ghost fx-btn--sm fx-peel__back" onClick={() => set(false)}>{stickLabel}</button>}
    </div>
  );
}
