import { Fragment, useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type ElementType, type ReactNode } from "react";
import { cx } from "../lib/cx";

/* Texto con movimiento: sin dependencias, solo React + CSS (.fx-split, .fx-flap, …) y los tokens --fx-* del tema. */

type St = CSSProperties & Record<`--${string}`, string | number>;
type Base = { className?: string };
type Tag = { as?: ElementType };

/** true si el usuario pidió menos movimiento (y la página no lo fuerza con data-fx-motion). */
const calm = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches && !document.documentElement.hasAttribute("data-fx-motion");
const words = (s: string) => s.split(/\s+/).filter(Boolean);
const GLYPHS = "!<>-_\\/[]{}—=+*^?#$%&";
const glyph = () => GLYPHS[Math.floor(Math.random() * GLYPHS.length)];

function useInView<T extends Element>(margin = "-10% 0px") {
  const ref = useRef<T>(null);
  const [on, set] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") { set(true); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { set(true); io.disconnect(); } }, { rootMargin: margin });
    io.observe(el);
    return () => io.disconnect();
  }, [margin]);
  return [ref, on] as const;
}

/** Escribe --p (0→1) en el elemento según cuánto ha subido por la pantalla; el CSS hace el resto. */
function useScrollP<T extends HTMLElement>(start: number, end: number) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let q = 0;
    const upd = () => { q = 0; const vh = innerHeight, p = (vh * start - el.getBoundingClientRect().top) / (vh * (start - end)); el.style.setProperty("--p", String(Math.min(1, Math.max(0, p)))); };
    const on = () => { q ||= requestAnimationFrame(upd); };
    upd(); addEventListener("scroll", on, { passive: true }); addEventListener("resize", on);
    return () => { cancelAnimationFrame(q); removeEventListener("scroll", on); removeEventListener("resize", on); };
  }, [start, end]);
  return ref;
}

/** Texto troceado en letras (cada palabra no se parte) o en palabras; cada trozo lleva --i. El texto real queda para lectores de pantalla. */
function Parts({ text, by = "chars" }: { text: string; by?: "chars" | "words" }) {
  let n = 0;
  return (
    <>
      <span className="fx-sr">{text}</span>
      <span aria-hidden="true" className="fx-parts">
        {words(text).map((w, wi) => (
          <Fragment key={wi}>
            {wi > 0 && " "}
            {by === "words" ? <span className="fx-c" style={{ "--i": n++ } as St}>{w}</span>
              : <span className="fx-w">{[...w].map((c, ci) => <span key={ci} className="fx-c" style={{ "--i": n++ } as St}>{c}</span>)}</span>}
          </Fragment>
        ))}
      </span>
    </>
  );
}

/* ───────── Entrada y scroll ───────── */

/** Las letras (o palabras) entran escalonadas al aparecer en pantalla. `stagger` en ms. */
export function SplitText({ text, by = "chars", stagger = 30, as: T = "span", className }: { text: string; by?: "chars" | "words"; stagger?: number } & Tag & Base) {
  const [ref, on] = useInView<HTMLElement>();
  const E = T as ElementType;
  return <E ref={ref} className={cx("fx-split", className)} data-in={on || undefined} style={{ "--st": `${stagger}ms` } as St}><Parts text={text} by={by} /></E>;
}

/** Las letras suben flotando y se estiran mientras haces scroll. */
export function ScrollFloat({ children, as: T = "h2", className }: { children: string } & Tag & Base) {
  const ref = useScrollP<HTMLElement>(0.95, 0.45), E = T as ElementType;
  return <E ref={ref} className={cx("fx-sfloat fx-display", className)} style={{ "--n": children.replace(/\s/g, "").length } as St}><Parts text={children} /></E>;
}

/** Párrafo que pasa de borroso y tenue a nítido, palabra por palabra, con el scroll. */
export function ScrollReveal({ children, as: T = "p", className }: { children: string } & Tag & Base) {
  const ref = useScrollP<HTMLElement>(0.85, 0.3), E = T as ElementType;
  return <E ref={ref} className={cx("fx-sreveal", className)} style={{ "--n": words(children).length } as St}><Parts text={children} by="words" /></E>;
}

/** Alterna palabras: la actual sale hacia arriba y la siguiente entra desde abajo, letra a letra. */
export function RotatingText({ words: list, interval = 2200, className }: { words: string[]; interval?: number } & Base) {
  const [s, set] = useState({ c: 0, p: -1 });
  useEffect(() => {
    if (calm() || list.length < 2) return;
    const t = setInterval(() => set(({ c }) => ({ c: (c + 1) % list.length, p: c })), interval);
    return () => clearInterval(t);
  }, [list.length, interval]);
  return (
    <span className={cx("fx-rotor", className)}>
      {s.p >= 0 && <span key={`o${s.p}-${s.c}`} className="fx-rotor__w fx-rotor__w--out" aria-hidden="true"><Parts text={list[s.p]} /></span>}
      <span key={`n${s.c}`} className="fx-rotor__w"><Parts text={list[s.c]} /></span>
    </span>
  );
}

/** Máquina de escribir: escribe, espera, borra y pasa a la siguiente frase. */
export function TypingText({ words: list, speed = 70, hold = 1400, loop = true, className }: { words: string[]; speed?: number; hold?: number; loop?: boolean } & Base) {
  const [s, set] = useState({ i: 0, n: 0, del: false });
  const w = list[s.i] ?? "";
  useEffect(() => {
    if (calm()) return;
    let d = s.del ? speed / 2 : speed, next = { ...s, n: s.n + (s.del ? -1 : 1) };
    if (!s.del && s.n >= w.length) { if (!loop && s.i === list.length - 1) return; d = hold; next = { ...s, del: true }; }
    else if (s.del && s.n <= 0) { d = 300; next = { i: (s.i + 1) % list.length, n: 0, del: false }; }
    const t = setTimeout(() => set(next), d);
    return () => clearTimeout(t);
  }, [s, list, w, speed, hold, loop]);
  return <span className={cx("fx-typewriter", className)}><span className="fx-sr">{list.join(", ")}</span><span aria-hidden="true">{calm() ? w : w.slice(0, s.n)}</span><span className="fx-caret" aria-hidden="true" /></span>;
}

/** Revela el texto de izquierda a derecha desde caracteres aleatorios, al verse en pantalla o al pasar el puntero. */
export function DecryptedText({ children, speed = 40, on = "view", className }: { children: string; speed?: number; on?: "view" | "hover" } & Base) {
  const [out, setOut] = useState(on === "view" ? [...children].map((c) => (c === " " ? c : glyph())).join("") : children);
  const [ref, seen] = useInView<HTMLSpanElement>();
  const id = useRef(0);
  const run = () => {
    clearInterval(id.current);
    if (calm()) return setOut(children);
    let n = 0;
    id.current = window.setInterval(() => {
      n += 0.5;
      setOut([...children].map((c, i) => (c === " " || i < n ? c : glyph())).join(""));
      if (n >= children.length) { clearInterval(id.current); setOut(children); }
    }, speed);
  };
  useEffect(() => { if (on === "view" && seen) run(); return () => clearInterval(id.current); }, [seen, children]); // eslint-disable-line react-hooks/exhaustive-deps
  return <span ref={ref} className={cx("fx-decr", className)} onPointerEnter={on === "hover" ? run : undefined}><span className="fx-sr">{children}</span><span aria-hidden="true">{out}</span></span>;
}

/* ───────── Puntero ───────── */

/** Cerca del puntero las letras se mezclan con símbolos y vuelven solas. */
export function ScrambledText({ children, radius = 90, className }: { children: string; radius?: number } & Base) {
  const move = (e: React.PointerEvent<HTMLElement>) => {
    for (const el of e.currentTarget.querySelectorAll<HTMLElement>(".fx-c")) {
      if (el.dataset.s) continue;
      const r = el.getBoundingClientRect();
      if (Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2)) > radius) continue;
      const o = el.textContent!; let f = 0; el.dataset.s = "1";
      const t = setInterval(() => { if (++f > 8) { clearInterval(t); el.textContent = o; delete el.dataset.s; } else el.textContent = glyph(); }, 45);
    }
  };
  return <p className={cx("fx-scr", className)} onPointerMove={move}><Parts text={children} /></p>;
}

/** Título gris; bajo el puntero se descubre una versión de color, como una linterna. */
export function MaskedHeading({ children, as: T = "h2", className }: { children: ReactNode } & Tag & Base) {
  const E = T as ElementType;
  const move = (e: React.PointerEvent<HTMLElement>) => { const el = e.currentTarget, r = el.getBoundingClientRect(); el.style.setProperty("--mx", `${e.clientX - r.left}px`); el.style.setProperty("--my", `${e.clientY - r.top}px`); };
  return <E className={cx("fx-masked fx-display", className)} onPointerMove={move}><span className="fx-masked__b">{children}</span><span className="fx-masked__t" aria-hidden="true">{children}</span></E>;
}

/** Capas apiladas que se desplazan con el puntero y dan profundidad al título. */
export function DepthText({ children, layers = 7, className }: { children: ReactNode; layers?: number } & Base) {
  const move = (e: React.PointerEvent<HTMLElement>) => { const el = e.currentTarget, r = el.getBoundingClientRect(); el.style.setProperty("--px", String(((e.clientX - r.left) / r.width - 0.5) * 2)); el.style.setProperty("--py", String(((e.clientY - r.top) / r.height - 0.5) * 2)); };
  const reset = (e: React.PointerEvent<HTMLElement>) => { e.currentTarget.style.removeProperty("--px"); e.currentTarget.style.removeProperty("--py"); };
  return (
    <span className={cx("fx-depth fx-display", className)} onPointerMove={move} onPointerLeave={reset}>
      {Array.from({ length: layers }, (_, i) => <span key={i} className="fx-depth__l" aria-hidden="true" style={{ "--k": layers - i } as St}>{children}</span>)}
      <span className="fx-depth__f">{children}</span>
    </span>
  );
}

/** Enfoca una palabra tras otra con un marco; el resto se desenfoca. Con `manual`, sigue al puntero. */
export function TrueFocus({ text, interval = 1600, manual, className }: { text: string; interval?: number; manual?: boolean } & Base) {
  const ws = words(text), [a, setA] = useState(0), [hov, setHov] = useState<number | null>(null);
  const root = useRef<HTMLSpanElement>(null), refs = useRef<(HTMLSpanElement | null)[]>([]);
  const [r, setR] = useState({ x: 0, y: 0, w: 0, h: 0 }), cur = hov ?? a;
  useEffect(() => {
    if (manual || calm()) return;
    const t = setInterval(() => setA((i) => (i + 1) % ws.length), interval);
    return () => clearInterval(t);
  }, [manual, interval, ws.length]);
  useLayoutEffect(() => {
    const m = () => { const el = refs.current[cur]; if (el) setR({ x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight }); };
    m();
    const ro = new ResizeObserver(m); ro.observe(root.current!);
    return () => ro.disconnect();
  }, [cur, text]);
  return (
    <span ref={root} className={cx("fx-focus", className)}>
      {ws.map((w, i) => <Fragment key={i}>{i > 0 && " "}<span ref={(el) => { refs.current[i] = el; }} className="fx-focus__w" data-on={i === cur || undefined} onPointerEnter={manual ? () => setHov(i) : undefined} onPointerLeave={manual ? () => setHov(null) : undefined}>{w}</span></Fragment>)}
      <span className="fx-focus__f" aria-hidden="true" style={{ "--x": `${r.x}px`, "--y": `${r.y}px`, "--w": `${r.w}px`, "--h": `${r.h}px` } as St}><i /><i /><i /><i /></span>
    </span>
  );
}

/** Al mover el puntero por el área deja una estela de palabras que se desvanece. */
export function TextCursor({ text = "Facet", gap = 56, className, children }: { text?: string | string[]; gap?: number; children?: ReactNode } & Base) {
  const list = Array.isArray(text) ? text : [text], last = useRef({ x: -999, y: -999, n: 0 });
  const [t, setT] = useState<{ id: number; x: number; y: number; s: string; r: number }[]>([]);
  const move = (e: React.PointerEvent<HTMLElement>) => {
    const b = e.currentTarget.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top, l = last.current;
    if (Math.hypot(x - l.x, y - l.y) < gap) return;
    l.x = x; l.y = y; const id = ++l.n;
    setT((a) => [...a.slice(-14), { id, x, y, s: list[id % list.length], r: Math.round(Math.random() * 16 - 8) }]);
  };
  return (
    <div className={cx("fx-tcur", className)} onPointerMove={move}>
      {children}
      {t.map((v) => <span key={v.id} className="fx-tcur__t" aria-hidden="true" style={{ left: v.x, top: v.y, "--r": `${v.r}deg` } as St} onAnimationEnd={() => setT((a) => a.filter((z) => z.id !== v.id))}>{v.s}</span>)}
    </div>
  );
}

/** Texto en canvas que vibra como una señal borrosa; más fuerte al pasar el puntero. */
export function FuzzyText({ children, size = 96, base = 0.2, hover = 0.6, className }: { children: string; size?: number; base?: number; hover?: number } & Base) {
  const cv = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = cv.current!, ctx = c.getContext("2d")!, cs = getComputedStyle(c), dpr = Math.min(devicePixelRatio || 1, 2), pad = 24;
    const off = document.createElement("canvas"), o = off.getContext("2d")!;
    const font = `${cs.fontWeight} ${size}px ${cs.fontFamily}`;
    let raf = 0, k = base, goal = base, color = "", frame = 0, dead = false, th = 0;
    const paint = () => {
      color = getComputedStyle(c).color;
      o.font = font; const tw = Math.ceil(o.measureText(children).width); th = Math.ceil(size * 1.3);
      off.width = tw * dpr; off.height = th * dpr; c.width = (tw + pad * 2) * dpr; c.height = th * dpr; c.style.width = `${tw + pad * 2}px`;
      o.scale(dpr, dpr); o.font = font; o.textBaseline = "middle"; o.fillStyle = color; o.fillText(children, 0, th / 2);
    };
    const tick = () => {
      if (dead) return;
      if (++frame % 30 === 0 && getComputedStyle(c).color !== color) paint();
      k += (goal - k) * 0.15;
      ctx.clearRect(0, 0, c.width, c.height);
      for (let y = 0; y < off.height; y++) ctx.drawImage(off, 0, y, off.width, 1, pad * dpr + (Math.random() - 0.5) * k * 40 * dpr, y, off.width, 1);
      if (!calm()) raf = requestAnimationFrame(tick);
    };
    paint(); tick();
    document.fonts?.ready.then(() => { if (!dead) paint(); });
    const on = () => { goal = hover; }, out = () => { goal = base; };
    c.addEventListener("pointerenter", on); c.addEventListener("pointerleave", out);
    return () => { dead = true; cancelAnimationFrame(raf); c.removeEventListener("pointerenter", on); c.removeEventListener("pointerleave", out); };
  }, [children, size, base, hover]);
  return <canvas ref={cv} className={cx("fx-fuzzy", className)} role="img" aria-label={children} />;
}

/* ───────── Decorativo ───────── */

/** Efecto glitch: dos copias de color se desplazan a ráfagas. Con `hover`, solo al pasar el puntero. */
export function GlitchText({ children, hover, className }: { children: string; hover?: boolean } & Base) {
  return <span className={cx("fx-glitch", hover && "fx-glitch--hover", className)} data-text={children}>{children}</span>;
}

/** Degradado del tema que fluye por el texto. */
export function GradientText({ children, className }: { children: ReactNode } & Base) {
  return <span className={cx("fx-grad", className)}>{children}</span>;
}

/** Brillo que barre el texto. */
export function ShinyText({ children, className }: { children: ReactNode } & Base) {
  return <span className={cx("fx-shiny", className)}>{children}</span>;
}

/** Texto técnico: monoespaciado, esquinas de mira, línea de escaneo y cursor de bloque. `label` añade una etiqueta. */
export function TechText({ children, label, className }: { children: ReactNode; label?: string } & Base) {
  return (
    <span className={cx("fx-tech", className)}>
      {label && <small className="fx-tech__l">{label}</small>}
      <span className="fx-tech__t">{children}<span className="fx-caret fx-caret--block" aria-hidden="true" /></span>
    </span>
  );
}

/** Cinta infinita de texto (marquesina). `speed` = segundos por vuelta. */
export function TextLoop({ children, speed = 24, reverse, gap = "1.2em", sep = "✦", repeat = 4, className }: { children: ReactNode; speed?: number; reverse?: boolean; gap?: string; sep?: string; repeat?: number } & Base) {
  const group = (k: number) => (
    <div key={k} className="fx-loop__g" aria-hidden={k > 0 || undefined}>
      {Array.from({ length: repeat }, (_, i) => <span key={i} className="fx-loop__i">{children}<i aria-hidden="true">{sep}</i></span>)}
    </div>
  );
  return <div className={cx("fx-loop", className)} style={{ "--dur": `${speed}s`, "--gap": gap, "--dir": reverse ? "reverse" : "normal" } as St}><div className="fx-loop__t">{group(0)}{group(1)}</div></div>;
}

/** Texto que corre sobre una curva y se puede arrastrar. `curve` = cuánto se arquea (px del lienzo). */
export function CurvedLoop({ text, speed = 1.2, curve = 120, className }: { text: string; speed?: number; curve?: number } & Base) {
  const pid = "fx-cv" + useId().replace(/\W/g, ""), meas = useRef<SVGTextElement>(null), tp = useRef<SVGTextPathElement>(null);
  const [len, setLen] = useState(0), unit = `${text.trim()} ✦ `, h = 120 + curve / 2;
  useLayoutEffect(() => {
    const m = () => { const l = meas.current?.getComputedTextLength() ?? 0; if (l) setLen(l); };
    m(); document.fonts?.ready.then(m);
  }, [unit]);
  useEffect(() => {
    if (!len) return;
    let off = 0, dir = -1, raf = 0, drag = 0;
    const set = () => { off = ((off % len) + len) % len - len; tp.current?.setAttribute("startOffset", `${off}px`); };
    const tick = () => { if (!drag && !calm()) { off += dir * speed; set(); } raf = requestAnimationFrame(tick); };
    set(); tick();
    const svg = tp.current!.ownerSVGElement!;
    const down = (e: PointerEvent) => { drag = e.clientX; svg.setPointerCapture(e.pointerId); svg.style.cursor = "grabbing"; };
    const move = (e: PointerEvent) => { if (!drag) return; const dx = (e.clientX - drag) * (1440 / svg.clientWidth); drag = e.clientX; off += dx; dir = dx > 0 ? 1 : -1; set(); };
    const up = () => { drag = 0; svg.style.cursor = ""; };
    svg.addEventListener("pointerdown", down); svg.addEventListener("pointermove", move); svg.addEventListener("pointerup", up); svg.addEventListener("pointercancel", up);
    return () => { cancelAnimationFrame(raf); svg.removeEventListener("pointerdown", down); svg.removeEventListener("pointermove", move); svg.removeEventListener("pointerup", up); svg.removeEventListener("pointercancel", up); };
  }, [len, speed]);
  return (
    <svg className={cx("fx-curve", className)} viewBox={`0 0 1440 ${h}`} role="img" aria-label={text}>
      <text ref={meas} aria-hidden="true" style={{ visibility: "hidden" }} xmlSpace="preserve">{unit}</text>
      <path id={pid} d={`M-100,70 Q720,${70 + curve} 1540,70`} fill="none" />
      {len > 0 && <text aria-hidden="true" xmlSpace="preserve"><textPath ref={tp} href={`#${pid}`} startOffset="0px">{unit.repeat(Math.ceil(1800 / len) + 2)}</textPath></text>}
    </svg>
  );
}

const CHARSET = " ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

function Flap({ to, delay, step, set }: { to: string; delay: number; step: number; set: string }) {
  const [s, setS] = useState({ cur: set[0], prev: set[0], k: 0 });
  useEffect(() => {
    if (s.cur === to) return;
    const t = setTimeout(() => setS(({ cur, k }) => ({ prev: cur, cur: set[(set.indexOf(cur) + 1) % set.length], k: k + 1 })), step + (s.k === 0 ? delay : 0));
    return () => clearTimeout(t);
  }, [s, to, delay, step, set]);
  const { cur, prev, k } = s, h = "fx-flap__h";
  return (
    <span className="fx-flap" style={{ "--d": `${step}ms` } as St}>
      <span className={`${h} ${h}--t`}><b>{cur}</b></span>
      <span className={`${h} ${h}--b`}><b>{prev}</b></span>
      {k > 0 && <>
        <span key={`f${k}`} className={`${h} ${h}--t fx-flap__fall`}><b>{prev}</b></span>
        <span key={`r${k}`} className={`${h} ${h}--b fx-flap__rise`}><b>{cur}</b></span>
      </>}
    </span>
  );
}

/** Panel de aeropuerto: cada casilla gira por el alfabeto hasta su letra. Al cambiar `text` vuelve a girar. */
export function SplitFlap({ text, step = 55, stagger = 70, charset = CHARSET, className }: { text: string; step?: number; stagger?: number; charset?: string } & Base) {
  const chars = [...text.toUpperCase()].map((c) => (charset.includes(c) ? c : charset[0]));
  return (
    <span className={cx("fx-flaps", className)}>
      <span className="fx-sr">{text}</span>
      <span className="fx-flaps__row" aria-hidden="true">{chars.map((c, i) => <Flap key={i} to={c} delay={i * stagger} step={calm() ? 1 : step} set={charset} />)}</span>
    </span>
  );
}

const RAMP = " .:-=+*#%@";

/** Texto dibujado con caracteres ASCII que ondulan. `cols`/`rows` = rejilla máxima; en pantallas estrechas se reduce y la letra se ajusta al ancho. */
export function AsciiText({ text, cols = 56, rows = 9, className }: { text: string; cols?: number; rows?: number } & Base) {
  const pre = useRef<HTMLPreElement>(null);
  useEffect(() => {
    const el = pre.current!;
    let id = 0;
    const build = () => {
      clearInterval(id);
      const avail = el.parentElement!.clientWidth, c = Math.max(24, Math.min(cols, Math.floor(avail / 8))), r = Math.max(5, Math.round((rows * c) / cols));
      el.style.fontSize = `${Math.min(15, avail / (c * 0.6))}px`;
      const W = c * 10, H = r * 16, cv = document.createElement("canvas");
      cv.width = W; cv.height = H;
      const g = cv.getContext("2d", { willReadFrequently: true })!, face = "'Arial Black', Impact, system-ui, sans-serif";
      g.font = `900 100px ${face}`;
      const fs = Math.min(H * 0.92, (100 * W * 0.94) / g.measureText(text).width);
      g.font = `900 ${fs}px ${face}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#fff"; g.fillText(text, W / 2, H / 2 + fs * 0.04);
      const px = g.getImageData(0, 0, W, H).data, cell = new Float32Array(c * r);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) cell[Math.floor(y / 16) * c + Math.floor(x / 10)] += px[(y * W + x) * 4 + 3] / 255 / 160;
      const draw = (t: number) => {
        let s = "";
        for (let j = 0; j < r; j++) {
          for (let i = 0; i < c; i++) {
            const a = cell[j * c + i];
            s += a < 0.1 ? " " : RAMP[Math.max(1, Math.min(RAMP.length - 1, Math.round(a * 8 + Math.sin(t * 2 + i * 0.35 + j * 0.6) * 1.6)))];
          }
          s += "\n";
        }
        el.textContent = s;
      };
      draw(0);
      if (!calm()) id = window.setInterval(() => draw(performance.now() / 1000), 70);
    };
    build();
    const ro = new ResizeObserver(build); ro.observe(el.parentElement!);
    return () => { clearInterval(id); ro.disconnect(); };
  }, [text, cols, rows]);
  return <pre ref={pre} className={cx("fx-ascii", className)} role="img" aria-label={text} />;
}
