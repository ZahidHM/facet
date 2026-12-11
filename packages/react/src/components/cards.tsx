import { Children, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { cx } from "../lib/cx";

const pick = (children: ReactNode) => Children.toArray(children);
const calm = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Pila de tarjetas: arrastra o toca la de arriba para mandarla al fondo. Teclado: Intro/Espacio sobre la pila. */
export function Stack({ children, width = 280, height = 180, rotate = 5, className }: { children: ReactNode; width?: number; height?: number; rotate?: number; className?: string }) {
  const kids = pick(children), [order, setOrder] = useState(() => kids.map((_, i) => i)), [dx, setDx] = useState(0), drag = useRef<number | null>(null);
  const next = () => { setDx(0); setOrder((o) => [...o.slice(1), o[0]]); };
  const up = () => { if (drag.current === null) return; const d = dx; drag.current = null; Math.abs(d) > 70 || Math.abs(d) < 4 ? next() : setDx(0); };
  return (
    <div className={cx("fx-stack", className)} style={{ width, height, "--rot": `${rotate}deg` } as CSSProperties} role="group" tabIndex={0} aria-label="Pila de tarjetas, pulsa Intro para pasar la de arriba"
      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); next(); } }}>
      {order.map((k, pos) => {
        const top = pos === 0, p = Math.min(pos, 4);
        return (
          <div key={k} className="fx-stack__c" style={{ zIndex: kids.length - pos, transform: top ? `translateX(${dx}px) rotate(${dx / 12}deg)` : `translateY(${p * 11}px) scale(${1 - p * 0.05}) rotate(${(k % 2 ? 1 : -1) * Math.min(p, 3) * (rotate / 3)}deg)`, transition: drag.current !== null && top ? "none" : undefined, cursor: top ? "grab" : undefined }}
            onPointerDown={top ? (e) => { drag.current = e.clientX - dx; (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); } : undefined}
            onPointerMove={top ? (e) => { if (drag.current !== null) setDx(e.clientX - drag.current); } : undefined}
            onPointerUp={top ? up : undefined} onPointerCancel={top ? () => { drag.current = null; setDx(0); } : undefined}>
            {kids[k]}
          </div>
        );
      })}
    </div>
  );
}

/** Tarjetas en abanico que rebotan y se separan al pasar el puntero. */
export function BounceCards({ children, width = 520, height = 260, className }: { children: ReactNode; width?: number; height?: number; className?: string }) {
  const kids = pick(children), n = kids.length, [hov, setHov] = useState(-1), box = useRef<HTMLDivElement>(null), [bw, setBw] = useState(width);
  useEffect(() => { const el = box.current; if (!el) return; const ro = new ResizeObserver(() => setBw(el.clientWidth)); ro.observe(el); return () => ro.disconnect(); }, []);
  const sp = Math.max(18, Math.min(70, (bw - 150) / Math.max(1, n - 1))), k = Math.min(1, bw / 330);
  return (
    <div ref={box} className={cx("fx-bounce", className)} style={{ width, height, maxWidth: "100%" }} onPointerLeave={() => setHov(-1)}>
      {kids.map((c, i) => {
        const m = i - (n - 1) / 2; let x = m * sp, r = m * 5, y = Math.abs(m) * 6;
        if (hov >= 0) { const d = i - hov; if (d === 0) { r = 0; y = -18; } else x += Math.sign(d) * 56 / Math.sqrt(Math.abs(d)) * k; }
        return <div key={i} className="fx-bounce__c" style={{ transform: `translate(${x}px, ${y}px) rotate(${r}deg) scale(${Math.max(0.7, k)})`, zIndex: hov === i ? n + 1 : i, transitionDelay: `${calm() ? 0 : i * 35}ms` }} onPointerEnter={() => setHov(i)}>{c}</div>;
      })}
    </div>
  );
}

/** Tarjetas en perspectiva 3D que se intercambian solas: la de delante cae y pasa al fondo. */
export function CardSwap({ children, width = 320, height = 200, interval = 3500, className }: { children: ReactNode; width?: number; height?: number; interval?: number; className?: string }) {
  const kids = pick(children), [order, setOrder] = useState(() => kids.map((_, i) => i)), [drop, setDrop] = useState(false), hold = useRef(false), box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (calm() || kids.length < 2) return;
    let seen = true; const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; }); box.current && io.observe(box.current);
    const id = setInterval(() => { if (hold.current || !seen) return; setDrop(true); setTimeout(() => { setOrder((o) => [...o.slice(1), o[0]]); setDrop(false); }, 520); }, interval);
    return () => { clearInterval(id); io.disconnect(); };
  }, [kids.length, interval]);
  return (
    <div ref={box} className={cx("fx-swap", className)} style={{ width, height, maxWidth: "100%" }} onPointerEnter={() => (hold.current = true)} onPointerLeave={() => (hold.current = false)}>
      {order.map((k, pos) => (
        <div key={k} className="fx-swap__c" style={{ zIndex: kids.length - pos, transform: pos === 0 && drop ? "translate3d(0, 120%, -40px)" : `translate3d(${pos * 26}px, ${-pos * 26}px, ${-pos * 56}px)`, opacity: pos === 0 && drop ? 0 : 1 }}>{kids[k]}</div>
      ))}
    </div>
  );
}

/** Carrusel con ajuste de scroll, flechas y puntos. Táctil: desliza; teclado: flechas en la región. */
export function Carousel({ children, label = "Carrusel", className }: { children: ReactNode; label?: string; className?: string }) {
  const kids = pick(children), tr = useRef<HTMLDivElement>(null), [i, setI] = useState(0);
  const go = (n: number) => { const el = tr.current; if (!el) return; const t = Math.max(0, Math.min(kids.length - 1, n)); (el.children[t] as HTMLElement).scrollIntoView({ behavior: calm() ? "auto" : "smooth", inline: "start", block: "nearest" }); };
  const sync = () => { const el = tr.current; if (el) setI(Math.round(el.scrollLeft / (el.children[0] as HTMLElement).offsetWidth)); };
  return (
    <div className={cx("fx-car", className)} role="region" aria-roledescription="carrusel" aria-label={label} onKeyDown={(e) => { if (e.key === "ArrowRight") go(i + 1); if (e.key === "ArrowLeft") go(i - 1); }}>
      <div ref={tr} className="fx-car__track" onScroll={sync} tabIndex={0}>{kids.map((c, k) => <div key={k} className="fx-car__s" aria-label={`${k + 1} de ${kids.length}`}>{c}</div>)}</div>
      <div className="fx-car__bar">
        <button type="button" className="fx-car__btn" onClick={() => go(i - 1)} disabled={i === 0} aria-label="Anterior">‹</button>
        <div className="fx-car__dots">{kids.map((_, k) => <button key={k} type="button" aria-label={`Ir a ${k + 1}`} aria-current={k === i} onClick={() => go(k)} />)}</div>
        <button type="button" className="fx-car__btn" onClick={() => go(i + 1)} disabled={i === kids.length - 1} aria-label="Siguiente">›</button>
      </div>
    </div>
  );
}

/** Pasos guiados: indicador, contenido que cambia y botones Atrás/Siguiente. `steps` = [{ title, content }]. */
export function Stepper({ steps, onComplete, labels = { back: "Atrás", next: "Siguiente", done: "Terminar" }, className }: {
  steps: { title: string; content: ReactNode }[]; onComplete?: () => void; labels?: { back: string; next: string; done: string }; className?: string;
}) {
  const [i, setI] = useState(0), [dir, setDir] = useState(1), last = i === steps.length - 1;
  const to = (n: number) => { setDir(n > i ? 1 : -1); setI(n); };
  return (
    <div className={cx("fx-step", className)}>
      <ol className="fx-step__ind">
        {steps.map((s, k) => (
          <li key={k} data-s={k < i ? "done" : k === i ? "now" : "todo"} aria-current={k === i ? "step" : undefined}>
            <button type="button" onClick={() => k < i && to(k)} disabled={k > i} aria-label={`Paso ${k + 1}: ${s.title}`}><b>{k < i ? "✓" : k + 1}</b><span>{s.title}</span></button>
          </li>
        ))}
      </ol>
      <div key={i} className="fx-step__body" data-dir={dir}>{steps[i].content}</div>
      <div className="fx-step__nav">
        <button type="button" className="fx-btn fx-btn--ghost" onClick={() => to(i - 1)} disabled={i === 0}>{labels.back}</button>
        <button type="button" className="fx-btn fx-btn--primary" onClick={() => (last ? onComplete?.() : to(i + 1))}>{last ? labels.done : labels.next}</button>
      </div>
    </div>
  );
}
