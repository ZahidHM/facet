import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { cx } from "../lib/cx";

export type DateRange = { from: Date | null; to: Date | null };
const same = (a: Date, b: Date) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
const day = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
const dim = (y: number, m: number) => new Date(y, m + 1, 0).getDate();
/** Suma meses conservando el día (recortado al último del mes destino: 31 ene + 1 mes = 28/29 feb). */
const addMonths = (d: Date, n: number) => { const t = new Date(d.getFullYear(), d.getMonth() + n, 1); return new Date(t.getFullYear(), t.getMonth(), Math.min(d.getDate(), dim(t.getFullYear(), t.getMonth()))); };
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
type Level = "days" | "months" | "years";
const PAGE = 12;

/** Calendario de un mes, lunes primero (como el de reservas de Airbnb o los filtros de Stripe). `mode="range"` elige desde-hasta;
 *  `disabled` bloquea días y `marks` pone un punto en los que tienen algo (citas, pagos). Pulsar el título abre la rejilla de meses y,
 *  otra vez, la de años (de 12 en 12); los meses y años sin ningún día elegible quedan bloqueados. Teclado: flechas, RePág/AvPág
 *  (con Mayús, de año en año), Inicio/Fin e Intro; Esc vuelve a la vista anterior. */
export function Calendar({ value, onChange, mode = "single", locale = "es", disabled, marks, month: m0 }: {
  value: Date | DateRange | null; onChange: (v: any) => void; mode?: "single" | "range"; locale?: string;
  disabled?: (d: Date) => boolean; marks?: (d: Date) => boolean; month?: Date;
}) {
  const start = mode === "range" ? (value as DateRange | null)?.from : (value as Date | null);
  const [cur, setCur] = useState(() => { const b = m0 ?? start ?? new Date(); return new Date(b.getFullYear(), b.getMonth(), b.getDate()); });
  const [level, setLevel] = useState<Level>("days");
  const root = useRef<HTMLDivElement>(null), kb = useRef(false);
  const Y = cur.getFullYear(), M = cur.getMonth(), page = Math.floor(Y / PAGE) * PAGE;
  const r = mode === "range" ? (value as DateRange | null) ?? { from: null, to: null } : null;
  const now = new Date();

  const offDay = (d: Date) => !!disabled?.(d);
  const offMonth = (y: number, m: number) => { if (!disabled) return false; for (let i = 1, n = dim(y, m); i <= n; i++) if (!disabled(new Date(y, m, i))) return false; return true; };
  const offYear = (y: number) => { if (!disabled) return false; for (let m = 0; m < 12; m++) if (!offMonth(y, m)) return false; return true; };
  const off = (d: Date) => (level === "days" ? offDay(d) : level === "months" ? offMonth(d.getFullYear(), d.getMonth()) : offYear(d.getFullYear()));
  /** Desplaza por la unidad de la vista actual: día, mes o año. */
  const unit = (d: Date, n: number) => (level === "days" ? addDays(d, n) : addMonths(d, level === "months" ? n : 12 * n));
  /** Primer destino elegible partiendo de `t` y avanzando de a una unidad en `dir`; null si no hay (así no se pierde el foco). */
  const land = (t: Date, dir: number) => { for (let i = 0, lim = level === "days" ? 400 : level === "months" ? 60 : 40; i < lim; i++, t = unit(t, dir)) if (!off(t)) return t; return null; };

  const cells = useMemo(() => {
    const first = new Date(Y, M, 1), lead = (first.getDay() + 6) % 7, n = dim(Y, M);
    return Array.from({ length: Math.ceil((lead + n) / 7) * 7 }, (_, i) => { const d = i - lead + 1; return d >= 1 && d <= n ? new Date(Y, M, d) : null; });
  }, [Y, M]);
  const names = useMemo(() => Array.from({ length: 7 }, (_, i) => new Intl.DateTimeFormat(locale, { weekday: "short" }).format(new Date(2024, 0, 1 + i)).replace(".", "")), [locale]);
  const monthName = (m: number, f: "short" | "long") => new Intl.DateTimeFormat(locale, { month: f }).format(new Date(2024, m, 1));
  const title = level === "days" ? new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" }).format(cur) : level === "months" ? String(Y) : `${page} – ${page + PAGE - 1}`;

  // Celda con tabulación única: la del cursor si se puede elegir; si no, la primera elegible de la vista.
  const items: Date[] = level === "days" ? cells.filter(Boolean) as Date[] : level === "months" ? Array.from({ length: 12 }, (_, m) => new Date(Y, m, 1)) : Array.from({ length: PAGE }, (_, i) => new Date(page + i, 0, 1));
  const isCur = (d: Date) => (level === "days" ? same(d, cur) : level === "months" ? d.getMonth() === M : d.getFullYear() === Y);
  const tabbable = items.find((d) => isCur(d) && !off(d)) ?? items.find((d) => !off(d));
  useEffect(() => { if (!kb.current) return; kb.current = false; root.current?.querySelector<HTMLElement>('[tabindex="0"]')?.focus(); }, [cur, level]);

  // Si el valor cambia desde fuera (al teclear una fecha, un atajo) y cae en otro mes, la vista lo sigue.
  const st = start ? day(start) : null;
  useEffect(() => { if (start && (start.getFullYear() !== Y || start.getMonth() !== M)) { setCur(new Date(start.getFullYear(), start.getMonth(), start.getDate())); setLevel("days"); } }, [st]); // eslint-disable-line react-hooks/exhaustive-deps
  const pick = (d: Date) => {
    if (mode === "single") return onChange(d);
    if (!r!.from || r!.to) return onChange({ from: d, to: null });
    onChange(day(d) < day(r!.from) ? { from: d, to: r!.from } : { from: r!.from, to: d });
  };
  const nav = (n: number) => setCur(addMonths(cur, level === "days" ? n : level === "months" ? 12 * n : PAGE * 12 * n));
  const back = () => { if (level === "days") return false; kb.current = true; setLevel(level === "years" ? "months" : "days"); return true; };
  // Esc dentro de un popover lo gestiona antes useFloat; el selector avisa por evento para volver de vista en lugar de cerrar.
  useEffect(() => { const el = root.current; const h = () => { back(); }; el?.addEventListener("fx-cal-back", h); return () => el?.removeEventListener("fx-cal-back", h); });

  const key = (e: KeyboardEvent<HTMLElement>) => {
    if (e.key === "Escape" && back()) { e.preventDefault(); e.stopPropagation(); return; }
    const t = e.target as HTMLElement, cell = t.classList.contains("fx-cal__d") || t.classList.contains("fx-cal__c");
    let to: Date | null | undefined;
    if (e.key === "PageUp" || e.key === "PageDown") {
      const dir = e.key === "PageUp" ? -1 : 1;
      e.preventDefault(); kb.current = true;
      const jump = level === "days" ? (e.shiftKey ? addMonths(cur, 12 * dir) : addMonths(cur, dir)) : addMonths(cur, 12 * (level === "months" ? dir : PAGE * dir));
      return setCur(land(jump, dir) ?? cur);
    }
    if (!cell) return;
    const dir = ({ ArrowLeft: -1, ArrowRight: 1, ArrowUp: -1, ArrowDown: 1 } as Record<string, number>)[e.key];
    if (dir) {
      const vert = e.key === "ArrowUp" || e.key === "ArrowDown", n = vert ? (level === "days" ? 7 : 3) : 1;
      to = land(unit(cur, dir * n), dir);
    } else if (e.key === "Home" || e.key === "End") {
      const end = e.key === "End", i = level === "days" ? (cur.getDay() + 6) % 7 : level === "months" ? M : Y - page;
      const span = level === "days" ? 6 : level === "months" ? 11 : PAGE - 1;
      to = land(unit(cur, end ? span - i : -i), end ? -1 : 1);
    } else return;
    e.preventDefault();
    if (to) { kb.current = true; setCur(to); }
  };

  const covers = (y: number, m: number | null) => {
    const hit = (d?: Date | null) => !!d && d.getFullYear() === y && (m == null || d.getMonth() === m);
    return mode === "single" ? hit(start) : hit(r!.from) || hit(r!.to);
  };
  const row = (n: number, i: number) => items.slice(i * n, i * n + n);
  const label = level === "days" ? `${title}, elegir mes` : level === "months" ? `${title}, elegir año` : `${title}, volver a los días`;
  const prev = level === "days" ? "Mes anterior" : level === "months" ? "Año anterior" : "Años anteriores", next = level === "days" ? "Mes siguiente" : level === "months" ? "Año siguiente" : "Años siguientes";

  return (
    <div ref={root} className="fx-cal" role="group" aria-label={title} data-level={level} onKeyDown={key}>
      <div className="fx-cal__h">
        <button type="button" onClick={() => nav(-1)} aria-label={prev}>‹</button>
        <button type="button" className="fx-cal__t" aria-label={label} onClick={() => { kb.current = true; setLevel(level === "days" ? "months" : level === "months" ? "years" : "days"); }}><span aria-live="polite">{title}</span><i aria-hidden="true" /></button>
        <button type="button" onClick={() => nav(1)} aria-label={next}>›</button>
      </div>
      {level === "days" ? (
        <div className="fx-cal__g" role="grid">
          {names.map((n) => <span key={n} className="fx-cal__w" role="columnheader">{n}</span>)}
          {cells.map((d, i) => {
            if (!d) return <span key={i} />;
            const sel = mode === "single" ? !!start && same(d, start) : !!r!.from && same(d, r!.from) || !!r!.to && same(d, r!.to);
            const inr = r && r.from && r.to && day(d) > day(r.from) && day(d) < day(r.to);
            return <button key={i} type="button" role="gridcell" tabIndex={d === tabbable ? 0 : -1} className={cx("fx-cal__d", sel && "is-sel", inr && "is-in", same(d, now) && "is-today", marks?.(d) && "has-mark")} aria-selected={sel || undefined} aria-current={same(d, now) ? "date" : undefined} disabled={offDay(d)} onClick={() => pick(d)}>{d.getDate()}</button>;
          })}
        </div>
      ) : (
        <div className="fx-cal__m" role="grid" aria-label={level === "months" ? `Meses de ${Y}` : `Años ${title}`}>
          {[0, 1, 2, 3].map((ri) => (
            <div key={ri} className="fx-cal__r" role="row">
              {row(3, ri).map((d) => {
                const y = d.getFullYear(), m = d.getMonth(), isM = level === "months", sel = covers(y, isM ? m : null), today = y === now.getFullYear() && (!isM || m === now.getMonth());
                return (
                  <button key={y * 12 + m} type="button" role="gridcell" tabIndex={d === tabbable ? 0 : -1} className={cx("fx-cal__c", sel && "is-sel", today && "is-today")} aria-selected={sel || undefined} aria-current={today ? "date" : undefined}
                    aria-label={isM ? `${monthName(m, "long")} de ${y}` : String(y)} disabled={off(d)}
                    onClick={() => { kb.current = true; setCur(isM ? addMonths(cur, m - M) : addMonths(cur, 12 * (y - Y))); setLevel(isM ? "days" : "months"); }}>{isM ? monthName(m, "short").replace(".", "") : y}</button>
                );
              })}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
