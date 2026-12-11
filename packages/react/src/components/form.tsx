import { Children, Fragment, isValidElement, useEffect, useId, useLayoutEffect, useRef, useState, type ComponentProps, type CSSProperties, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from "react";
import { cx } from "../lib/cx";

/** Si pasas `error` (aunque sea undefined) o `hint`, el campo reserva su línea de mensaje: así un error al validar no empuja el formulario. `compact` lo desactiva. */
export function Field(props: { label: string; hint?: string; error?: string; compact?: boolean; children: (id: string) => ReactNode }) {
  const { label, hint, error, compact, children } = props, reserve = !compact && ("error" in props || !!hint);
  const id = useId();
  return (
    <div className="fx-field">
      <label className="fx-field__label" htmlFor={id}>{label}</label>
      {children(id)}
      {!reserve && !error && !hint ? null : <span className="fx-field__msg">{error ? <span className="fx-field__err" role="alert">{error}</span> : hint && <span className="fx-field__hint">{hint}</span>}</span>}
    </div>
  );
}
export const Input = ({ invalid, className, ...p }: ComponentProps<"input"> & { invalid?: boolean }) => <input className={cx("fx-input", className)} aria-invalid={invalid || undefined} {...p} />;
export const Textarea = ({ className, ...p }: ComponentProps<"textarea">) => <textarea className={cx("fx-textarea", className)} {...p} />;
type Opt = { value: string; label: ReactNode; disabled?: boolean };
const flat = (n: ReactNode, out: Opt[] = []): Opt[] => {
  Children.forEach(n, (c) => {
    if (!isValidElement(c)) return;
    const p = c.props as { value?: string | number; children?: ReactNode; disabled?: boolean };
    if (c.type === Fragment) flat(p.children, out);
    else if (c.type === "option") out.push({ value: String(p.value ?? (typeof p.children === "string" ? p.children : "")), label: p.children, disabled: p.disabled });
  });
  return out;
};
type SelectProps = Omit<ComponentProps<"button">, "onChange" | "value" | "defaultValue"> & {
  value?: string | number; defaultValue?: string | number; name?: string;
  onChange?: (e: { target: { value: string; name?: string } }) => void; placeholder?: string;
};
/**
 * Select propio (no el desplegable nativo): la lista usa el radio, la sombra, el desenfoque y el movimiento del tema.
 * Misma API que `<select>` con `<option>` hijos. La lista vive en la capa superior del navegador (popover), así que
 * ningún contenedor con overflow la recorta. Teclado: flechas, Inicio/Fin, Intro, Esc y búsqueda por letra.
 */
export function Select({ className, children, value, defaultValue, onChange, name, placeholder, disabled, id, ...rest }: SelectProps) {
  const opts = flat(children);
  const [own, setOwn] = useState(String(defaultValue ?? opts[0]?.value ?? ""));
  const cur = value !== undefined ? String(value) : own;
  const sel = opts.find((o) => o.value === cur);
  const [open, setOpen] = useState(false), [act, setAct] = useState(0), [pos, setPos] = useState<CSSProperties>({});
  const btn = useRef<HTMLButtonElement>(null), pop = useRef<HTMLDivElement>(null), typed = useRef({ s: "", t: 0 });
  const uid = useId();

  const place = () => {
    const b = btn.current?.getBoundingClientRect(), p = pop.current; if (!b || !p) return;
    const below = innerHeight - b.bottom - 8, above = b.top - 8, h = Math.min(p.scrollHeight, 320), up = below < Math.min(h, 200) && above > below;
    setPos({ left: Math.min(Math.max(8, b.left), Math.max(8, innerWidth - Math.max(b.width, 160) - 8)), minWidth: b.width, maxHeight: Math.max(120, Math.min(320, up ? above : below)), ...(up ? { bottom: innerHeight - b.top + 4, top: "auto", transformOrigin: "bottom" } : { top: b.bottom + 4, transformOrigin: "top" }) });
  };
  useLayoutEffect(() => { const p = pop.current; if (!p) return; if (open) { if (!p.matches(":popover-open")) p.showPopover(); place(); } else if (p.matches(":popover-open")) p.hidePopover(); }, [open]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!open) return;
    const away = (e: Event) => { const t = e.target as Node; if (!pop.current?.contains(t) && !btn.current?.contains(t)) setOpen(false); };
    const re = (e: Event) => { if (e.type === "scroll" && pop.current?.contains(e.target as Node)) return; place(); };
    addEventListener("pointerdown", away, true); addEventListener("resize", re); addEventListener("scroll", re, true);
    return () => { removeEventListener("pointerdown", away, true); removeEventListener("resize", re); removeEventListener("scroll", re, true); };
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (open) pop.current?.querySelector<HTMLElement>(`[data-i="${act}"]`)?.scrollIntoView({ block: "nearest" }); }, [open, act]);

  const pick = (i: number) => { const o = opts[i]; if (!o || o.disabled) return; setOwn(o.value); onChange?.({ target: { value: o.value, name } }); setOpen(false); btn.current?.focus({ preventScroll: true }); };
  const openAt = () => { setAct(Math.max(0, opts.findIndex((o) => o.value === cur))); setOpen(true); };
  const move = (from: number, d: number) => { for (let i = from + d; i >= 0 && i < opts.length; i += d) if (!opts[i].disabled) return i; return from; };
  const onKey = (e: ReactKeyboardEvent) => {
    if (disabled) return;
    const k = e.key;
    if (k === "ArrowDown" || k === "ArrowUp") { e.preventDefault(); if (!open) openAt(); else setAct((a) => move(a, k === "ArrowDown" ? 1 : -1)); }
    else if (k === "Home" || k === "End") { if (open) { e.preventDefault(); setAct(k === "Home" ? move(-1, 1) : move(opts.length, -1)); } }
    else if (k === "Enter" || k === " ") { e.preventDefault(); if (open) pick(act); else openAt(); }
    else if (k === "Escape") { if (open) { e.preventDefault(); e.stopPropagation(); setOpen(false); } }
    else if (k === "Tab") setOpen(false);
    else if (k.length === 1 && !e.ctrlKey && !e.metaKey) { // búsqueda por letra
      const t = typed.current, now = Date.now(); t.s = now - t.t > 600 ? k.toLowerCase() : t.s + k.toLowerCase(); t.t = now;
      const i = opts.findIndex((o) => !o.disabled && String(typeof o.label === "string" ? o.label : o.value).toLowerCase().startsWith(t.s));
      if (i >= 0) { if (open) setAct(i); else { setOwn(opts[i].value); onChange?.({ target: { value: opts[i].value, name } }); } }
    }
  };
  return (
    <>
      <button ref={btn} type="button" id={id} role="combobox" aria-haspopup="listbox" aria-expanded={open} aria-controls={`${uid}-l`} aria-activedescendant={open ? `${uid}-${act}` : undefined}
        disabled={disabled} className={cx("fx-select", "fx-select--btn", className)} onClick={() => (open ? setOpen(false) : openAt())} onKeyDown={onKey} {...rest}>
        <span className={cx("fx-select__v", !sel && "fx-select__ph")}>{sel ? sel.label : placeholder ?? ""}</span>
      </button>
      {name && <input type="hidden" name={name} value={cur} />}
      <div ref={pop} id={`${uid}-l`} popover="manual" role="listbox" className="fx-select__pop" style={pos} tabIndex={-1}>
        {open && opts.map((o, i) => (
          <div key={o.value + i} id={`${uid}-${i}`} data-i={i} role="option" aria-selected={o.value === cur} aria-disabled={o.disabled || undefined} data-active={i === act || undefined} className="fx-select__opt"
            onPointerEnter={() => setAct(i)} onClick={() => pick(i)}>
            <span>{o.label}</span>
            {o.value === cur && <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><path d="m2.5 7.5 3 3 6-7" /></svg>}
          </div>
        ))}
      </div>
    </>
  );
}
export const Checkbox = ({ label, className, ...p }: ComponentProps<"input"> & { label: ReactNode }) => <label className={cx("fx-check", className)}><input type="checkbox" {...p} />{label}</label>;
export const Radio = ({ label, className, ...p }: ComponentProps<"input"> & { label: ReactNode }) => <label className={cx("fx-check", className)}><input type="radio" {...p} />{label}</label>;
/** Slider con relleno de pista: el porcentaje se calcula aquí para que la pista coloreada funcione igual en todos los navegadores. */
export function Slider({ className, onInput, ...p }: ComponentProps<"input">) {
  const ref = useRef<HTMLInputElement>(null);
  const sync = (el: HTMLInputElement) => el.style.setProperty("--p", `${((+el.value - (+el.min || 0)) / ((+el.max || 100) - (+el.min || 0))) * 100}%`);
  useEffect(() => { if (ref.current) sync(ref.current); }, [p.value, p.min, p.max]);
  return <input ref={ref} type="range" className={cx("fx-range", className)} onInput={(e) => { sync(e.currentTarget); onInput?.(e); }} {...p} />;
}

export function Switch({ checked, onChange, label, disabled }: { checked: boolean; onChange: (v: boolean) => void; label: string; disabled?: boolean }) {
  return <button type="button" role="switch" aria-checked={checked} aria-label={label} disabled={disabled} className="fx-switch" onClick={() => onChange(!checked)}><span /></button>;
}
