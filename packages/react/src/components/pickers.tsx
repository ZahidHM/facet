import { useEffect, useMemo, useRef, useState, type ComponentProps, type DragEvent, type FocusEvent, type KeyboardEvent, type ReactNode, type Ref } from "react";
import { cx } from "../lib/cx";
import { useFloat } from "./float";
import { Calendar, type DateRange } from "./calendar";

const pad = (n: number, l = 2) => String(n).padStart(l, "0");
const fmt = (d: Date | null | undefined) => (d ? `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${pad(d.getFullYear(), 4)}` : "");
const iso = (d: Date | null | undefined) => (d ? `${pad(d.getFullYear(), 4)}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}` : "");
const dayN = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
/** Máscara dd/mm/aaaa: solo dígitos; las barras aparecen al teclear (sin escribirlas tú). */
const maskDate = (s: string) => { const d = s.replace(/\D/g, "").slice(0, 8); return d.length > 4 ? `${d.slice(0, 2)}/${d.slice(2, 4)}/${d.slice(4)}` : d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d; };
const parseDate = (s: string) => {
  if (s.length !== 10) return null;
  const [d, m, y] = s.split("/").map(Number), r = new Date(y, m - 1, d);
  if (y < 1000) return null;
  return r.getFullYear() === y && r.getMonth() === m - 1 && r.getDate() === d ? r : null;
};
function useCtl<T>(v: T | undefined, d: T, on?: (x: T) => void): [T, (x: T) => void] {
  const [own, set] = useState(d);
  return [v !== undefined ? v : own, (x) => { set(x); on?.(x); }];
}
const IcoCal = () => <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="4.5" width="14" height="12.5" rx="2.5" /><path d="M3 8.5h14M7 2.8v3.4M13 2.8v3.4" /></svg>;
const IcoClock = () => <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="10" cy="10" r="7.2" /><path d="M10 5.8V10l2.8 1.8" /></svg>;

/** Popover de los selectores: abre junto al campo, devuelve el foco al cerrar (salvo que el usuario haya hecho clic en otro sitio). */
function usePop(focusSel: string[]) {
  const [open, setOpen] = useState(false), anchor = useRef<HTMLDivElement>(null), input = useRef<HTMLInputElement>(null);
  // Esc con la rejilla de meses/años abierta vuelve a los días en vez de cerrar el popover.
  const f = useFloat({ open, anchor, onClose: (e) => { const c = e?.type === "keydown" && anchor.current?.parentElement?.querySelector<HTMLElement>('.fx-cal[data-level="months"], .fx-cal[data-level="years"]'); if (c) return c.dispatchEvent(new Event("fx-cal-back")); close(); } });
  const close = (focus = true) => {
    setOpen(false);
    if (focus) setTimeout(() => { const a = document.activeElement; if (!a || a === document.body || f.ref.current?.contains(a)) input.current?.focus(); }, 0);
  };
  useEffect(() => {
    if (!open) return;
    const id = requestAnimationFrame(() => { const p = f.ref.current; for (const s of focusSel) { const el = p?.querySelector<HTMLElement>(s); if (el) return el.focus(); } });
    return () => cancelAnimationFrame(id);
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps
  return { open, setOpen, anchor, input, f, close };
}
/** onBlur solo cuando el foco sale del widget entero (campo + popover), no al saltar del campo al calendario. */
const leave = (cb?: (e: any) => void) => (e: FocusEvent<HTMLElement>) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) cb?.(e); };

/* ───────────── Fechas ───────────── */
type DateInputProps = Omit<ComponentProps<"input">, "value" | "onChange" | "type"> & { value: Date | null; onCommit: (d: Date | null) => void; ok: (d: Date) => boolean };
/** Campo de texto con máscara: solo confirma una fecha válida y permitida; al salir, si quedó a medias, vuelve al último valor bueno. */
function DateInput({ value, onCommit, ok, onBlur, ...rest }: DateInputProps & { inputRef?: Ref<HTMLInputElement> }) {
  const { inputRef, ...p } = rest as any;
  const [txt, setTxt] = useState(fmt(value)), t = value ? value.getTime() : null;
  useEffect(() => setTxt(fmt(value)), [t]); // eslint-disable-line react-hooks/exhaustive-deps
  const bad = txt.length === 10 && !(parseDate(txt) && ok(parseDate(txt)!));
  return (
    <input {...p} ref={inputRef} className="fx-dp__in" type="text" inputMode="numeric" autoComplete="off" spellCheck={false} maxLength={10} value={txt}
      aria-invalid={bad || p["aria-invalid"] || undefined}
      onChange={(e) => {
        const m = maskDate(e.target.value); setTxt(m);
        if (!m) return onCommit(null);
        const d = m.length === 10 ? parseDate(m) : null;
        if (d && ok(d)) onCommit(d);
      }}
      onBlur={() => setTxt(fmt(value))} />
  );
}
type DateCommon = Omit<ComponentProps<"input">, "value" | "defaultValue" | "onChange" | "type" | "min" | "max"> & {
  min?: Date; max?: Date; disabledDate?: (d: Date) => boolean; locale?: string; invalid?: boolean;
};
const allow = (min?: Date, max?: Date, off?: (d: Date) => boolean) => (d: Date) => !(min && dayN(d) < dayN(min)) && !(max && dayN(d) > dayN(max)) && !off?.(d);
/**
 * Selector de fecha: campo con máscara dd/mm/aaaa (se puede teclear sin tocar el ratón) + calendario en popover.
 * `min`/`max`/`disabledDate` bloquean días tanto en el calendario como al teclear. ↓ o el icono abren el calendario.
 * Controlado (`value`) o no (`defaultValue`). Con `name` envía la fecha ISO (aaaa-mm-dd) en un input oculto.
 */
export function DatePicker({ value, defaultValue, onChange, min, max, disabledDate, locale = "es", invalid, className, name, disabled, onBlur, placeholder = "dd/mm/aaaa", ...rest }:
  DateCommon & { value?: Date | null; defaultValue?: Date | null; onChange?: (d: Date | null) => void }) {
  const [val, set] = useCtl<Date | null>(value, defaultValue ?? null, onChange), ok = allow(min, max, disabledDate), pop = usePop([".fx-cal__d.is-sel", ".fx-cal__d.is-today:not(:disabled)", ".fx-cal__d:not(:disabled)"]);
  return (
    <div className={cx("fx-dp", className)} onBlur={leave(onBlur)}>
      <div ref={pop.anchor} className="fx-dp__field" data-invalid={invalid || rest["aria-invalid"] ? "" : undefined} data-disabled={disabled ? "" : undefined}>
        <DateInput {...rest} inputRef={pop.input} value={val} onCommit={set} ok={ok} disabled={disabled} placeholder={placeholder} aria-haspopup="dialog" aria-expanded={pop.open}
          onKeyDown={(e) => { if (e.key === "ArrowDown") { e.preventDefault(); pop.setOpen(true); } }} />
        <button type="button" className="fx-dp__btn" disabled={disabled} aria-label="Abrir calendario" aria-haspopup="dialog" aria-expanded={pop.open} onClick={() => (pop.open ? pop.close() : pop.setOpen(true))}><IcoCal /></button>
      </div>
      {name && <input type="hidden" name={name} value={iso(val)} />}
      <div ref={pop.f.ref} popover="manual" role="dialog" aria-label="Elegir fecha" className="fx-pop fx-dp__pop" style={pop.f.style}>
        {pop.open && <Calendar value={val} locale={locale} disabled={(d) => !ok(d)} onChange={(d: Date) => { set(d); pop.close(); }} />}
      </div>
    </div>
  );
}

const today = () => new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate());
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
export type DatePreset = { label: string; range: () => DateRange };
export const defaultPresets: DatePreset[] = [
  { label: "Hoy", range: () => ({ from: today(), to: today() }) },
  { label: "Últimos 7 días", range: () => ({ from: addDays(today(), -6), to: today() }) },
  { label: "Últimos 30 días", range: () => ({ from: addDays(today(), -29), to: today() }) },
  { label: "Este mes", range: () => ({ from: new Date(today().getFullYear(), today().getMonth(), 1), to: new Date(today().getFullYear(), today().getMonth() + 1, 0) }) },
];
/**
 * Rango de fechas: dos campos con máscara (desde / hasta) + calendario con atajos «Hoy / 7 días / Este mes».
 * Un clic fija el inicio y el segundo cierra el rango. `value` es `{ from, to }` (el mismo `DateRange` de Calendar).
 * `presets={false}` oculta los atajos; pásale los tuyos como `{ label, range }`.
 */
export function DateRangePicker({ value, defaultValue, onChange, min, max, disabledDate, locale = "es", invalid, className, name, disabled, onBlur, presets = defaultPresets, placeholder = "dd/mm/aaaa", ...rest }:
  DateCommon & { value?: DateRange; defaultValue?: DateRange; onChange?: (r: DateRange) => void; presets?: DatePreset[] | false }) {
  const [val, set] = useCtl<DateRange>(value, defaultValue ?? { from: null, to: null }, onChange), base = allow(min, max, disabledDate), pop = usePop([".fx-cal__d.is-sel", ".fx-cal__d.is-today:not(:disabled)", ".fx-cal__d:not(:disabled)"]);
  const list = presets === false ? [] : presets.filter((p) => { const r = p.range(); return (!r.from || base(r.from)) && (!r.to || base(r.to)); });
  const { "aria-label": _l, id, ...input } = rest as any;
  return (
    <div className={cx("fx-dp fx-dp--range", className)} onBlur={leave(onBlur)}>
      <div ref={pop.anchor} className="fx-dp__field" role="group" aria-label={_l ?? "Rango de fechas"} data-invalid={invalid || rest["aria-invalid"] ? "" : undefined} data-disabled={disabled ? "" : undefined}>
        <DateInput {...input} id={id} inputRef={pop.input} aria-label="Desde" value={val.from} disabled={disabled} placeholder={placeholder} ok={(d) => base(d) && !(val.to && dayN(d) > dayN(val.to))} onCommit={(d) => set({ ...val, from: d })}
          onKeyDown={(e) => { if (e.key === "ArrowDown") { e.preventDefault(); pop.setOpen(true); } }} />
        <span className="fx-dp__sep" aria-hidden="true">–</span>
        <DateInput aria-label="Hasta" value={val.to} disabled={disabled} placeholder={placeholder} ok={(d) => base(d) && !(val.from && dayN(d) < dayN(val.from))} onCommit={(d) => set({ ...val, to: d })}
          onKeyDown={(e) => { if (e.key === "ArrowDown") { e.preventDefault(); pop.setOpen(true); } }} />
        <button type="button" className="fx-dp__btn" disabled={disabled} aria-label="Abrir calendario" aria-haspopup="dialog" aria-expanded={pop.open} onClick={() => (pop.open ? pop.close() : pop.setOpen(true))}><IcoCal /></button>
      </div>
      {name && <><input type="hidden" name={`${name}.from`} value={iso(val.from)} /><input type="hidden" name={`${name}.to`} value={iso(val.to)} /></>}
      <div ref={pop.f.ref} popover="manual" role="dialog" aria-label="Elegir rango de fechas" className="fx-pop fx-dp__pop" style={pop.f.style}>
        {pop.open && (
          <div className="fx-dp__body">
            {list.length > 0 && <div className="fx-dp__presets" role="group" aria-label="Atajos">{list.map((p) => <button key={p.label} type="button" className="fx-pop__item" onClick={() => { set(p.range()); pop.close(); }}>{p.label}</button>)}</div>}
            <Calendar mode="range" value={val} locale={locale} disabled={(d) => !base(d)} onChange={(r: DateRange) => { set(r); if (r.to) pop.close(); }} />
          </div>
        )}
      </div>
    </div>
  );
}

/* ───────────── Hora ───────────── */
const toMin = (v?: string | null) => (v ? +v.slice(0, 2) * 60 + +v.slice(3, 5) : null);
const hhmm = (t: number) => `${pad(Math.floor(t / 60))}:${pad(t % 60)}`;
const maskTime = (s: string) => { const d = s.replace(/\D/g, "").slice(0, 4); return d.length > 2 ? `${d.slice(0, 2)}:${d.slice(2)}` : d; };
type Opt = { v: number; label: string; sel: boolean; dis: boolean };
/** Columna de opciones (listbox) con flechas, Inicio/Fin y tabulación única (roving tabindex). */
function Col({ label, opts, onPick }: { label: string; opts: Opt[]; onPick: (v: number) => void }) {
  const ref = useRef<HTMLDivElement>(null), tab = opts.findIndex((o) => o.sel) >= 0 ? opts.findIndex((o) => o.sel) : opts.findIndex((o) => !o.dis);
  useEffect(() => { ref.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: "center" }); }, []);
  const key = (e: KeyboardEvent<HTMLElement>) => {
    const b = [...ref.current!.querySelectorAll<HTMLButtonElement>("button:not(:disabled)")], i = b.indexOf(document.activeElement as HTMLButtonElement);
    const to = e.key === "ArrowDown" ? b[Math.min(i + 1, b.length - 1)] : e.key === "ArrowUp" ? b[Math.max(i - 1, 0)] : e.key === "Home" ? b[0] : e.key === "End" ? b[b.length - 1] : null;
    if (to) { e.preventDefault(); to.focus(); }
  };
  return (
    <div ref={ref} className="fx-tp__col" role="listbox" aria-label={label} onKeyDown={key}>
      {opts.map((o, i) => <button key={o.v} type="button" role="option" aria-selected={o.sel} disabled={o.dis} tabIndex={i === tab ? 0 : -1} className="fx-tp__opt" onClick={() => onPick(o.v)}>{o.label}</button>)}
    </div>
  );
}
/**
 * Selector de hora: campo con máscara HH:mm (↑/↓ ajustan horas o minutos según dónde esté el cursor) + columnas de horas y minutos.
 * El valor es siempre `"HH:mm"` en 24 h; `format="12"` solo cambia cómo se muestra y añade AM/PM. `min`/`max` también en `"HH:mm"`.
 */
export function TimePicker({ value, defaultValue, onChange, format = "24", minuteStep = 5, min, max, invalid, className, name, disabled, onBlur, placeholder, ...rest }:
  Omit<ComponentProps<"input">, "value" | "defaultValue" | "onChange" | "type" | "min" | "max" | "step"> & {
    value?: string | null; defaultValue?: string | null; onChange?: (v: string | null) => void; format?: "24" | "12"; minuteStep?: number; min?: string; max?: string; invalid?: boolean;
  }) {
  const [val, set] = useCtl<string | null>(value, defaultValue ?? null, onChange), t = toMin(val), h = t == null ? null : Math.floor(t / 60), m = t == null ? null : t % 60;
  const [pmS, setPm] = useState(false), pm = h != null ? h >= 12 : pmS, h12 = format === "12";
  const lo = toMin(min) ?? 0, hi = toMin(max) ?? 1439, ok = (x: number) => x >= lo && x <= hi, clamp = (x: number) => Math.min(hi, Math.max(lo, x));
  const show = (v: string | null) => (v == null ? "" : h12 ? `${pad(+v.slice(0, 2) % 12 || 12)}:${v.slice(3)}` : v);
  const [txt, setTxt] = useState(show(val)); useEffect(() => setTxt(show(val)), [val, format]); // eslint-disable-line react-hooks/exhaustive-deps
  const parse = (s: string) => { if (s.length !== 5) return null; let hh = +s.slice(0, 2); const mi = +s.slice(3); if (mi > 59) return null; if (h12) { if (hh < 1 || hh > 12) return null; hh = (hh % 12) + (pm ? 12 : 0); } else if (hh > 23) return null; return hh * 60 + mi; };
  const pop = usePop(['[aria-label="Horas"] [aria-selected="true"]', '[aria-label="Horas"] button:not(:disabled)']), pk = parse(txt), bad = txt.length === 5 && (pk == null || !ok(pk));
  const commit = (x: number) => set(hhmm(x));
  const flip = () => { setPm(!pm); if (t != null && ok((t + 720) % 1440)) commit((t + 720) % 1440); };
  const hours: Opt[] = Array.from({ length: h12 ? 12 : 24 }, (_, i) => { const hh = h12 ? i + 1 : i, h24 = h12 ? (hh % 12) + (pm ? 12 : 0) : hh; return { v: h24, label: pad(hh), sel: h === h24, dis: h24 * 60 + 59 < lo || h24 * 60 > hi }; });
  const mins: Opt[] = Array.from({ length: Math.ceil(60 / minuteStep) }, (_, i) => ({ v: i * minuteStep, label: pad(i * minuteStep), sel: m === i * minuteStep, dis: h != null && !ok(h * 60 + i * minuteStep) }));
  return (
    <div className={cx("fx-dp fx-tp", className)} onBlur={leave(onBlur)}>
      <div ref={pop.anchor} className="fx-dp__field" data-invalid={invalid || rest["aria-invalid"] ? "" : undefined} data-disabled={disabled ? "" : undefined}>
        <input {...rest} ref={pop.input} className="fx-dp__in" type="text" inputMode="numeric" autoComplete="off" maxLength={5} disabled={disabled} placeholder={placeholder ?? "hh:mm"} value={txt}
          aria-invalid={bad || rest["aria-invalid"] || undefined} aria-haspopup="dialog" aria-expanded={pop.open}
          onChange={(e) => { const s = maskTime(e.target.value); setTxt(s); if (!s) return set(null); const x = parse(s); if (x != null && ok(x)) commit(x); }}
          onBlur={() => setTxt(show(val))}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown" && e.altKey) { e.preventDefault(); return pop.setOpen(true); }
            if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
            e.preventDefault();
            const dir = e.key === "ArrowUp" ? 1 : -1, step = (e.currentTarget.selectionStart ?? 0) < 3 ? 60 : minuteStep, nx = ((t ?? 720) + (t == null ? 0 : dir * step) + 1440) % 1440;
            if (ok(nx)) commit(nx);
          }} />
        {h12 && <button type="button" className="fx-tp__pm" disabled={disabled} aria-label={`${pm ? "PM" : "AM"}, cambiar`} onClick={flip}>{pm ? "PM" : "AM"}</button>}
        <button type="button" className="fx-dp__btn" disabled={disabled} aria-label="Abrir selector de hora" aria-haspopup="dialog" aria-expanded={pop.open} onClick={() => (pop.open ? pop.close() : pop.setOpen(true))}><IcoClock /></button>
      </div>
      {name && <input type="hidden" name={name} value={val ?? ""} />}
      <div ref={pop.f.ref} popover="manual" role="dialog" aria-label="Elegir hora" className="fx-pop fx-dp__pop" style={pop.f.style}>
        {pop.open && (
          <div className="fx-tp__cols">
            <Col label="Horas" opts={hours} onPick={(v) => commit(clamp(v * 60 + (m ?? 0)))} />
            <Col label="Minutos" opts={mins} onPick={(v) => { commit(clamp((h ?? Math.floor(clamp(540) / 60)) * 60 + v)); pop.close(); }} />
            {h12 && <Col label="AM o PM" opts={[{ v: 0, label: "AM", sel: !pm, dis: false }, { v: 1, label: "PM", sel: pm, dis: false }]} onPick={(v) => { if ((v === 1) !== pm) flip(); }} />}
          </div>
        )}
      </div>
    </div>
  );
}

/* ───────────── Archivos ───────────── */
export type UploadItem = { id: string; file: File; error?: string; progress?: number };
const size = (n: number) => (n < 1024 ? `${n} B` : n < 1048576 ? `${(n / 1024).toFixed(0)} KB` : `${(n / 1048576).toFixed(1).replace(".", ",")} MB`);
const matches = (f: File, accept?: string) => !accept || accept.split(",").map((s) => s.trim().toLowerCase()).filter(Boolean).some((a) => a.startsWith(".") ? f.name.toLowerCase().endsWith(a) : a.endsWith("/*") ? f.type.startsWith(a.slice(0, -1)) : f.type === a);
let seq = 0;
function Thumb({ file, preview }: { file: File; preview: boolean }) {
  const [url, setUrl] = useState<string>();
  useEffect(() => { if (!preview || !file.type.startsWith("image/")) return; const u = URL.createObjectURL(file); setUrl(u); return () => URL.revokeObjectURL(u); }, [file, preview]);
  return <span className="fx-dz__thumb" aria-hidden="true">{url ? <img src={url} alt="" /> : <b>{(file.name.split(".").pop() || "").slice(0, 4)}</b>}</span>;
}
/**
 * Zona para subir archivos: arrastrar y soltar, clic o teclado (Intro/Espacio). Valida tipo (`accept`, como el atributo de input),
 * tamaño (`maxSize` en bytes) y cantidad (`maxFiles`); los rechazados quedan en la lista con su error en lugar de desaparecer.
 * `onChange` recibe todos los `UploadItem` (filtra `!error` para subir). El progreso lo mandas tú con `progress={{ [id]: 0-100 }}`,
 * o con `simulateProgress` avanza solo (para demos y prototipos). Las imágenes muestran miniatura.
 */
export function Dropzone({ value, defaultValue, onChange, accept, maxSize, maxFiles, multiple = true, disabled, progress, simulateProgress, preview = true, label = "Arrastra archivos aquí o haz clic para elegir", hint, invalid, className, name, ...rest }:
  Omit<ComponentProps<"div">, "onChange" | "defaultValue"> & {
    value?: UploadItem[]; defaultValue?: UploadItem[]; onChange?: (items: UploadItem[]) => void; accept?: string; maxSize?: number; maxFiles?: number; multiple?: boolean; disabled?: boolean;
    progress?: Record<string, number>; simulateProgress?: boolean; preview?: boolean; label?: ReactNode; hint?: ReactNode; invalid?: boolean; name?: string;
  }) {
  const [items, set] = useCtl<UploadItem[]>(value, defaultValue ?? [], onChange), input = useRef<HTMLInputElement>(null), area = useRef<HTMLDivElement>(null), [drag, setDrag] = useState(false), [msg, setMsg] = useState(""), [sim, setSim] = useState<Record<string, number>>({});
  const hintId = useMemo(() => `fx-dz-${++seq}`, []), cap = multiple ? maxFiles : 1;
  useEffect(() => {
    if (!simulateProgress || !items.some((i) => !i.error && (sim[i.id] ?? 0) < 100 && progress?.[i.id] == null && i.progress == null)) return;
    const id = setInterval(() => setSim((s) => { const n = { ...s }; for (const i of items) if (!i.error) n[i.id] = Math.min(100, (n[i.id] ?? 0) + 4 + Math.random() * 14); return n; }), 220);
    return () => clearInterval(id);
  }, [simulateProgress, items, sim, progress]);
  const add = (files: File[]) => {
    if (disabled || !files.length) return;
    let next = multiple ? [...items] : [], rejected = 0;
    for (const f of multiple ? files : files.slice(0, 1)) {
      if (next.some((i) => i.file.name === f.name && i.file.size === f.size && i.file.lastModified === f.lastModified)) continue;
      const ok = next.filter((i) => !i.error).length;
      const error = !matches(f, accept) ? "Tipo de archivo no permitido" : maxSize && f.size > maxSize ? `Pesa ${size(f.size)}; el máximo es ${size(maxSize)}` : cap && ok >= cap ? `Máximo ${cap} ${cap === 1 ? "archivo" : "archivos"}` : undefined;
      if (error) rejected++;
      next.push({ id: `f${++seq}`, file: f, ...(error ? { error } : {}) });
    }
    set(next);
    setMsg(`${files.length - rejected} ${files.length - rejected === 1 ? "archivo añadido" : "archivos añadidos"}${rejected ? `, ${rejected} rechazado${rejected > 1 ? "s" : ""}` : ""}.`);
  };
  const drop = (e: DragEvent) => { e.preventDefault(); setDrag(false); add([...e.dataTransfer.files]); };
  const over = (e: DragEvent) => { e.preventDefault(); if (!disabled) setDrag(true); };
  return (
    <div className={cx("fx-dz", className)}>
      <div {...rest} ref={area} role="button" tabIndex={disabled ? -1 : 0} aria-disabled={disabled || undefined} aria-describedby={cx(hintId, rest["aria-describedby"])} aria-label={rest["aria-label"] ?? (typeof label === "string" ? label : "Subir archivos")}
        className="fx-dz__area" data-drag={drag ? "" : undefined} data-invalid={invalid || rest["aria-invalid"] ? "" : undefined}
        onClick={() => !disabled && input.current?.click()} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); input.current?.click(); } }}
        onDragEnter={over} onDragOver={over} onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setDrag(false); }} onDrop={drop}>
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 16V5M7.5 9.5 12 5l4.5 4.5M4.5 15.5v2a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-2" /></svg>
        <span className="fx-dz__t">{drag ? "Suelta para añadir" : label}</span>
        <span id={hintId} className="fx-dz__h">{hint ?? [accept && `Tipos: ${accept.replace(/\./g, "").replace(/,\s*/g, ", ")}`, maxSize && `hasta ${size(maxSize)}`, cap && cap > 1 && `máx. ${cap} archivos`].filter(Boolean).join(" · ")}</span>
      </div>
      <input ref={input} type="file" className="fx-dz__input" tabIndex={-1} aria-hidden="true" name={name} accept={accept} multiple={multiple} disabled={disabled} onChange={(e) => { add([...(e.target.files ?? [])]); e.target.value = ""; }} />
      <span className="fx-sr" role="status">{msg}</span>
      {items.length > 0 && (
        <ul className="fx-dz__list" aria-label="Archivos seleccionados">
          {items.map((it) => {
            const p = progress?.[it.id] ?? it.progress ?? (simulateProgress ? sim[it.id] ?? 0 : undefined), done = p != null && p >= 100;
            return (
              <li key={it.id} className="fx-dz__item" data-error={it.error ? "" : undefined}>
                <Thumb file={it.file} preview={preview} />
                <span className="fx-dz__meta">
                  <span className="fx-dz__name">{it.file.name}</span>
                  <span className="fx-dz__sub">{it.error ? <span className="fx-dz__err">{it.error}</span> : `${size(it.file.size)}${done ? " · Listo" : p != null ? ` · ${Math.round(p)} %` : ""}`}</span>
                  {p != null && !it.error && <span className="fx-dz__bar" role="progressbar" aria-label={`Subiendo ${it.file.name}`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(p)}><i style={{ width: `${p}%` }} /></span>}
                </span>
                <button type="button" className="fx-dz__rm" aria-label={`Quitar ${it.file.name}`} onClick={() => { set(items.filter((x) => x.id !== it.id)); setMsg(`${it.file.name} quitado.`); area.current?.focus(); }}>
                  <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true"><path d="m4 4 8 8M12 4l-8 8" /></svg>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
