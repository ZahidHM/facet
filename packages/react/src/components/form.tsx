import { useEffect, useId, useRef, type ComponentProps, type ReactNode } from "react";
import { cx } from "../lib/cx";

export function Field({ label, hint, error, children }: { label: string; hint?: string; error?: string; children: (id: string) => ReactNode }) {
  const id = useId();
  return (
    <div className="fx-field">
      <label className="fx-field__label" htmlFor={id}>{label}</label>
      {children(id)}
      {error ? <span className="fx-field__err" role="alert">{error}</span> : hint && <span className="fx-field__hint">{hint}</span>}
    </div>
  );
}
export const Input = ({ invalid, className, ...p }: ComponentProps<"input"> & { invalid?: boolean }) => <input className={cx("fx-input", className)} aria-invalid={invalid || undefined} {...p} />;
export const Textarea = ({ className, ...p }: ComponentProps<"textarea">) => <textarea className={cx("fx-textarea", className)} {...p} />;
export const Select = ({ className, ...p }: ComponentProps<"select">) => <select className={cx("fx-select", className)} {...p} />;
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
