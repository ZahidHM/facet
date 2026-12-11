import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent as RKE, type PointerEvent as RPE, type ReactNode } from "react";
import { cx } from "../lib/cx";

export type SchedulerTone = "accent" | "ok" | "warn" | "bad" | "muted" | "fg";
export type SchedulerEvent = { id: string; title: string; start: Date; end: Date; allDay?: boolean; category?: string; location?: string };
export type SchedulerView = "day" | "week" | "month" | "agenda";
export type SchedulerProps = {
  events: SchedulerEvent[];
  /** Se llama al terminar de mover o redimensionar un evento (también con teclado). */
  onEventChange?: (event: SchedulerEvent) => void;
  /** Rango creado arrastrando sobre una franja vacía, con doble clic en el mes o con el botón «Nuevo». */
  onCreate?: (range: { start: Date; end: Date; allDay: boolean }) => void;
  onEventClick?: (event: SchedulerEvent) => void;
  view?: SchedulerView; defaultView?: SchedulerView; onViewChange?: (v: SchedulerView) => void;
  date?: Date; defaultDate?: Date; onDateChange?: (d: Date) => void;
  /** Color por categoría: `tone` apunta a un token del tema (accent, ok, warn, bad, muted, fg). */
  categories?: Record<string, { label: string; tone: SchedulerTone }>;
  renderEvent?: (event: SchedulerEvent) => ReactNode;
  /** Hora a la que se desplaza la rejilla al abrir (por defecto 7). */
  scrollToHour?: number;
  className?: string;
};

/* ───────── fechas (zona local, semana en lunes) ───────── */
const DAY = 864e5, SNAP = 15;
const sod = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, d.getHours(), d.getMinutes());
const addMin = (d: Date, n: number) => new Date(d.getTime() + n * 6e4);
const mon = (d: Date) => addDays(sod(d), -((d.getDay() + 6) % 7));
const same = (a: Date, b: Date) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
const dayDiff = (a: Date, b: Date) => Math.round((sod(b).getTime() - sod(a).getTime()) / DAY);
const key = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const fromKey = (k: string) => { const [y, m, d] = k.split("-").map(Number); return new Date(y!, m! - 1, d!); };
const tf = new Intl.DateTimeFormat("es", { hour: "2-digit", minute: "2-digit", hour12: false });
const wd = new Intl.DateTimeFormat("es", { weekday: "short" }), wdLong = new Intl.DateTimeFormat("es", { weekday: "long", day: "numeric", month: "long" });
const dm = new Intl.DateTimeFormat("es", { day: "numeric", month: "short" }), my = new Intl.DateTimeFormat("es", { month: "long", year: "numeric" });
const clock = (e: { start: Date; end: Date }) => `${tf.format(e.start)} – ${tf.format(e.end)}`;
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const snap = (m: number) => Math.round(m / SNAP) * SNAP;
const covers = (e: { start: Date; end: Date }, d: Date) => e.start < addDays(sod(d), 1) && e.end > sod(d) || (e.start.getTime() === e.end.getTime() && same(e.start, d));
const isAll = (e: SchedulerEvent) => e.allDay || dayDiff(e.start, e.end) >= 1 && e.end.getTime() - e.start.getTime() >= DAY;

/** Reparte los eventos solapados de un día en columnas. */
function lanes(list: { ev: SchedulerEvent; a: number; b: number }[]) {
  const out = new Map<string, { col: number; n: number }>(), s = [...list].sort((x, y) => x.a - y.a || y.b - x.b);
  let group: typeof s = [], end = -1;
  const flush = () => {
    const cols: number[] = [];
    for (const g of group) { let c = cols.findIndex((e) => e <= g.a); if (c < 0) c = cols.length; cols[c] = g.b; out.set(g.ev.id, { col: c, n: 0 }); }
    for (const g of group) out.get(g.ev.id)!.n = cols.length;
    group = [];
  };
  for (const g of s) { if (group.length && g.a >= end) { flush(); end = -1; } group.push(g); end = Math.max(end, g.b); }
  flush();
  return out;
}

type Draft = { id?: string; start: Date; end: Date; kind: "move" | "top" | "bottom" | "create" };

export function Scheduler({ events, onEventChange, onCreate, onEventClick, view, defaultView = "week", onViewChange, date, defaultDate, onDateChange, categories, renderEvent, scrollToHour = 7, className }: SchedulerProps) {
  const [vIn, setV] = useState(defaultView), [dIn, setD] = useState(() => sod(defaultDate ?? new Date()));
  const [w, setW] = useState(1000), [now, setNow] = useState(() => new Date()), [draft, setDraft] = useState<Draft | null>(null), [kb, setKb] = useState<string | null>(null), [hover, setHover] = useState<string | null>(null), [msg, setMsg] = useState("");
  const compact = w < 640, v0 = view ?? vIn, v: SchedulerView = compact && v0 === "week" ? "day" : v0, d = sod(date ?? dIn);
  const root = useRef<HTMLDivElement>(null), scroll = useRef<HTMLDivElement>(null), cols = useRef<HTMLElement[]>([]), orig = useRef<SchedulerEvent | null>(null), props = useRef({ events, onEventChange, onCreate, onEventClick });
  props.current = { events, onEventChange, onCreate, onEventClick };
  const setView = (x: SchedulerView) => { setV(x); onViewChange?.(x); }, setDate = (x: Date) => { setD(sod(x)); onDateChange?.(sod(x)); };
  const say = (s: string) => setMsg(s);

  useEffect(() => { const el = root.current!, ro = new ResizeObserver(() => setW(el.clientWidth)); ro.observe(el); setW(el.clientWidth); return () => ro.disconnect(); }, []);
  useEffect(() => { const t = setInterval(() => setNow(new Date()), 6e4); return () => clearInterval(t); }, []);
  useLayoutEffect(() => { const s = scroll.current; if (s) s.scrollTop = ((same(d, now) ? Math.max(0, now.getHours() - 1) : scrollToHour) / 24) * (s.querySelector<HTMLElement>(".fx-sch__grid")?.offsetHeight ?? 0); }, [v, compact]); // eslint-disable-line react-hooks/exhaustive-deps
  useLayoutEffect(() => { if (kb) root.current?.querySelector<HTMLElement>(`[data-evid="${CSS.escape(kb)}"]`)?.focus(); });

  const tone = (e: SchedulerEvent) => categories?.[e.category ?? ""]?.tone ?? "accent";
  const shown = useMemo(() => events.map((e) => (draft?.id === e.id ? { ...e, start: draft.start, end: draft.end } : e)), [events, draft]);

  /* ───────── navegación ───────── */
  const step = (n: number) => setDate(v === "month" ? new Date(d.getFullYear(), d.getMonth() + n, Math.min(d.getDate(), new Date(d.getFullYear(), d.getMonth() + n + 1, 0).getDate())) : addDays(d, n * (v === "day" ? 1 : v === "week" ? 7 : 14)));
  const days = v === "day" ? [d] : v === "week" ? Array.from({ length: 7 }, (_, i) => addDays(mon(d), i)) : [];
  const title = v === "month" ? cap(my.format(d)) : v === "day" ? cap(wdLong.format(d)) : (() => { const a = v === "week" ? mon(d) : d, b = addDays(a, v === "week" ? 6 : 13); return `${dm.format(a)} – ${dm.format(b)} ${b.getFullYear()}`; })();
  const onRootKey = (e: RKE) => { if ((e.target as HTMLElement).closest("input,textarea,select")) return; if (e.key === "PageUp") { e.preventDefault(); step(-1); } else if (e.key === "PageDown") { e.preventDefault(); step(1); } };
  const create = (r: { start: Date; end: Date; allDay: boolean }) => props.current.onCreate?.(r);

  /* ───────── gestos con puntero (ratón y táctil: pulsación larga) ───────── */
  const colAt = (x: number) => { let best = 0, bd = Infinity; cols.current.forEach((el, i) => { if (!el) return; const r = el.getBoundingClientRect(), dist = x < r.left ? r.left - x : x > r.right ? x - r.right : 0; if (dist < bd) { bd = dist; best = i; } }); return best; };
  const minAt = (y: number) => { const r = cols.current.find(Boolean)!.getBoundingClientRect(); return Math.max(0, Math.min(1440, ((y - r.top) / r.height) * 1440)); };
  const gesture = (e: RPE, kind: Draft["kind"] | "cell", ev: SchedulerEvent | null, ci: number) => {
    if (e.button !== 0 || kb) return;
    const touch = e.pointerType === "touch", x0 = e.clientX, y0 = e.clientY, m0 = kind === "cell" ? 0 : minAt(y0), c0 = kind === "cell" ? 0 : ci;
    let go = !touch, timer = 0, last: Draft | null = null;
    if (touch) timer = window.setTimeout(() => { go = true; navigator.vibrate?.(8); }, 350);
    const upd = (cx: number, cy: number) => {
      if (kind === "cell") { const c = document.elementFromPoint(cx, cy)?.closest<HTMLElement>("[data-date]"); if (!c || !ev) return; const n = dayDiff(ev.start, fromKey(c.dataset.date!)); last = { id: ev.id, start: addDays(ev.start, n), end: addDays(ev.end, n), kind: "move" }; setHover(c.dataset.date!); setDraft(last); return; }
      const m = minAt(cy), cj = colAt(cx);
      if (kind === "create") { const a = snap(m0), b = snap(m), s = Math.min(a, b), t = Math.max(a, b, s + SNAP), base = days[c0]!; last = { start: addMin(sod(base), s), end: addMin(sod(base), t), kind }; }
      else {
        const dm_ = snap(m - m0), dd = cj - c0, e0 = ev!;
        if (kind === "move") last = { id: e0.id, start: addMin(addDays(e0.start, dd), dm_), end: addMin(addDays(e0.end, dd), dm_), kind };
        else if (kind === "top") last = { id: e0.id, start: new Date(Math.min(addMin(e0.start, dm_).getTime(), addMin(e0.end, -SNAP).getTime())), end: e0.end, kind };
        else last = { id: e0.id, start: e0.start, end: new Date(Math.max(addMin(e0.end, dm_).getTime(), addMin(e0.start, SNAP).getTime())), kind };
      }
      setDraft(last);
    };
    const mv = (m: PointerEvent) => {
      if (!go) { if (Math.hypot(m.clientX - x0, m.clientY - y0) > 8) end(false); return; }
      if (!last && Math.hypot(m.clientX - x0, m.clientY - y0) < 4) return;
      m.preventDefault(); upd(m.clientX, m.clientY);
    };
    const nope = (t: TouchEvent) => { if (go) t.preventDefault(); };
    const end = (commit: boolean) => {
      clearTimeout(timer); removeEventListener("pointermove", mv); removeEventListener("pointerup", up); removeEventListener("pointercancel", cancel); removeEventListener("touchmove", nope); setHover(null);
      if (!commit) { setDraft(null); return; }
      setDraft(null);
      if (kind === "create") { const s0 = addMin(sod(days[c0]!), Math.floor(m0 / SNAP) * SNAP), r = last ?? { start: s0, end: addMin(s0, 60) }; if (last || !touch) create({ start: r.start, end: r.end, allDay: false }); return; }
      if (last && ev && (last.start.getTime() !== ev.start.getTime() || last.end.getTime() !== ev.end.getTime())) { props.current.onEventChange?.({ ...ev, start: last.start, end: last.end }); say(`${ev.title}: ${dm.format(last.start)}, ${clock(last)}.`); }
      else if (!last && ev) props.current.onEventClick?.(ev);
    };
    const up = () => end(true), cancel = () => end(false);
    addEventListener("pointermove", mv, { passive: false }); addEventListener("pointerup", up); addEventListener("pointercancel", cancel); addEventListener("touchmove", nope, { passive: false });
  };

  /* ───────── teclado en eventos ───────── */
  const evKey = (e: RKE, ev: SchedulerEvent) => {
    if (e.target !== e.currentTarget) return;
    const grabbed = kb === ev.id;
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      if (grabbed) { if (draft && orig.current) { props.current.onEventChange?.({ ...orig.current, start: draft.start, end: draft.end }); say(`${ev.title} guardado: ${dm.format(draft.start)}, ${clock(draft)}.`); } setKb(null); setDraft(null); }
      else if (e.key === "Enter") props.current.onEventClick?.(ev);
      else { orig.current = ev; setKb(ev.id); setDraft({ id: ev.id, start: ev.start, end: ev.end, kind: "move" }); say(`${ev.title} agarrado. Flechas para mover, Mayús con arriba o abajo para cambiar la duración, Espacio para soltar, Escape para cancelar.`); }
      return;
    }
    if (!grabbed || !draft) return;
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); setKb(null); setDraft(null); say(`Movimiento cancelado.`); return; }
    const mo = v === "month", dx = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0, dy = e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : 0;
    if (!dx && !dy) return; e.preventDefault();
    let { start, end } = draft;
    if (dx) { start = addDays(start, dx); end = addDays(end, dx); }
    else if (mo) { start = addDays(start, dy * 7); end = addDays(end, dy * 7); }
    else if (e.shiftKey) end = new Date(Math.max(addMin(end, dy * SNAP).getTime(), addMin(start, SNAP).getTime()));
    else { start = addMin(start, dy * SNAP); end = addMin(end, dy * SNAP); }
    setDraft({ ...draft, start, end }); say(`${dm.format(start)}, ${clock({ start, end })}.`);
  };

  /* ───────── piezas ───────── */
  const evBox = (ev: SchedulerEvent, extra: { style?: CSSProperties; mode: "grid" | "chip" | "row"; ci?: number; clipStart?: boolean; clipEnd?: boolean }) => {
    const live = draft?.id === ev.id, cat = categories?.[ev.category ?? ""]?.label;
    const mine = props.current.onEventChange, canDrag = !!mine && !(extra.mode === "chip" && compact) && extra.mode !== "row" && (extra.mode === "chip" || !isAll(ev));
    return (
      <div key={ev.id + (extra.ci ?? "")} role="button" tabIndex={0} data-evid={ev.id} data-tone={tone(ev)} data-mode={extra.mode} data-live={live || undefined} data-kb={kb === ev.id || undefined} data-allday={isAll(ev) || undefined}
        className="fx-sch__ev" style={extra.style} aria-roledescription={mine ? "evento movible" : undefined}
        aria-label={`${ev.title}, ${isAll(ev) ? "todo el día" : clock(ev)}, ${wdLong.format(ev.start)}${cat ? `, ${cat}` : ""}${ev.location ? `, ${ev.location}` : ""}`}
        onKeyDown={(e) => mine ? evKey(e, ev) : (e.key === "Enter" || e.key === " ") && e.target === e.currentTarget && (e.preventDefault(), props.current.onEventClick?.(ev))}
        onPointerDown={(e) => { if (canDrag && !(e.target as HTMLElement).dataset.edge) { e.stopPropagation(); gesture(e, extra.mode === "chip" ? "cell" : "move", ev, extra.ci ?? 0); } }}
        onClick={(e) => { if (!canDrag || extra.mode === "row") props.current.onEventClick?.(ev); e.stopPropagation(); }}>
        {extra.mode === "grid" && canDrag && !extra.clipStart && <span className="fx-sch__rz" data-edge="top" onPointerDown={(e) => { e.stopPropagation(); gesture(e, "top", ev, extra.ci ?? 0); }} />}
        {renderEvent ? renderEvent(ev) : extra.mode === "grid" ? (<><b className="fx-sch__et">{ev.title}</b><span className="fx-sch__em">{clock(ev)}{ev.location ? ` · ${ev.location}` : ""}</span></>)
          : extra.mode === "row" ? (<><span className="fx-sch__rt">{isAll(ev) ? "Todo el día" : clock(ev)}</span><span className="fx-sch__rn"><b>{ev.title}</b>{ev.location && <span>{ev.location}</span>}</span>{cat && <span className="fx-sch__cat">{cat}</span>}</>)
          : (<>{!isAll(ev) && <span className="fx-sch__ct">{tf.format(ev.start)}</span>}<span className="fx-sch__cn">{ev.title}</span></>)}
        {extra.mode === "grid" && canDrag && !extra.clipEnd && <span className="fx-sch__rz" data-edge="bottom" onPointerDown={(e) => { e.stopPropagation(); gesture(e, "bottom", ev, extra.ci ?? 0); }} />}
      </div>
    );
  };

  const headDay = (day: Date, i: number) => (
    <div key={"h" + i} className="fx-sch__dh" data-today={same(day, now) || undefined}>
      <span>{cap(wd.format(day).replace(".", ""))}</span>
      <button type="button" className="fx-sch__dn" aria-label={cap(wdLong.format(day))} onClick={() => { setDate(day); if (v === "week") setView("day"); }}>{day.getDate()}</button>
    </div>
  );

  const grid = () => {
    return (
      <div className="fx-sch__scroll" ref={scroll}>
        <div className="fx-sch__head" style={{ "--n": days.length } as CSSProperties}>
          <div className="fx-sch__corner" />{days.map(headDay)}
          <div className="fx-sch__gl">Todo el día</div>
          {days.map((day, i) => <div key={"a" + i} className="fx-sch__ad">{shown.filter((e) => isAll(e) && covers(e, day)).map((e) => evBox(e, { mode: "chip", ci: i }))}</div>)}
        </div>
        <div className="fx-sch__grid" style={{ "--n": days.length } as CSSProperties}>
          <div className="fx-sch__hours" aria-hidden="true">{Array.from({ length: 24 }, (_, h) => <span key={h}>{h ? `${String(h).padStart(2, "0")}:00` : ""}</span>)}</div>
          {days.map((day, i) => {
            const t0 = sod(day), t1 = addDays(t0, 1), segs = shown.filter((e) => !isAll(e) && e.start < t1 && (e.end > t0 || e.start.getTime() === t0.getTime())).map((ev) => ({ ev, a: Math.max(0, (ev.start.getTime() - t0.getTime()) / 6e4), b: Math.min(1440, Math.max((ev.end.getTime() - t0.getTime()) / 6e4, (ev.start.getTime() - t0.getTime()) / 6e4 + 20)) }));
            const L = lanes(segs), ghost = draft?.kind === "create" && same(draft.start, day);
            return (
              <div key={i} ref={(el) => { if (el) cols.current[i] = el; else delete cols.current[i]; }} className="fx-sch__col" data-today={same(day, now) || undefined} aria-label={cap(wdLong.format(day))} onPointerDown={(e) => { if (onCreate && e.target === e.currentTarget) gesture(e, "create", null, i); }}>
                {segs.map(({ ev, a, b }) => { const l = L.get(ev.id)!; return evBox(ev, { mode: "grid", ci: i, clipStart: ev.start < t0, clipEnd: ev.end > t1, style: { top: `${(a / 1440) * 100}%`, height: `${((b - a) / 1440) * 100}%`, left: `${(l.col / l.n) * 100}%`, width: `calc(${100 / l.n}% - 2px)` } }); })}
                {ghost && <div className="fx-sch__ev" data-tone="accent" data-mode="grid" data-ghost style={{ top: `${((draft!.start.getTime() - t0.getTime()) / 864e5) * 100}%`, height: `${((draft!.end.getTime() - draft!.start.getTime()) / 864e5) * 100}%`, left: 0, width: "calc(100% - 2px)" }}><b className="fx-sch__et">Nuevo evento</b><span className="fx-sch__em">{clock(draft!)}</span></div>}
                {same(day, now) && <div className="fx-sch__now" style={{ top: `${((now.getHours() * 60 + now.getMinutes()) / 1440) * 100}%` }} role="presentation"><i /></div>}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const month = () => {
    const first = new Date(d.getFullYear(), d.getMonth(), 1), start = mon(first), n = Math.ceil((dayDiff(start, new Date(d.getFullYear(), d.getMonth() + 1, 0)) + 1) / 7) * 7;
    const cells = Array.from({ length: n }, (_, i) => addDays(start, i));
    return (
      <div className="fx-sch__month" data-compact={compact || undefined}>
        <div className="fx-sch__mh">{cells.slice(0, 7).map((c, i) => <span key={i}>{cap(wd.format(c).replace(".", ""))}</span>)}</div>
        <div className="fx-sch__mg" style={{ "--rows": n / 7 } as CSSProperties}>
          {cells.map((c) => {
            const list = shown.filter((e) => covers(e, c)).sort((a, b) => +isAll(b) - +isAll(a) || +a.start - +b.start), max = compact ? 0 : 3;
            return (
              <div key={key(c)} className="fx-sch__cell" data-date={key(c)} data-out={c.getMonth() !== d.getMonth() || undefined} data-today={same(c, now) || undefined} data-sel={(compact && same(c, d)) || undefined} data-drop={hover === key(c) || undefined}
                onClick={() => compact && setDate(c)} onDoubleClick={(e) => { if (!compact && onCreate && e.target === e.currentTarget) create({ start: c, end: addDays(c, 1), allDay: true }); }}>
                <button type="button" className="fx-sch__dn" aria-label={cap(wdLong.format(c))} onClick={(e) => { e.stopPropagation(); setDate(c); if (!compact) setView("day"); }}>{c.getDate()}</button>
                {compact ? <span className="fx-sch__dots" aria-hidden="true">{list.slice(0, 3).map((e) => <i key={e.id} data-tone={tone(e)} />)}</span>
                  : <>{list.slice(0, max).map((e) => evBox(e, { mode: "chip", ci: 0 }))}{list.length > max && <button type="button" className="fx-sch__more" onClick={(e) => { e.stopPropagation(); setDate(c); setView("day"); }}>+{list.length - max} más</button>}</>}
              </div>
            );
          })}
        </div>
        {compact && <div className="fx-sch__below"><div className="fx-sch__bh"><b>{cap(wdLong.format(d))}</b>{onCreate && <button type="button" className="fx-btn fx-btn--ghost fx-btn--sm" onClick={() => create({ start: addMin(sod(d), 9 * 60), end: addMin(sod(d), 10 * 60), allDay: false })}>+ Nuevo</button>}</div>{rows([d], "Sin eventos este día")}</div>}
      </div>
    );
  };

  const rows = (list: Date[], empty: string) => {
    const any = list.some((x) => shown.some((e) => covers(e, x)));
    if (!any) return <p className="fx-sch__empty">{empty}</p>;
    return <ul className="fx-sch__agenda">{list.map((x) => { const es = shown.filter((e) => covers(e, x)).sort((a, b) => +isAll(b) - +isAll(a) || +a.start - +b.start); return es.length ? (
      <li key={key(x)} className="fx-sch__ag" data-today={same(x, now) || undefined}>
        {list.length > 1 && <div className="fx-sch__agd"><b>{x.getDate()}</b><span>{cap(wd.format(x).replace(".", ""))}</span></div>}
        <div className="fx-sch__agl">{es.map((e) => evBox(e, { mode: "row", ci: 0 }))}</div>
      </li>) : null; })}</ul>;
  };

  const legend = categories && <ul className="fx-sch__legend" aria-label="Categorías">{Object.entries(categories).map(([k, c]) => <li key={k} data-tone={c.tone}><i />{c.label}</li>)}</ul>;
  const views: [SchedulerView, string][] = [["day", "Día"], ["week", "Semana"], ["month", "Mes"], ["agenda", "Agenda"]];

  return (
    <div ref={root} className={cx("fx-sch", className)} data-view={v} data-compact={compact || undefined} data-moving={(draft && !kb) || undefined} onKeyDown={onRootKey}>
      <div className="fx-sch__bar">
        <div className="fx-sch__nav">
          <button type="button" className="fx-btn fx-btn--sm" onClick={() => setDate(new Date())}>Hoy</button>
          <button type="button" className="fx-sch__ib" aria-label="Anterior" onClick={() => step(-1)}><svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m10 3-5 5 5 5" /></svg></button>
          <button type="button" className="fx-sch__ib" aria-label="Siguiente" onClick={() => step(1)}><svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m6 3 5 5-5 5" /></svg></button>
          <h3 className="fx-sch__title" aria-live="polite">{title}</h3>
        </div>
        <div className="fx-sch__tools">
          {onCreate && !compact && <button type="button" className="fx-btn fx-btn--sm" onClick={() => { const s = new Date(d.getFullYear(), d.getMonth(), d.getDate(), same(d, now) ? Math.min(now.getHours() + 1, 22) : 9); create({ start: s, end: addMin(s, 60), allDay: false }); }}>Nuevo</button>}
          <div className="fx-sch__seg" role="group" aria-label="Vista">
            {views.filter(([k]) => !(compact && k === "week")).map(([k, l]) => <button key={k} type="button" aria-pressed={v === k} onClick={() => setView(k)}>{l}</button>)}
          </div>
        </div>
      </div>
      {v === "month" ? month() : v === "agenda" ? <div className="fx-sch__scroll fx-sch__scroll--list">{rows(Array.from({ length: 14 }, (_, i) => addDays(d, i)), "Nada programado en estas dos semanas")}</div> : grid()}
      {legend}
      <span className="fx-sch__sr" role="status" aria-live="assertive">{msg}</span>
    </div>
  );
}
