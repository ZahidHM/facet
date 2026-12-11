import type { ReactNode } from "react";
import { cx } from "../lib/cx";
import { Avatar } from "./avatar";

export type TimelineItem = { title: ReactNode; time: string; meta?: ReactNode; body?: ReactNode; tone?: "ok" | "warn" | "bad" | "accent" };
/** Línea de eventos (registro de un pago o un pedido, como en Stripe): punto de color, hora y detalle opcional. */
export function Timeline({ items, label = "Historial" }: { items: TimelineItem[]; label?: string }) {
  return (
    <ol className="fx-tl" aria-label={label}>
      {items.map((it, i) => (
        <li key={i} className="fx-tl__i" data-tone={it.tone ?? "accent"}>
          <span className="fx-tl__d" aria-hidden="true" />
          <div className="fx-tl__c"><p className="fx-tl__t"><span>{it.title}</span><time>{it.time}</time></p>{it.meta && <p className="fx-tl__m">{it.meta}</p>}{it.body && <div className="fx-tl__b">{it.body}</div>}</div>
        </li>
      ))}
    </ol>
  );
}

export type Movement = { name: string; note?: string; amount: number; date: string; status?: ReactNode; src?: string };
/** Lista de movimientos (Mercury, Revolut): avatar, concepto, fecha y cifra con signo y color; la cifra va alineada a la derecha en tabulares. */
export function TransactionList({ rows, currency = "EUR", locale = "es", onSelect }: { rows: Movement[]; currency?: string; locale?: string; onSelect?: (m: Movement) => void }) {
  const f = (v: number) => new Intl.NumberFormat(locale, { style: "currency", currency, signDisplay: "exceptZero", useGrouping: "always" }).format(v);
  return (
    <ul className="fx-txl">
      {rows.map((m, i) => {
        const inner = (<>
          <Avatar name={m.name} src={m.src} size="sm" />
          <span className="fx-txl__n"><b>{m.name}</b><small>{[m.note, m.date].filter(Boolean).join(" · ")}</small>{m.status && <span className="fx-txl__s">{m.status}</span>}</span>
          <span className={cx("fx-txl__a", m.amount > 0 && "fx-txl__a--in")}>{f(m.amount)}</span>
        </>);
        return <li key={i}>{onSelect ? <button className="fx-txl__r" onClick={() => onSelect(m)}>{inner}</button> : <div className="fx-txl__r">{inner}</div>}</li>;
      })}
    </ul>
  );
}

/** Control segmentado (Apple, Linear): opciones excluyentes con una pastilla que se desliza. */
export function Segmented<T extends string>({ items, value, onChange, label }: { items: { id: T; label: ReactNode }[]; value: T; onChange: (v: T) => void; label: string }) {
  const i = Math.max(0, items.findIndex((x) => x.id === value));
  return (
    <div className="fx-seg" role="radiogroup" aria-label={label} style={{ ["--n" as string]: items.length, ["--i" as string]: i }}>
      <i aria-hidden="true" />
      {items.map((x) => <button key={x.id} role="radio" aria-checked={x.id === value} onClick={() => onChange(x.id)}>{x.label}</button>)}
    </div>
  );
}

/** Estado vacío: qué falta, por qué y la acción que lo resuelve. */
export function EmptyState({ title, children, action, icon }: { title: string; children?: ReactNode; action?: ReactNode; icon?: ReactNode }) {
  return <div className="fx-empty">{icon && <span className="fx-empty__i" aria-hidden="true">{icon}</span>}<h3 className="fx-card__title">{title}</h3>{children && <p>{children}</p>}{action}</div>;
}
