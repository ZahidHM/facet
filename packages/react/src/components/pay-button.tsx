import { useEffect, useRef, useState, type ComponentProps, type CSSProperties, type ReactNode } from "react";
import { cx } from "../lib/cx";

type Tone = "ok" | "accent" | "ink" | "bad";
export type PayButtonProps = Omit<ComponentProps<"button">, "onClick" | "title"> & {
  /** Color del botón y de la onda que cubre la pantalla al aprobarse. Un rechazo siempre usa `bad`. */
  tone?: Tone; size?: "sm" | "md" | "lg"; block?: boolean;
  /** Promesa del cobro: resuelve = aprobado, rechaza = rechazado. Sin ella simula 1,4 s. */
  onPay?: () => unknown;
  title?: string; detail?: ReactNode; errorTitle?: string; errorDetail?: ReactNode;
  /** ms que se mantiene la pantalla de resultado (clic o Esc la cierran antes). */
  hold?: number;
};

const Check = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden><circle className="fx-draw" pathLength={1} cx="12" cy="12" r="10" /><path className="fx-draw" pathLength={1} d="m7.5 12.5 3 3 6-7" /></svg>;
const Cross = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden><circle className="fx-draw" pathLength={1} cx="12" cy="12" r="10" /><path className="fx-draw" pathLength={1} d="m8.5 8.5 7 7m0-7-7 7" /></svg>;

/**
 * Botón de pago con onda de pantalla completa (como Mercado Pago): al aprobar, un círculo nace del botón y cubre todo,
 * muestra el resultado y se retira solo. La capa usa `popover` nativo (capa superior): ningún contenedor
 * con transform u overflow la recorta y hereda el tema. Respeta prefers-reduced-motion.
 */
export function PayButton({ tone = "ok", size = "md", block, onPay, title = "¡Pago aprobado!", detail, errorTitle = "Pago rechazado", errorDetail = "Revisa tu método de pago e inténtalo de nuevo.", hold = 1800, className, children, disabled, ...p }: PayButtonProps) {
  const [s, setS] = useState<"idle" | "busy" | "ok" | "bad">("idle");
  const [out, setOut] = useState(false);
  const [w, setW] = useState<number>();
  const btn = useRef<HTMLButtonElement>(null);
  const org = useRef({ x: 0, y: 0 });
  const timers = useRef<number[]>([]);
  const clear = () => { timers.current.forEach(clearTimeout); timers.current = []; };
  useEffect(() => clear, []);

  const close = () => { clear(); setOut(true); timers.current.push(window.setTimeout(() => { setS("idle"); setOut(false); setW(undefined); }, 450)); };
  const pay = async () => {
    if (s !== "idle" || !btn.current) return;
    const r = btn.current.getBoundingClientRect();
    org.current = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    setW(r.width); setS("busy");
    let ok = true;
    try { await (onPay ? onPay() : new Promise((res) => setTimeout(res, 1400))); } catch { ok = false; }
    setOut(false); setS(ok ? "ok" : "bad");
    timers.current.push(window.setTimeout(close, hold));
  };

  const { x, y } = org.current, vw = typeof innerWidth === "number" ? innerWidth : 1200, vh = typeof innerHeight === "number" ? innerHeight : 800;
  const R = Math.hypot(Math.max(x, vw - x), Math.max(y, vh - y));
  const result = s === "ok" || s === "bad";
  return (
    <>
      <button ref={btn} type="button" disabled={disabled || s !== "idle"} aria-busy={s === "busy" || undefined} onClick={pay}
        className={cx("fx-btn", "fx-pay", `fx-pay--${tone}`, size !== "md" && `fx-btn--${size}`, block && "fx-btn--block", className)} style={w ? { minWidth: w } : undefined} {...p}>
        {s === "busy" ? <><span className="fx-spin" aria-hidden />Procesando…</> : result ? <span className="fx-pay__ico">{s === "ok" ? <Check /> : <Cross />}</span> : children}
      </button>
      {result && (
        <div popover="manual" role="status" data-out={out || undefined} className={cx("fx-burst", `fx-burst--${s === "ok" ? tone : "bad"}`)}
          ref={(el) => { if (el && !el.matches(":popover-open")) (el.showPopover(), el.focus({ preventScroll: true })); }}
          onClick={close} onKeyDown={(e) => e.key === "Escape" && close()} tabIndex={-1}>
          <i className="fx-burst__disc" style={{ left: x, top: y, width: R * 2, height: R * 2 } as CSSProperties} />
          <div className="fx-burst__msg">
            {s === "ok" ? <Check /> : <Cross />}
            <h3 className="fx-display">{s === "ok" ? title : errorTitle}</h3>
            {(s === "ok" ? detail : errorDetail) && <p>{s === "ok" ? detail : errorDetail}</p>}
          </div>
        </div>
      )}
    </>
  );
}
