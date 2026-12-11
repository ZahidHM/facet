import { useEffect, useId, useLayoutEffect, useRef, useState, type ComponentProps, type KeyboardEvent as RKey, type ReactElement, type ReactNode } from "react";
import { cx } from "../lib/cx";
import { useFloat } from "./float";
import { Button, type ButtonProps } from "./button";

/* ───────── utilidades internas ───────── */
const fold = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
const svg = (d: ReactNode, s = 14) => <svg width={s} height={s} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>{d}</svg>;
const IcCheck = () => svg(<path d="m3 8.5 3.2 3.2L13 4.5" />), IcX = (s = 12) => svg(<path d="m4 4 8 8M12 4l-8 8" />, s), IcChev = () => svg(<path d="m4 6 4 4 4-4" />);
function useCtl<T>(value: T | undefined, def: T, onChange?: (v: T) => void): [T, (v: T) => void] {
  const [own, setOwn] = useState(def);
  return [value !== undefined ? value : own, (n) => { if (value === undefined) setOwn(n); onChange?.(n); }];
}

/* ───────── Chip ───────── */
export type ChipProps = Omit<ComponentProps<"span">, "onChange"> & {
  icon?: ReactNode; /** Quitable: muestra la × */ onRemove?: () => void; removeLabel?: string;
  /** Seleccionable: el chip pasa a ser un botón con `aria-pressed` */ selected?: boolean; onSelectedChange?: (v: boolean) => void; disabled?: boolean;
};
/** Etiqueta compacta. Con `onRemove` se puede quitar; con `onSelectedChange` actúa como filtro on/off; ambos a la vez también. */
export function Chip({ icon, onRemove, removeLabel, selected, onSelectedChange, disabled, className, children, ...rest }: ChipProps) {
  const body = <>{icon && <span className="fx-chip__ic" aria-hidden>{icon}</span>}<span className="fx-chip__t">{children}</span></>;
  return (
    <span className={cx("fx-chip", className)} data-selected={selected || undefined} data-disabled={disabled || undefined} {...rest}>
      {onSelectedChange
        ? <button type="button" className="fx-chip__main" aria-pressed={!!selected} disabled={disabled} onClick={() => onSelectedChange(!selected)}>{body}</button>
        : <span className="fx-chip__main">{body}</span>}
      {onRemove && <button type="button" className="fx-chip__x" tabIndex={-1} disabled={disabled} aria-label={removeLabel ?? `Quitar ${typeof children === "string" ? children : ""}`.trim()} onClick={onRemove}>{IcX(10)}</button>}
    </span>
  );
}

/* ───────── Combobox / MultiSelect (núcleo compartido) ───────── */
export type Option = { value: string; label: string; hint?: ReactNode; icon?: ReactNode; disabled?: boolean };
type Opt = Option | string;
const toOpt = (o: Opt): Option => (typeof o === "string" ? { value: o, label: o } : o);
type Row = { k: "all" } | { k: "o"; o: Option } | { k: "new" };

type CoreProps = {
  /** Lista fija; se filtra sin acentos ni mayúsculas. */ options?: Opt[];
  /** Carga asíncrona: se llama (con debounce) al escribir; sustituye al filtro local. Recibe un `AbortSignal`. */ loadOptions?: (query: string, signal: AbortSignal) => Promise<Opt[]>;
  debounce?: number;
  /** Ofrece «Crear "texto"». Puede devolver la opción creada (o su valor); si no, se usa el texto. */ onCreate?: (text: string) => Opt | void;
  createLabel?: (text: string) => string; placeholder?: string; emptyText?: string; loadingText?: string; errorText?: string;
  id?: string; name?: string; disabled?: boolean; invalid?: boolean; className?: string; "aria-label"?: string;
};
type MultiProps = { max?: number; selectAll?: boolean | string };

function ComboCore(p: CoreProps & MultiProps & { multi: boolean; sel: string[]; setSel: (v: string[]) => void; clearable?: boolean }) {
  const { multi, sel, setSel, options = [], loadOptions, debounce = 250, onCreate, placeholder, disabled, max, selectAll } = p;
  const emptyText = p.emptyText ?? "Sin resultados", loadingText = p.loadingText ?? "Cargando…", errorText = p.errorText ?? "No se pudo cargar. Escribe para reintentar.";
  const uid = useId(), box = useRef<HTMLDivElement>(null), inp = useRef<HTMLInputElement>(null), known = useRef(new Map<string, Option>());
  const [open, setOpen] = useState(false), [q, setQ] = useState(""), [typing, setTyping] = useState(false), [act, setAct] = useState(0);
  const [remote, setRemote] = useState<Option[]>([]), [loading, setLoading] = useState(false), [err, setErr] = useState(false);
  const close = () => { setOpen(false); setTyping(false); setQ(""); };
  const f = useFloat({ open, anchor: box, onClose: close, matchWidth: true });

  useEffect(() => {
    if (!loadOptions || !open) return;
    const ac = new AbortController(); setLoading(true); setErr(false);
    const t = setTimeout(() => loadOptions(q, ac.signal).then((r) => { if (!ac.signal.aborted) { setRemote(r.map(toOpt)); setLoading(false); } }).catch(() => { if (!ac.signal.aborted) { setErr(true); setLoading(false); } }), q ? debounce : 0);
    return () => { ac.abort(); clearTimeout(t); };
  }, [q, open]); // eslint-disable-line react-hooks/exhaustive-deps

  const list = loadOptions ? remote : options.map(toOpt);
  list.forEach((o) => known.current.set(o.value, o));
  const fq = fold(q.trim()), starts = (o: Option) => (fold(o.label).startsWith(fq) ? 0 : 1);
  const shown = loadOptions || !fq ? list : list.filter((o) => fold(o.label).includes(fq) || (typeof o.hint === "string" && fold(o.hint).includes(fq))).sort((a, b) => starts(a) - starts(b));
  const full = multi && max != null && sel.length >= max;
  const ids = list.filter((o) => !o.disabled).map((o) => o.value), allOn = ids.length > 0 && ids.every((v) => sel.includes(v));
  const rows: Row[] = [];
  if (multi && selectAll && !fq && !loadOptions && ids.length) rows.push({ k: "all" });
  shown.forEach((o) => rows.push({ k: "o", o }));
  if (onCreate && q.trim() && !loading && !list.some((o) => fold(o.label) === fq)) rows.push({ k: "new" });
  const dis = (r: Row) => r.k === "o" && !!(r.o.disabled || (full && !sel.includes(r.o.value))) || (r.k === "all" && !!max);
  const label = (v: string) => known.current.get(v)?.label ?? v;

  useEffect(() => {
    if (!open) return;
    const s = !multi && !q ? rows.findIndex((r) => r.k === "o" && sel.includes(r.o.value)) : -1;
    setAct(s >= 0 ? s : Math.max(0, rows.findIndex((r) => !dis(r))));
  }, [open, q, rows.length]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (open) f.ref.current?.querySelector<HTMLElement>(`[data-i="${act}"]`)?.scrollIntoView({ block: "nearest" }); }, [open, act]); // eslint-disable-line react-hooks/exhaustive-deps

  const choose = (v: string) => {
    if (multi) { setSel(sel.includes(v) ? sel.filter((x) => x !== v) : full ? sel : [...sel, v]); setQ(""); }
    else { setSel([v]); close(); }
  };
  const pick = (i: number) => {
    const r = rows[i]; if (!r || dis(r)) return;
    if (r.k === "all") setSel(allOn ? sel.filter((v) => !ids.includes(v)) : [...new Set([...sel, ...ids])]);
    else if (r.k === "o") choose(r.o.value);
    else { const o = toOpt(onCreate!(q.trim()) ?? q.trim()); known.current.set(o.value, o); choose(o.value); }
  };
  const move = (from: number, d: number) => { const n = rows.length; for (let i = 1; i <= n; i++) { const j = (((from + d * i) % n) + n) % n; if (!dis(rows[j])) return j; } return from; };
  const onKey = (e: RKey<HTMLInputElement>) => {
    if (disabled || e.nativeEvent.isComposing) return;
    const k = e.key;
    if (k === "ArrowDown" || k === "ArrowUp") { e.preventDefault(); if (!open) setOpen(true); else if (rows.length) setAct((a) => move(a, k === "ArrowDown" ? 1 : -1)); }
    else if (k === "PageDown" || k === "PageUp") { if (open && rows.length) { e.preventDefault(); setAct((a) => Math.min(rows.length - 1, Math.max(0, a + (k === "PageDown" ? 8 : -8)))); } }
    else if (k === "Enter") { if (open && rows[act]) { e.preventDefault(); pick(act); } }
    else if (k === "Escape") { if (q || typing) { e.preventDefault(); setQ(""); setTyping(false); } }
    else if (k === "Backspace" && multi && !q && sel.length) setSel(sel.slice(0, -1));
  };

  const value = multi || typing ? q : sel[0] != null ? label(sel[0]) : "";
  const status = loading ? loadingText : err ? errorText : !rows.length ? emptyText : null;
  return (
    <>
      <div ref={box} className={cx("fx-cbx", multi && "fx-cbx--multi", p.className)} data-open={open || undefined} data-disabled={disabled || undefined} aria-invalid={p.invalid || undefined}
        onMouseDown={(e) => { if (e.target !== inp.current) e.preventDefault(); }}
        onClick={(e) => { if (disabled || (e.target as HTMLElement).closest("button")) return; inp.current?.focus(); setOpen(true); }}>
        {multi && sel.map((v) => <Chip key={v} disabled={disabled} onRemove={() => { setSel(sel.filter((x) => x !== v)); inp.current?.focus(); }} removeLabel={`Quitar ${label(v)}`}>{label(v)}</Chip>)}
        <input ref={inp} id={p.id} className="fx-cbx__in" role="combobox" aria-expanded={open} aria-controls={`${uid}-l`} aria-autocomplete="list" aria-haspopup="listbox" aria-label={p["aria-label"]} aria-invalid={p.invalid || undefined}
          aria-activedescendant={open && rows[act] ? `${uid}-${act}` : undefined} autoComplete="off" spellCheck={false} disabled={disabled}
          placeholder={multi && sel.length ? undefined : placeholder} value={value}
          onChange={(e) => { setQ(e.target.value); setTyping(true); setOpen(true); }} onFocus={(e) => { if (!multi) e.currentTarget.select(); }} onBlur={close} onKeyDown={onKey} />
        {loading && <span className="fx-spin fx-cbx__spin" aria-hidden />}
        {!multi && p.clearable !== false && sel.length > 0 && !disabled && <button type="button" tabIndex={-1} className="fx-cbx__btn" aria-label="Borrar selección" onClick={() => { setSel([]); setQ(""); inp.current?.focus(); }}>{IcX()}</button>}
        <button type="button" tabIndex={-1} className="fx-cbx__btn fx-cbx__chev" disabled={disabled} aria-label={open ? "Cerrar lista" : "Abrir lista"} onClick={() => { if (open) close(); else { inp.current?.focus(); setOpen(true); } }}>{IcChev()}</button>
      </div>
      {p.name && sel.length === 0 && <input type="hidden" name={p.name} value="" />}
      {p.name && sel.map((v) => <input key={v} type="hidden" name={p.name} value={v} />)}
      <div ref={f.ref} popover="manual" className="fx-pop fx-cbx__pop" style={f.style} onMouseDown={(e) => e.preventDefault()}>
        {open && <>
          {rows.length > 0 && (
            <div id={`${uid}-l`} role="listbox" aria-multiselectable={multi || undefined} aria-label={p["aria-label"]}>
              {rows.map((r, i) => {
                const on = r.k === "all" ? allOn : r.k === "o" && sel.includes(r.o.value), d = dis(r);
                return (
                  <div key={r.k === "o" ? r.o.value : r.k} id={`${uid}-${i}`} data-i={i} role="option" aria-selected={on} aria-disabled={d || undefined} data-active={i === act || undefined}
                    className={cx("fx-pop__item fx-cbx__opt", r.k === "all" && "fx-cbx__all", r.k === "new" && "fx-cbx__new")} onPointerMove={() => i !== act && setAct(i)} onClick={() => pick(i)}>
                    {multi && r.k !== "new" && <span className="fx-cbx__box" data-on={on || undefined} aria-hidden>{on && IcCheck()}</span>}
                    {r.k === "o" && r.o.icon && <span className="fx-cbx__ic" aria-hidden>{r.o.icon}</span>}
                    <span className="fx-cbx__lbl">{r.k === "all" ? (typeof selectAll === "string" ? selectAll : allOn ? "Quitar todo" : "Seleccionar todo") : r.k === "new" ? (p.createLabel ?? ((t) => `Crear «${t}»`))(q.trim()) : r.o.label}</span>
                    {r.k === "o" && r.o.hint != null && <span className="fx-cbx__hint">{r.o.hint}</span>}
                    {!multi && on && <span className="fx-cbx__ok">{IcCheck()}</span>}
                  </div>
                );
              })}
            </div>
          )}
          {(status || (multi && max != null)) && <div className="fx-cbx__status" role="status">{status ?? `${sel.length} de ${max} seleccionados`}</div>}
        </>}
      </div>
    </>
  );
}

export type ComboboxProps = CoreProps & { value?: string | null; defaultValue?: string | null; onChange?: (value: string | null) => void; clearable?: boolean };
/**
 * Autocompletado de una sola opción. Filtra sin acentos; teclado: ↑↓ (PgUp/PgDn), Intro, Esc, Tab.
 * `loadOptions` para resultados asíncronos (estado «Cargando…» y vacío), `onCreate` para ofrecer «Crear "…"». Controlado con `value`/`onChange`.
 */
export function Combobox({ value, defaultValue, onChange, clearable, ...p }: ComboboxProps) {
  const [v, set] = useCtl<string | null>(value, defaultValue ?? null, onChange);
  return <ComboCore {...p} multi={false} clearable={clearable} sel={v == null ? [] : [v]} setSel={(a) => set(a[0] ?? null)} />;
}

export type MultiSelectProps = CoreProps & MultiProps & { value?: string[]; defaultValue?: string[]; onChange?: (value: string[]) => void };
/** Selección múltiple con chips quitables (Backspace quita el último), «Seleccionar todo» (`selectAll`) y límite (`max`). */
export function MultiSelect({ value, defaultValue, onChange, ...p }: MultiSelectProps) {
  const [v, set] = useCtl<string[]>(value, defaultValue ?? [], onChange);
  return <ComboCore {...p} multi sel={v} setSel={set} />;
}

/* ───────── NumberInput ───────── */
export type NumberInputProps = {
  value?: number | null; defaultValue?: number | null; onChange?: (value: number | null) => void; min?: number; max?: number; step?: number;
  /** Paso con Shift o RePág/AvPág (por defecto 10 × step). */ largeStep?: number; /** Decimales (por defecto, los de `step`). */ precision?: number;
  locale?: string; /** Opciones de `Intl.NumberFormat`: moneda, porcentaje, unidades… */ format?: Intl.NumberFormatOptions;
  /** Cambia el valor con la rueda mientras el campo tiene el foco. */ wheel?: boolean; hideControls?: boolean;
  placeholder?: string; id?: string; name?: string; disabled?: boolean; readOnly?: boolean; invalid?: boolean; className?: string; "aria-label"?: string;
};
const decs = (n: number) => { const s = String(n); return s.includes("e-") ? +s.split("e-")[1] : (s.split(".")[1] ?? "").length; };
/** Campo numérico con − / +, flechas, mantener pulsado (con aceleración), min/max y formato localizado con Intl. */
export function NumberInput({ value, defaultValue, onChange, min, max, step = 1, largeStep, precision, locale = "es", format, wheel, hideControls, placeholder, id, name, disabled, readOnly, invalid, className, ...rest }: NumberInputProps) {
  const prec = precision ?? Math.max(decs(step), min != null ? decs(min) : 0);
  const pct = format?.style === "percent";
  const [v, set] = useCtl<number | null>(value, defaultValue ?? null, onChange);
  const [draft, setDraft] = useState<string | null>(null), cur = useRef(v), inp = useRef<HTMLInputElement>(null), timers = useRef<{ t?: number; i?: number }>({});
  cur.current = v;
  const clamp = (n: number) => Number(Math.min(max ?? Infinity, Math.max(min ?? -Infinity, n)).toFixed(prec + (pct ? 2 : 0)));
  const nf = new Intl.NumberFormat(locale, { minimumFractionDigits: prec, maximumFractionDigits: prec, ...format });
  const text = v == null ? "" : nf.format(v);
  const raw = (n: number) => new Intl.NumberFormat(locale, { useGrouping: false, maximumFractionDigits: 20 }).format(pct ? Number((n * 100).toPrecision(12)) : n);
  const parse = (s: string): number | null | undefined => {
    if (!s.trim()) return null;
    const parts = new Intl.NumberFormat(locale).formatToParts(11111.1), g = parts.find((x) => x.type === "group")?.value, d = parts.find((x) => x.type === "decimal")?.value ?? ".";
    let t = s.replace(/[\s  ]/g, "");
    const dots = t.split(".").length - 1;
    if (d === "," && g === "." && !t.includes(",") && dots === 1 && t.split(".")[1].length !== 3) t = t.replace(".", ","); // «1.5» como decimal
    if (g) t = t.split(g).join("");
    const n = Number(t.replace(d, ".").replace(/[^\d.+-]/g, ""));
    return Number.isNaN(n) ? undefined : pct ? n / 100 : n;
  };
  const commit = (n: number | null) => { const c = n == null ? null : clamp(n); cur.current = c; if (c !== v) set(c); return c; };
  const by = (dir: 1 | -1, mult = 1) => { if (disabled || readOnly) return; const c = cur.current ?? 0; commit(Number((c + dir * step * mult).toFixed(prec + 2))); if (draft != null) setDraft(null); };
  const stop = () => { clearTimeout(timers.current.t); clearInterval(timers.current.i); };
  const hold = (dir: 1 | -1) => (e: React.PointerEvent) => {
    if (e.button !== 0) return; e.preventDefault(); inp.current?.focus(); by(dir); stop();
    let n = 0; timers.current.t = window.setTimeout(() => { timers.current.i = window.setInterval(() => by(dir, ++n > 12 ? 5 : 1), 70); }, 400);
  };
  useEffect(() => stop, []);
  useEffect(() => {
    const el = inp.current; if (!wheel || !el) return;
    const w = (e: WheelEvent) => { if (document.activeElement !== el) return; e.preventDefault(); by(e.deltaY < 0 ? 1 : -1); };
    el.addEventListener("wheel", w, { passive: false }); return () => el.removeEventListener("wheel", w);
  });
  const done = () => { if (draft == null) return; const n = parse(draft); if (n !== undefined) commit(n); setDraft(null); };
  const onKey = (e: RKey<HTMLInputElement>) => {
    const big = largeStep ?? step * 10;
    if (e.key === "ArrowUp" || e.key === "ArrowDown") { e.preventDefault(); if (draft != null) { const n = parse(draft); if (n !== undefined) cur.current = n == null ? null : clamp(n); } by(e.key === "ArrowUp" ? 1 : -1, e.shiftKey ? big / step : 1); }
    else if (e.key === "PageUp" || e.key === "PageDown") { e.preventDefault(); by(e.key === "PageUp" ? 1 : -1, big / step); }
    else if (e.key === "Home" && min != null && e.ctrlKey) { e.preventDefault(); commit(min); }
    else if (e.key === "End" && max != null && e.ctrlKey) { e.preventDefault(); commit(max); }
    else if (e.key === "Enter") done();
  };
  const atMin = v != null && min != null && v <= min, atMax = v != null && max != null && v >= max;
  return (
    <div className={cx("fx-num", className)} data-disabled={disabled || undefined} aria-invalid={invalid || undefined}>
      {!hideControls && <button type="button" tabIndex={-1} className="fx-num__b" aria-label="Disminuir" disabled={disabled || readOnly || atMin} onPointerDown={hold(-1)} onPointerUp={stop} onPointerLeave={stop} onPointerCancel={stop}>{svg(<path d="M3.5 8h9" />, 16)}</button>}
      <input ref={inp} id={id} className="fx-num__in" role="spinbutton" inputMode="decimal" autoComplete="off" disabled={disabled} readOnly={readOnly} placeholder={placeholder} aria-label={rest["aria-label"]} aria-invalid={invalid || undefined}
        aria-valuenow={v ?? undefined} aria-valuemin={min} aria-valuemax={max} aria-valuetext={v == null ? undefined : text}
        value={draft ?? text} onFocus={(e) => { if (v != null) setDraft(raw(v)); e.currentTarget.select(); }} onBlur={done} onKeyDown={onKey}
        onChange={(e) => { if (/^[-+]?[\d.,\s  ']*$/.test(e.target.value)) setDraft(e.target.value); }} />
      {!hideControls && <button type="button" tabIndex={-1} className="fx-num__b" aria-label="Aumentar" disabled={disabled || readOnly || atMax} onPointerDown={hold(1)} onPointerUp={stop} onPointerLeave={stop} onPointerCancel={stop}>{svg(<path d="M3.5 8h9M8 3.5v9" />, 16)}</button>}
      {name && <input type="hidden" name={name} value={v ?? ""} />}
    </div>
  );
}

/* ───────── Rating ───────── */
export type RatingProps = {
  value?: number; defaultValue?: number; onChange?: (value: number) => void; max?: number; allowHalf?: boolean; readOnly?: boolean; disabled?: boolean;
  /** Pulsar la valoración actual la pone a 0. Por defecto sí. */ clearable?: boolean; size?: "sm" | "md" | "lg"; id?: string; name?: string; className?: string; "aria-label"?: string;
};
const STAR = "M8 1.6l1.9 4 4.4.5-3.3 3 .9 4.4L8 11.3l-3.9 2.2.9-4.4-3.3-3 4.4-.5z";
/** Valoración con estrellas. `allowHalf` para medias; teclado: ←→/↑↓ cambian, Inicio pone 0, Fin el máximo. `readOnly` solo muestra. */
export function Rating({ value, defaultValue = 0, onChange, max = 5, allowHalf, readOnly, disabled, clearable = true, size = "md", id, name, className, ...rest }: RatingProps) {
  const [v, set] = useCtl<number>(value, defaultValue, onChange), [hover, setHover] = useState<number | null>(null);
  const step = allowHalf ? 0.5 : 1, disp = hover ?? v, txt = `${v.toLocaleString("es")} de ${max}`, label = rest["aria-label"] ?? "Valoración";
  const from = (e: { clientX: number; target: EventTarget }) => {
    const s = (e.target as HTMLElement).closest<HTMLElement>("[data-i]"); if (!s) return null;
    const r = s.getBoundingClientRect(); return +s.dataset.i! + (allowHalf && e.clientX - r.left < r.width / 2 ? 0.5 : 1);
  };
  const stars = Array.from({ length: max }, (_, i) => (
    <span key={i} data-i={i} className="fx-rate__s" style={{ "--p": `${Math.min(1, Math.max(0, disp - i)) * 100}%` } as React.CSSProperties}>
      {svg(<path d={STAR} />, 100)}<span className="fx-rate__f">{svg(<path d={STAR} />, 100)}</span>
    </span>
  ));
  if (readOnly) return <span id={id} role="img" aria-label={`${label}: ${txt}`} className={cx("fx-rate", `fx-rate--${size}`, className)}>{stars}</span>;
  const onKey = (e: RKey) => {
    const k = e.key, d = k === "ArrowRight" || k === "ArrowUp" ? 1 : k === "ArrowLeft" || k === "ArrowDown" ? -1 : 0;
    if (d) { e.preventDefault(); set(Math.min(max, Math.max(0, v + d * step))); } else if (k === "Home") { e.preventDefault(); set(0); } else if (k === "End") { e.preventDefault(); set(max); }
  };
  return (
    <>
      <span id={id} role="slider" tabIndex={disabled ? -1 : 0} aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={v} aria-valuetext={txt} aria-disabled={disabled || undefined}
        className={cx("fx-rate fx-rate--edit", `fx-rate--${size}`, className)} data-disabled={disabled || undefined} onKeyDown={disabled ? undefined : onKey}
        onPointerMove={(e) => { if (!disabled && e.pointerType === "mouse") setHover(from(e)); }} onPointerLeave={() => setHover(null)}
        onClick={(e) => { if (disabled) return; const n = from(e); if (n != null) set(clearable && n === v ? 0 : n); }}>{stars}</span>
      {name && <input type="hidden" name={name} value={v} />}
    </>
  );
}

/* ───────── ToggleGroup ───────── */
export type ToggleItem = { value: string; label?: ReactNode; icon?: ReactNode; disabled?: boolean; "aria-label"?: string };
type TGBase = { items: ToggleItem[]; size?: "sm" | "md"; block?: boolean; disabled?: boolean; id?: string; className?: string; "aria-label"?: string; "aria-labelledby"?: string };
export type ToggleGroupSingle = TGBase & { type?: "single"; value?: string | null; defaultValue?: string | null; onChange?: (value: string | null) => void; /** Permite volver a pulsar para quedarse sin selección. */ deselectable?: boolean };
export type ToggleGroupMultiple = TGBase & { type: "multiple"; value?: string[]; defaultValue?: string[]; onChange?: (value: string[]) => void };
const arr = (v: string | string[] | null | undefined) => (v == null ? [] : Array.isArray(v) ? v : [v]);
/**
 * Botones segmentados. `single` es un grupo radio (flechas mueven y seleccionan, foco itinerante); `multiple` es un grupo de botones
 * `aria-pressed` (flechas mueven el foco, Espacio/Intro alternan).
 */
export function ToggleGroup(p: ToggleGroupSingle): ReactElement;
export function ToggleGroup(p: ToggleGroupMultiple): ReactElement;
export function ToggleGroup(p: ToggleGroupSingle | ToggleGroupMultiple): ReactElement {
  const multi = p.type === "multiple", { items, size = "md", block, disabled } = p;
  const [own, setOwn] = useState(arr(p.defaultValue)), cur = p.value !== undefined ? arr(p.value) : own;
  const set = (a: string[]) => { if (p.value === undefined) setOwn(a); if (p.type === "multiple") p.onChange?.(a); else p.onChange?.(a[0] ?? null); };
  const refs = useRef<(HTMLButtonElement | null)[]>([]), ok = (i: number) => !items[i]?.disabled && !disabled;
  const first = Math.max(0, items.findIndex((it, i) => ok(i) && cur.includes(it.value))), [tab, setTab] = useState(first);
  const tabbable = ok(tab) ? tab : Math.max(0, items.findIndex((_, i) => ok(i)));
  const toggle = (v: string) => {
    if (multi) set(cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v]);
    else if (!cur.includes(v)) set([v]); else if ((p as ToggleGroupSingle).deselectable) set([]);
  };
  const onKey = (e: RKey) => {
    const k = e.key, d = k === "ArrowRight" || k === "ArrowDown" ? 1 : k === "ArrowLeft" || k === "ArrowUp" ? -1 : 0, n = items.length;
    let to = -1;
    if (d) for (let s = 1; s <= n; s++) { const j = (((tabbable + d * s) % n) + n) % n; if (ok(j)) { to = j; break; } }
    else if (k === "Home") to = items.findIndex((_, i) => ok(i)); else if (k === "End") to = n - 1 - [...items].reverse().findIndex((_, i) => ok(n - 1 - i));
    if (to < 0) return; e.preventDefault(); setTab(to); refs.current[to]?.focus(); if (!multi) toggle(items[to].value);
  };
  return (
    <div id={p.id} role={multi ? "group" : "radiogroup"} aria-label={p["aria-label"]} aria-labelledby={p["aria-labelledby"]} className={cx("fx-tg", `fx-tg--${size}`, block && "fx-tg--block", p.className)} onKeyDown={onKey}>
      {items.map((it, i) => {
        const on = cur.includes(it.value);
        return (
          <button key={it.value} ref={(el) => { refs.current[i] = el; }} type="button" role={multi ? undefined : "radio"} aria-checked={multi ? undefined : on} aria-pressed={multi ? on : undefined} aria-label={it["aria-label"]}
            tabIndex={i === tabbable ? 0 : -1} disabled={!ok(i)} className="fx-tg__i" data-on={on || undefined} onFocus={() => setTab(i)} onClick={() => toggle(it.value)}>
            {it.icon && <span className="fx-tg__ic" aria-hidden>{it.icon}</span>}{it.label}
          </button>
        );
      })}
    </div>
  );
}

/* ───────── CopyButton ───────── */
async function copyText(t: string) {
  try { await navigator.clipboard.writeText(t); return true; } catch { /* sin API o sin permiso: plan B */ }
  const ta = document.createElement("textarea"); ta.value = t; ta.setAttribute("readonly", ""); ta.style.cssText = "position:fixed;top:0;left:0;opacity:0";
  document.body.appendChild(ta); ta.select(); let ok = false; try { ok = document.execCommand("copy"); } catch { /* nada */ } ta.remove(); return ok;
}
export type CopyButtonProps = Omit<ButtonProps, "onClick" | "children" | "value"> & {
  /** Texto a copiar, o función que lo devuelve en el momento del clic. */ value: string | (() => string);
  /** Etiqueta; `null` para un botón solo icono. */ children?: ReactNode; copiedLabel?: string; failedLabel?: string; timeout?: number; onCopy?: (ok: boolean) => void;
};
/** Copia al portapapeles con «Copiado» (anunciado a lectores de pantalla). Si no hay Clipboard API usa `execCommand`; si tampoco, avisa del fallo. */
export function CopyButton({ value, children = "Copiar", copiedLabel = "Copiado", failedLabel = "No se pudo copiar", timeout = 1800, onCopy, variant = "outline", size, className, ...rest }: CopyButtonProps) {
  const [st, setSt] = useState<"idle" | "ok" | "err">("idle"), t = useRef<number>(undefined);
  useEffect(() => () => clearTimeout(t.current), []);
  const go = async () => { const ok = await copyText(typeof value === "function" ? value() : value); setSt(ok ? "ok" : "err"); onCopy?.(ok); clearTimeout(t.current); t.current = window.setTimeout(() => setSt("idle"), timeout); };
  const lbl = st === "ok" ? copiedLabel : st === "err" ? failedLabel : children, icon = children == null;
  return (
    <Button variant={variant} size={icon ? "icon" : size} className={cx("fx-copy", className)} data-state={st} aria-label={icon ? String(st === "idle" ? "Copiar" : lbl) : undefined} onClick={go} {...rest}>
      <span className="fx-copy__ic" aria-hidden>{st === "ok" ? svg(<path d="m3 8.5 3.2 3.2L13 4.5" />, 16) : st === "err" ? svg(<path d="M8 4v5M8 12h.01" />, 16) : svg(<><rect x="5.5" y="5.5" width="8" height="8" rx="1.8" /><path d="M10.5 5.5v-1A1.8 1.8 0 0 0 8.7 2.7H4.5a1.8 1.8 0 0 0-1.8 1.8v4.2a1.8 1.8 0 0 0 1.8 1.8h1" /></>, 16)}</span>
      {!icon && <span className="fx-copy__l"><span data-on={st === "idle" || undefined}>{children}</span><span data-on={st !== "idle" || undefined}>{st === "err" ? failedLabel : copiedLabel}</span></span>}
      <span className="fx-sr" role="status">{st === "idle" ? "" : lbl}</span>
    </Button>
  );
}

/* ───────── ColorPicker ───────── */
const hex = (s: string) => { let t = s.trim().replace(/^#/, ""); if (/^[\da-f]{3}$/i.test(t)) t = [...t].map((c) => c + c).join(""); return /^[\da-f]{6}$/i.test(t) ? `#${t.toLowerCase()}` : null; };
const PALETTE = ["#ef4444", "#f97316", "#f59e0b", "#eab308", "#84cc16", "#22c55e", "#10b981", "#14b8a6", "#06b6d4", "#0ea5e9", "#3b82f6", "#6366f1", "#8b5cf6", "#a855f7", "#d946ef", "#ec4899", "#f43f5e", "#78716c", "#475569", "#0f172a", "#e2e8f0", "#ffffff"];
export type ColorPickerProps = {
  value?: string; defaultValue?: string; onChange?: (hex: string) => void; /** Paleta propia (hex). */ swatches?: string[]; /** Muestra el selector nativo del sistema («Personalizado»). Por defecto sí. */ custom?: boolean;
  id?: string; name?: string; disabled?: boolean; invalid?: boolean; className?: string; "aria-label"?: string;
};
/** Campo de color: muestra + hex editable; el panel trae una paleta (flechas para moverte) y el selector nativo. El valor siempre es `#rrggbb`. */
export function ColorPicker({ value, defaultValue = "#3b82f6", onChange, swatches = PALETTE, custom = true, id, name, disabled, invalid, className, ...rest }: ColorPickerProps) {
  const [v, set] = useCtl<string>(value, hex(defaultValue) ?? "#000000", onChange), [open, setOpen] = useState(false), [draft, setDraft] = useState<string | null>(null);
  const box = useRef<HTMLDivElement>(null), btn = useRef<HTMLButtonElement>(null), grid = useRef<HTMLDivElement>(null), uid = useId();
  const close = () => { setOpen(false); btn.current?.focus({ preventScroll: true }); };
  const f = useFloat({ open, anchor: box, onClose: close, matchWidth: true });
  const list = swatches.map((s) => hex(s)).filter((s): s is string => !!s), cols = 8, sel = Math.max(0, list.indexOf(v));
  useLayoutEffect(() => { if (open) grid.current?.querySelector<HTMLElement>("[tabindex='0']")?.focus({ preventScroll: true }); }, [open]);
  const commit = (s: string) => { const h = hex(s); if (h) set(h); return !!h; };
  const key = (e: RKey) => {
    const k = e.key, d = k === "ArrowRight" ? 1 : k === "ArrowLeft" ? -1 : k === "ArrowDown" ? cols : k === "ArrowUp" ? -cols : 0;
    const items = [...(grid.current?.querySelectorAll<HTMLElement>("[role=radio]") ?? [])], i = items.indexOf(document.activeElement as HTMLElement);
    if (d) { e.preventDefault(); const j = Math.min(items.length - 1, Math.max(0, i + d)); items[j]?.focus(); }
    else if (k === "Home" || k === "End") { e.preventDefault(); items[k === "Home" ? 0 : items.length - 1]?.focus(); }
  };
  return (
    <>
      <div ref={box} className={cx("fx-cbx fx-color", className)} data-open={open || undefined} data-disabled={disabled || undefined} aria-invalid={invalid || undefined}>
        <button ref={btn} type="button" className="fx-color__sw" style={{ background: v }} disabled={disabled} aria-label="Elegir color" aria-haspopup="dialog" aria-expanded={open} aria-controls={`${uid}-p`} onClick={() => setOpen((o) => !o)} />
        <input id={id} className="fx-cbx__in fx-color__hex" disabled={disabled} spellCheck={false} autoComplete="off" maxLength={7} aria-label={rest["aria-label"] ?? "Valor hexadecimal"} aria-invalid={invalid || (draft != null && !hex(draft)) || undefined}
          value={draft ?? v} onFocus={(e) => e.currentTarget.select()} onChange={(e) => { setDraft(e.target.value); if (/^#?[\da-f]{6}$/i.test(e.target.value)) commit(e.target.value); }}
          onBlur={() => { if (draft != null) { commit(draft); setDraft(null); } }} onKeyDown={(e) => { if (e.key === "Enter") { commit(draft ?? v); setDraft(null); } }} />
      </div>
      {name && <input type="hidden" name={name} value={v} />}
      <div ref={f.ref} popover="manual" id={`${uid}-p`} role="dialog" aria-label="Elegir color" className="fx-pop fx-color__pop" style={f.style}>
        {open && <>
          <div ref={grid} role="radiogroup" aria-label="Paleta" className="fx-color__grid" onKeyDown={key}>
            {list.map((c, i) => <button key={c} type="button" role="radio" aria-checked={c === v} aria-label={c} tabIndex={i === sel ? 0 : -1} className="fx-color__s" style={{ background: c }} onClick={() => { set(c); setDraft(null); }} />)}
          </div>
          {custom && <label className="fx-color__custom"><input type="color" value={v} onChange={(e) => { set(e.target.value); setDraft(null); }} /><span>Personalizado</span></label>}
        </>}
      </div>
    </>
  );
}
