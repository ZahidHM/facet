import { useId, useRef, useState, type ClipboardEvent, type KeyboardEvent, type PointerEvent, type ReactNode, type CSSProperties } from "react";
import { cx } from "../lib/cx";
import { PayButton } from "./pay-button";
import { cardBrand, digits, expValid, fmtCard, fmtExp, luhn } from "./pay-utils";

/* ───────── CardForm: tarjeta viva (marca, formato, Luhn, vigencia) + botón de pago ───────── */
export type CardData = { number: string; name: string; exp: string };
const BRAND = { visa: "VISA", mastercard: "", amex: "AMEX", card: "" };
export function CardForm({ amount, onPay }: { amount?: string; onPay?: (c: CardData) => unknown }) {
  const [number, setNumber] = useState(""), [name, setName] = useState(""), [exp, setExp] = useState(""), [cvc, setCvc] = useState("");
  const [flip, setFlip] = useState(false), [seen, setSeen] = useState<Record<string, boolean>>({});
  const id = useId(), brand = cardBrand(number), cvcLen = brand === "amex" ? 4 : 3;
  const bad = { number: !luhn(number), name: name.trim().length < 3, exp: !expValid(exp), cvc: cvc.length !== cvcLen };
  const touch = (k: string) => setSeen((s) => ({ ...s, [k]: true }));
  const err = (k: keyof typeof bad, msg: string) => (seen[k] && bad[k] ? msg : undefined);
  const dots = number ? fmtCard(number) : "•••• •••• •••• ••••";
  return (
    <form className="fx-cardform" noValidate onSubmit={(e) => e.preventDefault()}>
      <div className="fx-cc" data-brand={brand} data-flip={flip}>
        <div className="fx-cc__in">
          <div className="fx-cc__f">
            <div className="fx-cc__top"><i className="fx-cc__chip" /><b className="fx-cc__brand">{BRAND[brand]}{brand === "mastercard" && <><u /><u /></>}</b></div>
            <div className="fx-cc__num fx-mono">{dots}</div>
            <div className="fx-cc__row"><span>{name || "NOMBRE APELLIDO"}</span><span className="fx-mono">{exp || "MM/AA"}</span></div>
          </div>
          <div className="fx-cc__b"><i className="fx-cc__strip" /><span className="fx-cc__cvc fx-mono">{cvc || "•".repeat(cvcLen)}</span></div>
        </div>
      </div>
      <div className="fx-field"><label className="fx-field__label" htmlFor={id + "n"}>Número de tarjeta</label>
        <input id={id + "n"} className="fx-input fx-mono" inputMode="numeric" autoComplete="cc-number" placeholder="4242 4242 4242 4242" value={fmtCard(number)} aria-invalid={(seen.number && bad.number) || undefined}
          onChange={(e) => setNumber(digits(e.target.value))} onBlur={() => touch("number")} />
        {err("number", "Revisa el número: no es una tarjeta válida.") && <span className="fx-field__err" role="alert">Revisa el número: no es una tarjeta válida.</span>}</div>
      <div className="fx-field"><label className="fx-field__label" htmlFor={id + "h"}>Nombre del titular</label>
        <input id={id + "h"} className="fx-input" autoComplete="cc-name" placeholder="Como aparece en la tarjeta" value={name} aria-invalid={(seen.name && bad.name) || undefined}
          onChange={(e) => setName(e.target.value.toUpperCase())} onBlur={() => touch("name")} /></div>
      <div className="fx-cardform__2">
        <div className="fx-field"><label className="fx-field__label" htmlFor={id + "e"}>Vence</label>
          <input id={id + "e"} className="fx-input fx-mono" inputMode="numeric" autoComplete="cc-exp" placeholder="MM/AA" value={exp} aria-invalid={(seen.exp && bad.exp) || undefined}
            onChange={(e) => setExp(fmtExp(e.target.value))} onBlur={() => touch("exp")} />
          {err("exp", "Fecha vencida o inválida.") && <span className="fx-field__err" role="alert">Fecha vencida o inválida.</span>}</div>
        <div className="fx-field"><label className="fx-field__label" htmlFor={id + "c"}>CVC</label>
          <input id={id + "c"} className="fx-input fx-mono" inputMode="numeric" autoComplete="cc-csc" placeholder={"•".repeat(cvcLen)} value={cvc} aria-invalid={(seen.cvc && bad.cvc) || undefined}
            onChange={(e) => setCvc(digits(e.target.value).slice(0, cvcLen))} onFocus={() => setFlip(true)} onBlur={() => { setFlip(false); touch("cvc"); }} /></div>
      </div>
      <PayButton block size="lg" disabled={Object.values(bad).some(Boolean)} onPay={() => onPay?.({ number, name, exp })} detail={amount}>{amount ? `Pagar ${amount}` : "Pagar"}</PayButton>
    </form>
  );
}

/* ───────── MethodPicker: métodos de pago como tarjetas de radio (nativo: flechas y foco gratis) ───────── */
export type Method = { value: string; label: string; hint?: string; icon?: ReactNode; badge?: string };
export function MethodPicker({ options, value, defaultValue, onChange, label = "Método de pago" }: { options: Method[]; value?: string; defaultValue?: string; onChange?: (v: string) => void; label?: string }) {
  const [own, setOwn] = useState(defaultValue ?? options[0]?.value), name = useId(), cur = value ?? own;
  return (
    <div role="radiogroup" aria-label={label} className="fx-methods">
      {options.map((o) => (
        <label key={o.value} className="fx-method">
          <input className="fx-sr" type="radio" name={name} value={o.value} checked={cur === o.value} onChange={() => { setOwn(o.value); onChange?.(o.value); }} />
          {o.icon && <span className="fx-method__ico">{o.icon}</span>}
          <span className="fx-method__txt"><b>{o.label}</b>{o.hint && <small>{o.hint}</small>}</span>
          {o.badge && <span className="fx-method__badge">{o.badge}</span>}
          <i className="fx-method__dot" aria-hidden />
        </label>
      ))}
    </div>
  );
}

/* ───────── Keypad: teclado numérico para montos o PIN ───────── */
export function Keypad({ value, defaultValue = "", onChange, max = 9, decimal }: { value?: string; defaultValue?: string; onChange?: (v: string) => void; max?: number; decimal?: boolean }) {
  const [own, setOwn] = useState(defaultValue), v = value ?? own;
  const set = (s: string) => { setOwn(s); onChange?.(s); };
  const press = (k: string) => {
    navigator.vibrate?.(8);
    if (k === "⌫") return set(v.slice(0, -1));
    if (k === ".") return decimal && !v.includes(".") && set((v || "0") + ".");
    if (v.length >= max || (v.includes(".") && v.split(".")[1].length >= 2)) return;
    set(v === "0" ? k : v + k);
  };
  const onKey = (e: KeyboardEvent) => { if (/^\d$/.test(e.key) || e.key === "." || e.key === "Backspace") { e.preventDefault(); press(e.key === "Backspace" ? "⌫" : e.key); } };
  return (
    <div role="group" aria-label="Teclado numérico" className="fx-keypad" onKeyDown={onKey}>
      {["1", "2", "3", "4", "5", "6", "7", "8", "9", decimal ? "." : "", "0", "⌫"].map((k, i) => k
        ? <button key={k} type="button" className="fx-keypad__k" aria-label={k === "⌫" ? "Borrar" : k === "." ? "Punto decimal" : k} onClick={() => press(k)}>{k}</button>
        : <span key={i} />)}
    </div>
  );
}

/* ───────── OtpInput: código de un solo uso (SMS / 3-D Secure) con pegado y autocompletado ───────── */
export function OtpInput({ length = 6, value, onChange, onComplete, invalid, label = "Código de verificación" }: { length?: number; value?: string; onChange?: (v: string) => void; onComplete?: (v: string) => void; invalid?: boolean; label?: string }) {
  const [own, setOwn] = useState(""), v = value ?? own, refs = useRef<(HTMLInputElement | null)[]>([]);
  const set = (s: string) => { s = digits(s).slice(0, length); setOwn(s); onChange?.(s); if (s.length === length) onComplete?.(s); };
  const go = (i: number) => refs.current[Math.max(0, Math.min(length - 1, i))]?.focus();
  const key = (e: KeyboardEvent, i: number) => {
    if (e.key === "Backspace") { e.preventDefault(); if (v[i]) set(v.slice(0, i) + v.slice(i + 1)); else if (i) { set(v.slice(0, i - 1) + v.slice(i)); go(i - 1); } }
    else if (e.key === "ArrowLeft") { e.preventDefault(); go(i - 1); } else if (e.key === "ArrowRight") { e.preventDefault(); go(i + 1); }
  };
  const paste = (e: ClipboardEvent) => { e.preventDefault(); const t = digits(e.clipboardData.getData("text")).slice(0, length); set(t); go(t.length); };
  return (
    <div role="group" aria-label={label} className="fx-otp">
      {Array.from({ length }, (_, i) => (
        <input key={i} ref={(el) => { refs.current[i] = el; }} className="fx-input fx-otp__d" inputMode="numeric" autoComplete={i ? "off" : "one-time-code"} aria-label={`Dígito ${i + 1}`} aria-invalid={invalid || undefined}
          value={v[i] ?? ""} onFocus={(e) => (i > v.length ? go(v.length) : e.target.select())} onKeyDown={(e) => key(e, i)} onPaste={paste}
          onChange={(e) => { const d = digits(e.target.value); if (!d) return; set(v.slice(0, i) + d); go(i + d.length); }} />
      ))}
    </div>
  );
}

/* ───────── SwipeToPay: desliza para confirmar (Intro/Espacio también, para teclado y lectores) ───────── */
const H = 48, PAD = 4;
export function SwipeToPay({ label = "Desliza para pagar", doneLabel = "Pago enviado", onConfirm, resetAfter = 2200 }: { label?: string; doneLabel?: string; onConfirm?: () => unknown; resetAfter?: number }) {
  const track = useRef<HTMLDivElement>(null), from = useRef(0);
  const [x, setX] = useState(0), [drag, setDrag] = useState(false), [done, setDone] = useState(false);
  const max = () => (track.current?.clientWidth ?? 0) - H - PAD * 2;
  const finish = async () => {
    if (done) return;
    setX(max()); setDone(true);
    try { await onConfirm?.(); } finally { setTimeout(() => { setDone(false); setX(0); }, resetAfter); }
  };
  const down = (e: PointerEvent) => { if (done) return; e.currentTarget.setPointerCapture(e.pointerId); from.current = e.clientX - x; setDrag(true); };
  const move = (e: PointerEvent) => drag && setX(Math.max(0, Math.min(max(), e.clientX - from.current)));
  const up = () => { if (!drag) return; setDrag(false); x >= max() * 0.9 ? finish() : setX(0); };
  return (
    <div ref={track} className="fx-swipe" data-drag={drag} data-done={done} style={{ "--x": `${x}px`, "--p": max() ? x / max() : 0 } as CSSProperties}>
      <i className="fx-swipe__fill" />
      <span className="fx-swipe__lbl" aria-live="polite">{done ? doneLabel : label}</span>
      <button type="button" className="fx-swipe__h" aria-label={done ? doneLabel : `${label} (Intro para confirmar)`} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " " || e.key === "ArrowRight") { e.preventDefault(); finish(); } }}>
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>{done ? <path d="m5 12.500 4.500 4.500L19 7" /> : <path d="m9 5 7 7-7 7" />}</svg>
      </button>
    </div>
  );
}

/* ───────── Receipt: comprobante con borde de ticket y estado ───────── */
export function Receipt({ status = "ok", title, amount, lines, footer }: { status?: "ok" | "pending" | "bad"; title: string; amount: string; lines: [string, ReactNode][]; footer?: ReactNode }) {
  return (
    <article className={cx("fx-receipt", `fx-receipt--${status}`)} aria-label={title}>
      <span className="fx-receipt__ico" aria-hidden>
        <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">{status === "ok" ? <path d="m5 12.500 4.500 4.500L19 7" /> : status === "bad" ? <path d="m6 6 12 12M18 6 6 18" /> : <path d="M12 7v5l3 2" />}</svg>
      </span>
      <h3 className="fx-display fx-receipt__t">{title}</h3>
      <div className="fx-receipt__amt fx-mono">{amount}</div>
      <dl className="fx-receipt__l">{lines.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      {footer && <div className="fx-receipt__f">{footer}</div>}
    </article>
  );
}
