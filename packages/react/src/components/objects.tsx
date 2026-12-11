import { useId, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { cx } from "../lib/cx";

/* Objetos y documentos: papel con grano, perforados por máscara CSS, sellos, notas.
   Todo sale de los tokens del tema: en `paper` es papel cálido, en `obsidian` cartón negro. */

export type ObjectTone = "accent" | "ok" | "warn" | "bad" | "neutral";

/* ───────── utilidades deterministas ───────── */
const hash = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
const rng = (seed: number) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
/** Inclinación estable (grados) a partir de un texto, para que no baile entre renders. */
const tiltOf = (s: string, max: number) => +((rng(hash(s))() * 2 - 1) * max).toFixed(2);
function useCtl<T>(v: T | undefined, d: T, on?: (v: T) => void): [T, (n: T) => void] {
  const [s, set] = useState(d);
  return [v ?? s, (n) => { if (v === undefined) set(n); on?.(n); }];
}
const Grain = () => <i className="fx-gr" aria-hidden />;

/* ───────── Importe en letra (cheques y bonos) ───────── */
const U = ["cero", "uno", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho", "nueve", "diez", "once", "doce", "trece", "catorce", "quince", "dieciséis", "diecisiete", "dieciocho", "diecinueve", "veinte", "veintiuno", "veintidós", "veintitrés", "veinticuatro", "veinticinco", "veintiséis", "veintisiete", "veintiocho", "veintinueve"];
const D = ["", "", "", "treinta", "cuarenta", "cincuenta", "sesenta", "setenta", "ochenta", "noventa"];
const C = ["", "ciento", "doscientos", "trescientos", "cuatrocientos", "quinientos", "seiscientos", "setecientos", "ochocientos", "novecientos"];
const b100 = (n: number) => (n < 30 ? U[n] : D[Math.floor(n / 10)] + (n % 10 ? " y " + U[n % 10] : ""));
const b1000 = (n: number) => (n === 100 ? "cien" : (C[Math.floor(n / 100)] + (n % 100 ? (n >= 100 ? " " : "") + b100(n % 100) : "")).trim());
const apo = (s: string) => s.replace(/veintiuno$/, "veintiún").replace(/uno$/, "un");
/** Número entero (0 a 999 999 999) en letra, en español: 21 → «veintiuno». */
export function numeroEnLetra(n: number): string {
  n = Math.floor(Math.abs(n));
  if (n === 0) return "cero";
  const m = Math.floor(n / 1e6), k = Math.floor((n % 1e6) / 1000), r = n % 1000, p: string[] = [];
  if (m) p.push(m === 1 ? "un millón" : apo(b1000(m)) + " millones");
  if (k) p.push(k === 1 ? "mil" : apo(b1000(k)) + " mil");
  if (r) p.push(b1000(r));
  return p.join(" ");
}
/** «mil doscientos cincuenta euros con cuarenta céntimos». */
export function importeEnLetra(amount: number, unit: [string, string] = ["euro", "euros"]): string {
  const c = Math.round((Math.abs(amount) % 1) * 100), e = Math.floor(Math.abs(amount) + 1e-9);
  const w = numeroEnLetra(e), big = e >= 1e6 && e % 1e6 === 0;
  return `${e === 1 ? "un" : apo(w)}${big ? " de" : ""} ${e === 1 ? unit[0] : unit[1]}${c ? ` con ${apo(numeroEnLetra(c))} ${c === 1 ? "céntimo" : "céntimos"}` : ""}`;
}

/* ───────── Código de barras y marca QR (SVG propio, determinista) ───────── */
/** Barras a partir de un valor: el mismo texto da siempre el mismo dibujo. No es una simbología escaneable. */
export function Barcode({ value, height = 44, className, label }: { value: string; height?: number; className?: string; label?: string }) {
  const r = rng(hash(value)), bars: [number, number][] = []; let x = 0;
  const put = (w: number, dark: boolean) => { if (dark) bars.push([x, w]); x += w; };
  put(2, true); put(1, false); put(1, true); put(2, false);
  const n = 26 + (value.length % 8) * 2;
  for (let i = 0; i < n; i++) put(1 + Math.floor(r() * 3), i % 2 === 0), put(1 + Math.floor(r() * 2), false);
  put(2, false); put(1, true); put(1, false); put(2, true);
  return (
    <svg className={cx("fx-bar", className)} viewBox={`0 0 ${x} 10`} preserveAspectRatio="none" height={height} role="img" aria-label={label ?? `Código ${value}`} shapeRendering="crispEdges">
      {bars.map(([bx, w], i) => <rect key={i} x={bx} y="0" width={w} height="10" fill="currentColor" />)}
    </svg>
  );
}
/** Matriz 25×25 con los tres localizadores y datos derivados del valor. */
export function QrMark({ value, size = 76, className }: { value: string; size?: number; className?: string }) {
  const N = 25, r = rng(hash(value)), cells: [number, number][] = [];
  const find = (x: number, y: number) => (x < 8 && y < 8 ? [x, y] : x > N - 9 && y < 8 ? [x - (N - 8), y] : x < 8 && y > N - 9 ? [x, y - (N - 8)] : null);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const f = find(x, y);
    if (f) { const d = Math.max(Math.abs(f[0] - 3), Math.abs(f[1] - 3)); if (d === 3 || d <= 1) cells.push([x, y]); }
    else if (r() > 0.52) cells.push([x, y]);
  }
  return (
    <svg className={cx("fx-qr", className)} viewBox={`0 0 ${N} ${N}`} width={size} height={size} role="img" aria-label={`Marca ${value}`} shapeRendering="crispEdges">
      {cells.map(([x, y]) => <rect key={x + "," + y} x={x} y={y} width="1" height="1" fill="currentColor" />)}
    </svg>
  );
}

/* ───────── Ticket: entrada / resguardo con talón desprendible ───────── */
export type TicketRow = [label: ReactNode, value: ReactNode];
type ShellProps = { main: ReactNode; stub: ReactNode; torn?: boolean; tone?: ObjectTone; variant?: string; className?: string; label?: string };
function Shell({ main, stub, torn, tone, variant, className, label }: ShellProps) {
  return (
    <article className={cx("fx-obj fx-tk", className)} data-tone={tone} data-v={variant} data-torn={torn || undefined} aria-label={label}>
      <div className="fx-tk__main"><Grain />{main}</div>
      <div className="fx-tk__stub" inert={torn || undefined}><Grain /><div className="fx-tk__sin">{stub}</div></div>
      {torn && <p className="fx-tk__gone" role="status">Talón desprendido</p>}
    </article>
  );
}
export type TicketProps = {
  title: ReactNode; kicker?: ReactNode; folio?: string; rows: TicketRow[];
  total?: ReactNode; totalLabel?: ReactNode;
  /** Contenido del talón; por defecto, folio y código de barras. */
  stub?: ReactNode; tearLabel?: string; torn?: boolean; defaultTorn?: boolean; onTornChange?: (torn: boolean) => void;
  tone?: ObjectTone; variant?: "entrada" | "resguardo"; className?: string;
};
export function Ticket({ title, kicker, folio, rows, total, totalLabel = "Total", stub, tearLabel = "Desprender talón", torn, defaultTorn = false, onTornChange, tone, variant = "entrada", className }: TicketProps) {
  const [t, setT] = useCtl(torn, defaultTorn, onTornChange);
  const body = (
    <>
      {kicker && <p className="fx-tk__k">{kicker}</p>}
      <h3 className="fx-display fx-tk__t">{title}</h3>
      <dl className="fx-tk__rows">{rows.map(([k, v], i) => <div key={i}><dt>{k}</dt><i aria-hidden /><dd>{v}</dd></div>)}</dl>
      {total != null && <p className="fx-tk__tot"><span>{totalLabel}</span><b>{total}</b></p>}
    </>
  );
  const sd = stub ?? (
    <>
      {folio && <p className="fx-tk__f">Folio <b>{folio}</b></p>}
      <Barcode value={folio ?? String(title)} height={38} />
    </>
  );
  return (
    <div className={cx("fx-tkw", className)}>
      <Shell main={body} stub={<>{sd}<button type="button" className="fx-tk__tear" onClick={() => setT(true)}>{tearLabel}</button></>} torn={t} tone={tone} variant={variant} label={typeof title === "string" ? title : "Entrada"} />
    </div>
  );
}

/* ───────── BoardingPass: billete de tren o de avión ───────── */
export type Stop = { code: string; city: string; time: string };
export type BoardingPassProps = {
  mode?: "tren" | "avion"; operator: string; number: string; date: string; from: Stop; to: Stop; duration?: string;
  passenger: string; rows: TicketRow[]; /** Valor que genera el código del talón. */ code: string; tone?: ObjectTone; className?: string;
};
const Glyph = ({ mode }: { mode: "tren" | "avion" }) => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    {mode === "tren"
      ? <><rect x="5" y="3" width="14" height="14" rx="3.500" /><path d="M5 11h14M9 21l2-4M15 21l-2-4" /><circle cx="9" cy="14" r=".6" /><circle cx="15" cy="14" r=".6" /></>
      : <path d="M10.500 13.500 3 11l1-2 8 .5L16 5a2 2 0 0 1 3 3l-4.500 4 .5 8-2 1-2.500-7.500L6 16l-.5-1.500Z" />}
  </svg>
);
export function BoardingPass({ mode = "tren", operator, number, date, from, to, duration, passenger, rows, code, tone, className }: BoardingPassProps) {
  const main = (
    <>
      <p className="fx-tk__k fx-bp__op"><span>{operator}</span><span className="fx-tk__num">{number}</span></p>
      <div className="fx-bp__route">
        <div><b className="fx-display fx-bp__code">{from.code}</b><span>{from.city}</span><time className="fx-tk__num">{from.time}</time></div>
        <div className="fx-bp__line" aria-hidden><Glyph mode={mode} />{duration && <small>{duration}</small>}</div>
        <div data-end><b className="fx-display fx-bp__code">{to.code}</b><span>{to.city}</span><time className="fx-tk__num">{to.time}</time></div>
      </div>
      <dl className="fx-bp__grid">
        <div><dt>Fecha</dt><dd>{date}</dd></div>
        <div><dt>Pasajero</dt><dd>{passenger}</dd></div>
        {rows.map(([k, v], i) => <div key={i}><dt>{k}</dt><dd className="fx-tk__num">{v}</dd></div>)}
      </dl>
    </>
  );
  return <div className={cx("fx-tkw", className)}><Shell main={main} stub={<><QrMark value={code} size={88} /><p className="fx-tk__f fx-tk__num">{code}</p></>} tone={tone} variant={mode} label={`${operator} ${number}, ${from.city} a ${to.city}`} /></div>;
}

/* ───────── ThermalReceipt: rollo térmico (complementa a Receipt de pagos) ───────── */
export type ThermalLine = { name: string; qty?: number; amount: string };
export function ThermalReceipt({ shop, address, date, lines, extra, total, totalLabel = "Total", footer, folio, print, className }: {
  shop: string; address?: string; date?: string; lines: ThermalLine[]; extra?: [string, string][]; total: string; totalLabel?: string; footer?: ReactNode; folio: string;
  /** Reproduce la salida del papel línea a línea. */ print?: boolean; className?: string;
}) {
  return (
    <article className={cx("fx-obj fx-th", className)} aria-label={`Ticket de ${shop}`}>
      <div className="fx-th__sheet" data-print={print || undefined}><Grain />
        <header><h3 className="fx-th__shop">{shop}</h3>{address && <p>{address}</p>}{date && <p>{date}</p>}</header>
        <ul className="fx-th__l">{lines.map((l, i) => <li key={i}><span>{l.qty ? `${l.qty} × ` : ""}{l.name}</span><i aria-hidden /><b>{l.amount}</b></li>)}</ul>
        {extra && <ul className="fx-th__l fx-th__x">{extra.map(([k, v]) => <li key={k}><span>{k}</span><i aria-hidden /><b>{v}</b></li>)}</ul>}
        <p className="fx-th__tot"><span>{totalLabel}</span><b>{total}</b></p>
        {footer && <p className="fx-th__ft">{footer}</p>}
        <Barcode value={folio} height={36} className="fx-th__bar" />
        <p className="fx-th__fo">{folio}</p>
      </div>
    </article>
  );
}

/* ───────── PriceTag: etiqueta con ojal y cordón ───────── */
export function PriceTag({ name, price, oldPrice, currency = "€", note, badge, code, tone, className }: {
  name: string; price: number; oldPrice?: number; currency?: string; note?: ReactNode; badge?: ReactNode; code?: string; tone?: ObjectTone; className?: string;
}) {
  const f = (n: number) => { const [e, c] = n.toFixed(2).split("."); return [Number(e).toLocaleString("es-ES"), c] as const; };
  const [e, c] = f(price);
  return (
    <figure className={cx("fx-obj fx-pt", className)} data-tone={tone} aria-label={`${name}, ${e},${c} ${currency}`}>
      <svg className="fx-pt__cord" viewBox="0 0 60 96" aria-hidden><path d="M30 96C30 72 13 64 13 38 13 8 47 8 47 38 47 64 30 72 30 96" fill="none" stroke="currentColor" strokeWidth="1.800" strokeLinecap="round" /></svg>
      <div className="fx-pt__tag"><Grain />
        {badge && <b className="fx-pt__badge">{badge}</b>}
        <figcaption className="fx-display fx-pt__name">{name}</figcaption>
        {note && <p className="fx-pt__note">{note}</p>}
        <p className="fx-pt__price">
          {oldPrice != null && <s>{f(oldPrice)[0]},{f(oldPrice)[1]} {currency}</s>}
          <span className="fx-display"><b>{e}</b><sup>{c}</sup><em>{currency}</em></span>
        </p>
        <Barcode value={code ?? name} height={22} className="fx-pt__bar" />
      </div>
    </figure>
  );
}

/* ───────── Polaroid ───────── */
export function Polaroid({ src, alt = "", caption, date, tilt, tape, children, className }: {
  src?: string; alt?: string; caption: string; date?: string; /** Grados; por defecto, estable según la leyenda. */ tilt?: number; tape?: boolean; children?: ReactNode; className?: string;
}) {
  return (
    <figure className={cx("fx-obj fx-po", className)} style={{ "--_t": `${tilt ?? tiltOf(caption, 3.500)}deg` } as CSSProperties}>
      <div className="fx-po__card"><Grain />
        {tape && <i className="fx-po__tape" aria-hidden />}
        <div className="fx-po__ph">{src ? <img src={src} alt={alt} /> : children}</div>
        <figcaption><span className="fx-hand">{caption}</span>{date && <time>{date}</time>}</figcaption>
      </div>
    </figure>
  );
}

/* ───────── Stamp: sello de goma que se estampa ───────── */
export function Stamp({ text, top, date, kind = "circle", tone = "bad", tilt, animate = true, stampKey, className }: {
  text: string; /** Arco superior (solo circular) o primera línea. */ top?: string; date?: string; kind?: "circle" | "rect"; tone?: ObjectTone;
  tilt?: number; animate?: boolean; /** Cambia para volver a estampar. */ stampKey?: string | number; className?: string;
}) {
  const id = useId().replace(/:/g, ""), r = rng(hash(text + (top ?? "")));
  const rot = tilt ?? +((r() * 2 - 1) * 9).toFixed(1);
  return (
    <span key={stampKey} className={cx("fx-obj fx-st", className)} data-tone={tone} data-k={kind} data-anim={animate || undefined} role="img" aria-label={[top, text, date].filter(Boolean).join(", ")} style={{ "--_r": `${rot}deg`, "--_dx": `${(r() * 3 - 1.5).toFixed(1)}px` } as CSSProperties}>
      {kind === "circle" ? (
        <svg viewBox="0 0 120 120" aria-hidden>
          <circle cx="60" cy="60" r="56" fill="none" stroke="currentColor" strokeWidth="3.500" />
          <circle cx="60" cy="60" r="49" fill="none" stroke="currentColor" strokeWidth="1.200" />
          <circle cx="60" cy="60" r="29" fill="none" stroke="currentColor" strokeWidth="1" />
          <path id={id} d="M60 60m-39 0a39 39 0 1 1 78 0" fill="none" />
          {top && <text className="fx-st__arc"><textPath href={`#${id}`} startOffset="50%" textAnchor="middle">{top}</textPath></text>}
          <text x="60" y={date ? 64 : 67} textAnchor="middle" className="fx-st__big" textLength={Math.min(54, text.length * 9)} lengthAdjust="spacingAndGlyphs">{text}</text>
          {date && <text x="60" y="76" textAnchor="middle" className="fx-st__d">{date}</text>}
          <path d="M30 94h60" stroke="currentColor" strokeWidth="1" opacity=".0" />
        </svg>
      ) : (
        <span className="fx-st__box">{top && <small>{top}</small>}<b className="fx-display">{text}</b>{date && <small className="fx-st__dt">{date}</small>}</span>
      )}
    </span>
  );
}

/* ───────── Sticky + StickyBoard ───────── */
export function Sticky({ children, tone = "warn", tilt, className, style }: { children?: ReactNode; tone?: ObjectTone; tilt?: number; className?: string; style?: CSSProperties }) {
  return <div className={cx("fx-obj fx-sk", className)} data-tone={tone} style={{ ...style, "--_t": `${tilt ?? 0}deg` } as CSSProperties}><Grain /><div className="fx-sk__t">{children}</div></div>;
}
export type StickyNote = { id: string; x: number; y: number; text: string; tone?: ObjectTone; tilt?: number };
const TONES: ObjectTone[] = ["warn", "accent", "ok", "bad", "neutral"];
export function StickyBoard({ notes, defaultNotes = [], onChange, addable = true, height = 380, label = "Tablero de notas", className }: {
  notes?: StickyNote[]; defaultNotes?: StickyNote[]; onChange?: (n: StickyNote[]) => void; addable?: boolean; height?: number; label?: string; className?: string;
}) {
  const [list, set] = useCtl(notes, defaultNotes, onChange);
  const board = useRef<HTMLDivElement>(null), drag = useRef<{ id: string; dx: number; dy: number } | null>(null);
  const [live, setLive] = useState("");
  const W = 168, H = 150;
  const clamp = (n: StickyNote, x: number, y: number): StickyNote => { const b = board.current?.getBoundingClientRect(); return { ...n, x: Math.max(0, Math.min(x, (b?.width ?? 9999) - W)), y: Math.max(0, Math.min(y, (b?.height ?? 9999) - H)) }; };
  const front = (id: string) => { const i = list.findIndex((n) => n.id === id); if (i < list.length - 1 && i >= 0) set([...list.slice(0, i), ...list.slice(i + 1), list[i]]); };
  const patch = (id: string, f: (n: StickyNote) => StickyNote) => set(list.map((n) => (n.id === id ? f(n) : n)));
  const down = (e: PointerEvent<HTMLElement>, n: StickyNote) => {
    if (e.button) return;
    const b = board.current!.getBoundingClientRect(); drag.current = { id: n.id, dx: e.clientX - b.left - n.x, dy: e.clientY - b.top - n.y };
    e.currentTarget.setPointerCapture(e.pointerId); front(n.id);
  };
  const move = (e: PointerEvent<HTMLElement>) => {
    const d = drag.current; if (!d) return;
    const b = board.current!.getBoundingClientRect(); patch(d.id, (n) => clamp(n, e.clientX - b.left - d.dx, e.clientY - b.top - d.dy));
  };
  const up = () => { drag.current = null; };
  const key = (e: KeyboardEvent<HTMLElement>, n: StickyNote) => {
    if (e.target !== e.currentTarget) { if (e.key === "Escape") { e.preventDefault(); e.currentTarget.focus(); } return; }
    const s = e.shiftKey ? 40 : 8, d = ({ ArrowLeft: [-s, 0], ArrowRight: [s, 0], ArrowUp: [0, -s], ArrowDown: [0, s] } as Record<string, number[]>)[e.key];
    if (d) { e.preventDefault(); patch(n.id, (m) => clamp(m, m.x + d[0], m.y + d[1])); }
    else if (e.key === "Enter") { e.preventDefault(); e.currentTarget.querySelector("textarea")?.focus(); }
    else if (e.key === "Delete" || e.key === "Backspace") { e.preventDefault(); set(list.filter((m) => m.id !== n.id)); setLive("Nota eliminada"); }
  };
  const add = () => {
    const i = list.length, id = "n" + Date.now().toString(36);
    set([...list, { id, x: 24 + (i * 34) % 300, y: 24 + (i * 26) % 160, text: "", tone: TONES[i % TONES.length], tilt: tiltOf(id, 3) }]); setLive("Nota añadida");
    requestAnimationFrame(() => board.current?.querySelector<HTMLTextAreaElement>(`[data-id="${id}"] textarea`)?.focus());
  };
  return (
    <div className={cx("fx-skb", className)}>
      {addable && <div className="fx-skb__bar"><button type="button" className="fx-skb__add" onClick={add}>+ Nota</button><small>Arrastra por la cinta · flechas para mover · Supr para quitar</small></div>}
      <div ref={board} className="fx-skb__board" role="group" aria-label={label} style={{ height }}>
        {list.map((n) => (
          <div key={n.id} data-id={n.id} className="fx-obj fx-sk fx-skb__n" data-tone={n.tone ?? "warn"} tabIndex={0} role="group" aria-roledescription="nota arrastrable" aria-label={`Nota: ${n.text || "vacía"}`}
            style={{ left: n.x, top: n.y, width: W, minHeight: H, "--_t": `${n.tilt ?? 0}deg` } as CSSProperties} onKeyDown={(e) => key(e, n)} onFocus={(e) => e.target === e.currentTarget && front(n.id)}
            onPointerDown={(e) => (e.target as HTMLElement).tagName !== "TEXTAREA" && (e.target as HTMLElement).tagName !== "BUTTON" && down(e, n)} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
            <Grain /><i className="fx-sk__tape" aria-hidden />
            <button type="button" className="fx-sk__x" aria-label="Quitar nota" onClick={() => { set(list.filter((m) => m.id !== n.id)); setLive("Nota eliminada"); }}>×</button>
            <textarea className="fx-sk__ta" value={n.text} aria-label="Texto de la nota" placeholder="Escribe…" rows={4} onChange={(e) => patch(n.id, (m) => ({ ...m, text: e.target.value }))} onPointerDown={() => front(n.id)} />
          </div>
        ))}
        {!list.length && <p className="fx-skb__empty">Sin notas. Añade la primera.</p>}
      </div>
      <span className="fx-kb__sr" role="status" aria-live="polite" style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clipPath: "inset(50%)" }}>{live}</span>
    </div>
  );
}

/* ───────── IndexCard ───────── */
export function IndexCard({ title, tab, number, children, className }: { title: ReactNode; tab?: ReactNode; number?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <article className={cx("fx-obj fx-ic", className)}>
      {tab && <span className="fx-ic__tab">{tab}</span>}
      <div className="fx-ic__card"><Grain />
        <header><h3 className="fx-display">{title}</h3>{number != null && <span className="fx-tk__num">{number}</span>}</header>
        <div className="fx-ic__b">{children}</div>
      </div>
    </article>
  );
}

/* ───────── NotebookPage ───────── */
export function NotebookPage({ title, date, ruled = "lines", spiral = true, children, className }: {
  title?: ReactNode; date?: ReactNode; ruled?: "lines" | "grid" | "dots"; spiral?: boolean; children: ReactNode; className?: string;
}) {
  return (
    <article className={cx("fx-obj fx-nb", className)} data-ruled={ruled} data-spiral={spiral || undefined}>
      <div className="fx-nb__page"><Grain />
        {(title || date) && <header><h3 className="fx-display">{title}</h3>{date && <time>{date}</time>}</header>}
        <div className="fx-nb__b">{children}</div>
      </div>
      {spiral && <ul className="fx-nb__coil" aria-hidden>{Array.from({ length: 40 }, (_, i) => <li key={i} />)}</ul>}
    </article>
  );
}

/* ───────── Wristband ───────── */
export function Wristband({ label, holder, code, details, cut, defaultCut, onCutChange, cutLabel = "Cortar pulsera", tone, variant = "tyvek", className }: {
  label: string; holder?: string; code: string; details?: string; cut?: boolean; defaultCut?: boolean; onCutChange?: (c: boolean) => void; cutLabel?: string; tone?: ObjectTone; variant?: "tyvek" | "tela"; className?: string;
}) {
  const [c, setC] = useCtl(cut, defaultCut ?? false, onCutChange);
  const band = (
    <div className="fx-wb__band"><Grain />
      <div className="fx-wb__clasp"><QrMark value={code} size={34} /></div>
      <div className="fx-wb__txt"><b className="fx-display">{label}</b><span>{[holder, details].filter(Boolean).join(" · ")}</span><span className="fx-tk__num">{code}</span></div>
    </div>
  );
  return (
    <div className={cx("fx-obj fx-wb", className)} data-tone={tone} data-v={variant} data-cut={c || undefined}>
      <div className="fx-wb__half fx-wb__l" role="img" aria-label={`${label}, ${code}${c ? ", cortada" : ""}`}>{band}</div>
      <div className="fx-wb__half fx-wb__r" aria-hidden>{band}</div>
      <button type="button" className="fx-wb__btn" aria-pressed={c} onClick={() => setC(!c)}>{c ? "Pulsera cortada" : cutLabel}</button>
    </div>
  );
}

/* ───────── BusinessCard con giro 3D ───────── */
export function BusinessCard({ front, back, variant = "mate", flipped, defaultFlipped = false, onFlippedChange, tone, className }: {
  front: ReactNode; back: ReactNode; variant?: "mate" | "relieve"; flipped?: boolean; defaultFlipped?: boolean; onFlippedChange?: (f: boolean) => void; tone?: ObjectTone; className?: string;
}) {
  const [f, setF] = useCtl(flipped, defaultFlipped, onFlippedChange);
  return (
    <button type="button" className={cx("fx-obj fx-bc", className)} data-v={variant} data-tone={tone} data-flip={f || undefined} aria-pressed={f} aria-label="Tarjeta de visita. Pulsa para ver el otro lado" onClick={() => setF(!f)}>
      <span className="fx-bc__in">
        <span className="fx-bc__f" aria-hidden={f}><Grain />{front}</span>
        <span className="fx-bc__f fx-bc__b" aria-hidden={!f}><Grain />{back}</span>
      </span>
    </button>
  );
}

/* ───────── Voucher: cheque o bono con el importe en letra ───────── */
export function Voucher({ kind = "cheque", amount, payee, concept, issuer, number, date, place, signer, account, unit, tone, className }: {
  kind?: "cheque" | "bono"; amount: number; payee: string; concept?: string; issuer: string; number: string; date: string; place?: string; signer?: string; account?: string; unit?: [string, string]; tone?: ObjectTone; className?: string;
}) {
  const money = amount.toLocaleString("es-ES", { minimumFractionDigits: 2, maximumFractionDigits: 2 }), words = importeEnLetra(amount, unit);
  return (
    <article className={cx("fx-obj fx-vc", className)} data-v={kind} data-tone={tone} aria-label={`${kind === "bono" ? "Bono" : "Cheque"} ${number} por ${money}`}>
      <Grain /><i className="fx-vc__guil" aria-hidden />
      <header><b className="fx-display">{issuer}</b><span className="fx-tk__num">N.º {number}</span></header>
      <p className="fx-vc__to"><span>{kind === "bono" ? "Vale a favor de" : "Páguese a"}</span><b className="fx-hand">{payee}</b></p>
      <p className="fx-vc__w"><span>La cantidad de</span><i className="fx-hand">{words}</i></p>
      <div className="fx-vc__row">
        <p className="fx-vc__meta">{concept && <span>Concepto: {concept}</span>}<span>{place ? `${place}, ` : ""}{date}</span></p>
        <b className="fx-vc__amt fx-tk__num">{money}<em>{unit ? unit[1].slice(0, 3) : "EUR"}</em></b>
      </div>
      {signer && <p className="fx-vc__sig"><span className="fx-hand">{signer}</span><small>Firma autorizada</small></p>}
      <p className="fx-vc__micr" aria-hidden>{`| ${number.replace(/\D/g, "").padStart(6, "0")} | ${account ?? "2100 0418 45 0200051332"} : ${Math.round(amount * 100).toString().padStart(10, "0")}`}</p>
    </article>
  );
}
