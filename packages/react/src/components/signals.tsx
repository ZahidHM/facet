import { useEffect, useRef, useState, type ReactNode } from "react";
import { cx } from "../lib/cx";
import { useFloat } from "./float";
import { Avatar } from "./avatar";
import { Sparkline } from "./charts2";

type When = Date | string | number;
const rtf = new Intl.RelativeTimeFormat("es", { numeric: "auto" });
const rel = (t: When) => {
  const s = (+new Date(t) - Date.now()) / 1000, a = Math.abs(s);
  return a < 45 ? "ahora" : a < 3600 ? rtf.format(Math.round(s / 60), "minute") : a < 86400 ? rtf.format(Math.round(s / 3600), "hour") : a < 604800 ? rtf.format(Math.round(s / 86400), "day") : new Date(t).toLocaleDateString("es", { day: "numeric", month: "short" });
};
const day = (t: When) => { const d = new Date(t), m = new Date(); m.setHours(0, 0, 0, 0); const k = Math.round((+m - new Date(d).setHours(0, 0, 0, 0)) / 864e5); return k === 0 ? "Hoy" : k === 1 ? "Ayer" : d.toLocaleDateString("es", { weekday: "long", day: "numeric", month: "long" }); };
const full = (t: When) => new Date(t).toLocaleString("es", { dateStyle: "medium", timeStyle: "short" });

/* ───────────── NotificationCenter ───────────── */
export type Notice = { id: string; title: string; body?: string; time: When; read?: boolean; /** persona que la origina → avatar */ who?: string; tone?: "ok" | "warn" | "bad" };
/** Campana con contador y bandeja (Todas / No leídas, agrupadas por día). Controlada: tú guardas `read` y respondes a `onRead`/`onReadAll`. */
export function NotificationCenter({ items, onRead, onReadAll, onOpen, label = "Notificaciones", className }: {
  items: Notice[]; onRead?: (id: string) => void; onReadAll?: () => void; onOpen?: (n: Notice) => void; label?: string; className?: string;
}) {
  const [open, setOpen] = useState(false), [tab, setTab] = useState<"all" | "unread">("all"), btn = useRef<HTMLButtonElement>(null), tabs = useRef<HTMLDivElement>(null);
  const close = () => { setOpen(false); btn.current?.focus(); };
  const f = useFloat({ open, anchor: btn, onClose: close, placement: "bottom-end" });
  const unread = items.filter((n) => !n.read).length, list = (tab === "unread" ? items.filter((n) => !n.read) : items).slice().sort((a, b) => +new Date(b.time) - +new Date(a.time));
  const groups: [string, Notice[]][] = [];
  list.forEach((n) => { const g = day(n.time), last = groups[groups.length - 1]; if (last?.[0] === g) last[1].push(n); else groups.push([g, [n]]); });
  useEffect(() => { if (open) tabs.current?.querySelector<HTMLElement>('[aria-selected="true"]')?.focus(); }, [open]);
  const tabKey = (e: React.KeyboardEvent) => { if (e.key === "ArrowRight" || e.key === "ArrowLeft" || e.key === "Home" || e.key === "End") { e.preventDefault(); const t = tab === "all" ? "unread" : "all"; setTab(t); requestAnimationFrame(() => tabs.current?.querySelector<HTMLElement>('[aria-selected="true"]')?.focus()); } };
  return (
    <>
      <button ref={btn} type="button" className={cx("fx-btn fx-btn--ghost fx-btn--icon fx-k-bell", className)} aria-label={unread ? `${label}, ${unread} sin leer` : label} aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(!open)}>
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 9a6 6 0 0 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9Z" /><path d="M10 20a2 2 0 0 0 4 0" /></svg>
        {unread > 0 && <span className="fx-k-bell__n" aria-hidden="true">{unread > 9 ? "9+" : unread}</span>}
      </button>
      <div ref={f.ref} popover="manual" className="fx-pop fx-k-inbox" style={f.style} role="dialog" aria-label={label}
        onBlur={(e) => { const t = e.relatedTarget as Node | null; if (open && t && !e.currentTarget.contains(t) && t !== btn.current) setOpen(false); }}>
        <header className="fx-k-inbox__head">
          <div ref={tabs} role="tablist" aria-label={label} onKeyDown={tabKey}>
            {(["all", "unread"] as const).map((t) => <button key={t} type="button" role="tab" id={`fx-k-t-${t}`} aria-selected={tab === t} tabIndex={tab === t ? 0 : -1} onClick={() => setTab(t)}>{t === "all" ? "Todas" : `No leídas${unread ? ` (${unread})` : ""}`}</button>)}
          </div>
          <button type="button" className="fx-k-inbox__all" disabled={!unread} onClick={onReadAll}>Marcar todas como leídas</button>
        </header>
        <div role="tabpanel" aria-labelledby={`fx-k-t-${tab}`} className="fx-k-inbox__body">
          {!groups.length ? <p className="fx-k-empty">{tab === "unread" ? "Estás al día. No hay notificaciones sin leer." : "Aún no tienes notificaciones."}</p>
            : groups.map(([g, ns]) => (
              <section key={g} aria-label={g}>
                <h3 className="fx-pop__lbl">{g}</h3>
                <ul>{ns.map((n) => (
                  <li key={n.id}><button type="button" className="fx-k-note" data-unread={!n.read || undefined} onClick={() => { if (!n.read) onRead?.(n.id); onOpen?.(n); }}>
                    {n.who ? <Avatar name={n.who} size="sm" /> : <span className="fx-k-note__ico" data-tone={n.tone ?? "ok"} aria-hidden="true" />}
                    <span className="fx-k-note__t"><b>{n.title}</b>{n.body && <span>{n.body}</span>}<time dateTime={new Date(n.time).toISOString()} title={full(n.time)}>{rel(n.time)}</time></span>
                    {!n.read && <i className="fx-k-note__dot" aria-label="Sin leer" />}
                  </button></li>
                ))}</ul>
              </section>
            ))}
        </div>
      </div>
    </>
  );
}

/* ───────────── ActivityFeed ───────────── */
export type Activity = { id: string; who: string; avatar?: string; action: ReactNode; target?: ReactNode; time: When; type?: "create" | "update" | "comment" | "payment" | "alert"; detail?: ReactNode };
const ICON: Record<string, string> = { create: "M8 3v10M3 8h10", update: "M3 13l.5-3L10.5 3l2.5 2.5-7 7L3 13Z", comment: "M3 4h10v6H8l-3 3v-3H3V4Z", payment: "M2.5 4.5h11v7h-11v-7ZM2.5 7h11", alert: "M8 3.5v5M8 11.5v.5" };
/** Línea de actividad con avatares y tipo de evento. Muestra `initial` y "Ver más" revela `step` más (el foco pasa al primero nuevo). */
export function ActivityFeed({ items, initial = 5, step = 5, label = "Actividad", className }: { items: Activity[]; initial?: number; step?: number; label?: string; className?: string }) {
  const [n, setN] = useState(initial), firstNew = useRef<HTMLLIElement>(null), prev = useRef(initial);
  useEffect(() => { if (n > prev.current) firstNew.current?.focus(); prev.current = n; }, [n]);
  const shown = items.slice(0, n);
  return (
    <div className={cx("fx-k fx-k-feed", className)}>
      <ol aria-label={label}>
        {shown.map((a, i) => (
          <li key={a.id} ref={i === prev.current ? firstNew : undefined} tabIndex={-1} className="fx-k-feed__it">
            <span className="fx-k-feed__mk" data-type={a.type ?? "update"} aria-hidden="true"><svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d={ICON[a.type ?? "update"]} /></svg></span>
            <div className="fx-k-feed__main">
              <p><Avatar name={a.who} src={a.avatar} size="sm" /><span><b>{a.who}</b> {a.action}{a.target && <> <b>{a.target}</b></>}</span><time dateTime={new Date(a.time).toISOString()} title={full(a.time)}>{rel(a.time)}</time></p>
              {a.detail && <div className="fx-k-feed__detail">{a.detail}</div>}
            </div>
          </li>
        ))}
      </ol>
      {n < items.length && <button type="button" className="fx-btn fx-btn--ghost fx-btn--sm" onClick={() => setN(n + step)}>Ver más ({items.length - n})</button>}
    </div>
  );
}

/* ───────────── StatTrend ───────────── */
/** Valor + variación + sparkline. `delta` en %, `goodWhen` indica si subir es bueno (por defecto sí). */
export function StatTrend({ label, value, delta, data, goodWhen = "up", period, className }: { label: string; value: ReactNode; delta?: number; data?: number[]; goodWhen?: "up" | "down"; period?: string; className?: string }) {
  const good = delta === undefined ? undefined : (delta >= 0) === (goodWhen === "up");
  return (
    <div className={cx("fx-k fx-k-stat", className)}>
      <div><span className="fx-muted">{label}</span><div className="fx-stat__value">{value}</div>
        {delta !== undefined && <span className={cx("fx-delta", good ? "fx-delta--up" : "fx-delta--down")}><span aria-hidden="true">{delta >= 0 ? "▲" : "▼"}</span> {Math.abs(delta)}%<span className="fx-k-sr"> {delta >= 0 ? "más" : "menos"}</span>{period && <span className="fx-muted"> {period}</span>}</span>}
      </div>
      {data && <Sparkline data={data} tone={good === undefined ? "accent" : good ? "ok" : "bad"} width={96} height={36} area label={`${label}: tendencia`} />}
    </div>
  );
}
