import { useLayoutEffect, useId, useRef, useState, type KeyboardEvent as RKE, type PointerEvent as RPE, type ReactNode } from "react";
import { cx } from "../lib/cx";

export type KanbanCard = { id: string; title: string; description?: string; tags?: string[] };
export type KanbanColumn<C extends KanbanCard = KanbanCard> = {
  id: string; title: string; cards: C[];
  /** Límite de trabajo en curso: al superarlo la columna se marca. */
  wip?: number;
  /** Estado inicial plegado. */
  collapsed?: boolean;
};

export type KanbanProps<C extends KanbanCard = KanbanCard> = {
  columns: KanbanColumn<C>[];
  onChange: (columns: KanbanColumn<C>[]) => void;
  /** Contenido de la tarjeta; el asa de arrastre y el foco los pone Kanban. */
  renderCard?: (card: C, s: { dragging: boolean; column: KanbanColumn<C> }) => ReactNode;
  /** Muestra «Añadir tarjeta» al pie de cada columna. */
  addable?: boolean;
  /** Crea la tarjeta a partir del texto escrito (por defecto `{ id, title }`). */
  createCard?: (columnId: string, title: string) => C;
  onCardClick?: (card: C, column: KanbanColumn<C>) => void;
  emptyText?: string;
  label?: string; className?: string; disabled?: boolean;
};

type Cols<C extends KanbanCard> = KanbanColumn<C>[];
const sig = (cols: Cols<any>) => cols.map((c) => `${c.id}:${c.cards.map((k) => k.id).join(",")}`).join("|");
const find = <C extends KanbanCard>(cols: Cols<C>, id: string) => { for (let c = 0; c < cols.length; c++) { const i = cols[c]!.cards.findIndex((k) => k.id === id); if (i >= 0) return [c, i] as const; } return null; };
/** Saca la tarjeta de donde esté y la inserta en `idx` de la columna (índice sobre la lista sin ella). */
function place<C extends KanbanCard>(cols: Cols<C>, id: string, colId: string, idx: number): Cols<C> {
  const at = find(cols, id); if (!at) return cols;
  const card = cols[at[0]]!.cards[at[1]]!;
  return cols.map((c) => {
    const cards = c.cards.filter((k) => k.id !== id);
    if (c.id === colId) cards.splice(Math.max(0, Math.min(cards.length, idx)), 0, card);
    return { ...c, cards };
  });
}

export function Kanban<C extends KanbanCard = KanbanCard>({ columns, onChange, renderCard, addable, createCard, onCardClick, emptyText = "Sin tarjetas", label = "Tablero", className, disabled }: KanbanProps<C>) {
  const [draft, setDraft] = useState<Cols<C> | null>(null), [act, setAct] = useState<{ id: string; kbd: boolean } | null>(null);
  const [ghost, setGhost] = useState<{ card: C; x: number; y: number; w: number; h: number } | null>(null);
  const [folded, setFolded] = useState(() => new Set(columns.filter((c) => c.collapsed).map((c) => c.id)));
  const [adding, setAdding] = useState<string | null>(null), [text, setText] = useState(""), [focusId, setFocusId] = useState<string | null>(null), [msg, setMsg] = useState("");
  const [overCol, setOverCol] = useState<string | null>(null);
  const cols = draft ?? columns, colsRef = useRef(cols); colsRef.current = cols;
  const props = useRef({ columns, onChange }); props.current = { columns, onChange };
  const foldRef = useRef(folded); foldRef.current = folded;
  const root = useRef<HTMLDivElement>(null), board = useRef<HTMLDivElement>(null), hint = useId(), uid = useRef(0);
  const cardEls = useRef(new Map<string, HTMLElement>()), colEls = useRef(new Map<string, HTMLElement>()), bodyEls = useRef(new Map<string, HTMLElement>());
  const drag = useRef<{ id: string; gx: number; gy: number; w: number; h: number; px: number; py: number; sx: number; sy: number; started: boolean; raf: number } | null>(null);
  const say = (s: string) => setMsg(s);
  const colOf = (id: string) => cols.find((c) => c.cards.some((k) => k.id === id));

  useLayoutEffect(() => { if (act?.kbd) cardEls.current.get(act.id)?.focus(); });

  const begin = (id: string, kbd: boolean) => {
    const at = find(columns, id)!, col = columns[at[0]]!;
    setDraft(columns); setAct({ id, kbd });
    if (kbd) say(`${col.cards[at[1]]!.title} agarrada. Columna ${col.title}, posición ${at[1] + 1} de ${col.cards.length}. Flechas para mover, Espacio para soltar, Escape para cancelar.`);
  };
  const finish = (commit: boolean) => {
    const d = drag.current; if (d) cancelAnimationFrame(d.raf); drag.current = null;
    if (!act && !d) return;
    const id = (act?.id ?? d?.id)!, cur = colsRef.current, base = props.current.columns;
    const at = find(commit ? cur : base, id), col = at && (commit ? cur : base)[at[0]];
    setDraft(null); setAct(null); setGhost(null); setOverCol(null);
    if (!at || !col) return;
    const nm = col.cards[at[1]]!.title;
    if (commit) { if (sig(cur) !== sig(base)) props.current.onChange(cur); say(`${nm} soltada en ${col.title}, posición ${at[1] + 1} de ${col.cards.length}.`); }
    else say(`Movimiento cancelado. ${nm} vuelve a ${col.title}.`);
  };
  const finRef = useRef(finish); finRef.current = finish;

  const move = (id: string, colId: string, idx: number) => {
    const next = place(colsRef.current, id, colId, idx);
    if (sig(next) === sig(colsRef.current)) return null;
    colsRef.current = next; setDraft(next); return next;
  };

  /** Columna e índice bajo el puntero. */
  const hit = (px: number, py: number) => {
    const d = drag.current; if (!d) return;
    let best: string | null = null, bd = Infinity;
    colEls.current.forEach((el, id) => { const r = el.getBoundingClientRect(), dist = px < r.left ? r.left - px : px > r.right ? px - r.right : 0; if (dist < bd) { bd = dist; best = id; } });
    if (!best) return; setOverCol(best);
    const col = colsRef.current.find((c) => c.id === best)!, rest = col.cards.filter((k) => k.id !== d.id);
    let idx = rest.length;
    if (!foldRef.current.has(best)) { idx = 0; for (const k of rest) { const r = cardEls.current.get(k.id)?.getBoundingClientRect(); if (r && r.top + r.height / 2 < py) idx++; } }
    move(d.id, best, idx);
  };
  const frame = () => { // autoscroll al arrastrar cerca de los bordes + recolocación
    const d = drag.current; if (!d?.started) return;
    const edge = 56, push = (dist: number) => Math.ceil(((edge - dist) / edge) * 16);
    const b = board.current; if (b) { const r = b.getBoundingClientRect(); if (d.px < r.left + edge) b.scrollLeft -= push(d.px - r.left); else if (d.px > r.right - edge) b.scrollLeft += push(r.right - d.px); }
    colEls.current.forEach((el, id) => {
      const r = el.getBoundingClientRect(), body = bodyEls.current.get(id); if (!body || d.px < r.left || d.px > r.right) return;
      const br = body.getBoundingClientRect();
      if (d.py < br.top + edge && d.py > br.top - edge) body.scrollTop -= push(Math.max(0, d.py - br.top)); else if (d.py > br.bottom - edge && d.py < br.bottom + edge) body.scrollTop += push(Math.max(0, br.bottom - d.py));
    });
    hit(d.px, d.py); d.raf = requestAnimationFrame(frame);
  };

  const down = (e: RPE<HTMLElement>, card: C) => {
    if (disabled || e.button !== 0 || act || e.isPrimary === false) return;
    const t = e.target as HTMLElement, grip = !!t.closest("[data-grip]");
    if ((t.closest("button,input,textarea,select,a") && !grip) || (e.pointerType === "touch" && !grip)) return;
    const el = e.currentTarget, r = el.getBoundingClientRect();
    drag.current = { id: card.id, gx: e.clientX - r.left, gy: e.clientY - r.top, w: r.width, h: r.height, px: e.clientX, py: e.clientY, sx: e.clientX, sy: e.clientY, started: false, raf: 0 };
    const mv = (ev: PointerEvent) => {
      const d = drag.current; if (!d) return; d.px = ev.clientX; d.py = ev.clientY;
      if (!d.started) { if (Math.hypot(d.px - d.sx, d.py - d.sy) < 4) return; d.started = true; begin(card.id, false); d.raf = requestAnimationFrame(frame); }
      ev.preventDefault();
      const rr = root.current!.getBoundingClientRect();
      setGhost({ card, x: d.px - d.gx - rr.left, y: d.py - d.gy - rr.top, w: d.w, h: d.h });
    };
    const stop = (ev: PointerEvent | Event) => {
      removeEventListener("pointermove", mv); removeEventListener("pointerup", stop); removeEventListener("pointercancel", stop); removeEventListener("touchmove", noScroll);
      const d = drag.current; if (!d?.started) { drag.current = null; return; }
      finRef.current(ev.type !== "pointercancel");
    };
    const noScroll = (ev: TouchEvent) => { if (drag.current?.started) ev.preventDefault(); };
    addEventListener("pointermove", mv, { passive: false }); addEventListener("pointerup", stop); addEventListener("pointercancel", stop); addEventListener("touchmove", noScroll, { passive: false });
  };

  const focusNeighbour = (ci: number, i: number, dc: number, di: number) => {
    let c = ci + dc, k = i + di;
    if (dc) { while (cols[c] && (folded.has(cols[c]!.id) || !cols[c]!.cards.length)) c += dc; k = Math.min(i, (cols[c]?.cards.length ?? 1) - 1); }
    const target = cols[c]?.cards[k]; if (target) cardEls.current.get(target.id)?.focus();
  };
  const onKey = (e: RKE<HTMLElement>, card: C) => {
    if (disabled || e.target !== e.currentTarget) return;
    const at = find(cols, card.id)!, [ci, i] = at, col = cols[ci]!, grabbed = act?.id === card.id;
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      if (grabbed) finish(true); else if (e.key === "Enter" && onCardClick) onCardClick(card, col); else begin(card.id, true);
      return;
    }
    if (!grabbed) {
      const dc = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0, di = e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : 0;
      if (dc || di) { e.preventDefault(); focusNeighbour(ci, i, dc, di); }
      return;
    }
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); finish(false); return; }
    let to = col.id, idx = i;
    if (e.key === "ArrowUp") idx = i - 1; else if (e.key === "ArrowDown") idx = i + 1; else if (e.key === "Home") idx = 0; else if (e.key === "End") idx = col.cards.length;
    else if (e.key === "ArrowLeft" || e.key === "ArrowRight") { const n = cols[ci + (e.key === "ArrowRight" ? 1 : -1)]; if (!n) return e.preventDefault(); to = n.id; idx = Math.min(i, n.cards.length); }
    else return;
    e.preventDefault();
    const next = move(card.id, to, Math.max(0, Math.min(cols.find((c) => c.id === to)!.cards.length - (to === col.id ? 1 : 0), idx)));
    if (next) { const p = find(next, card.id)!, c = next[p[0]]!; say(`${card.title} movida a ${c.title}, posición ${p[1] + 1} de ${c.cards.length}.${c.wip && c.cards.length > c.wip ? ` Límite de ${c.wip} superado.` : ""}`); }
  };

  const submit = (col: KanbanColumn<C>) => {
    const title = text.trim(); if (!title) return;
    const card = createCard ? createCard(col.id, title) : ({ id: `kb-${Date.now().toString(36)}-${uid.current++}`, title } as C);
    onChange(columns.map((c) => (c.id === col.id ? { ...c, cards: [...c.cards, card] } : c)));
    setText(""); say(`Tarjeta «${title}» añadida a ${col.title}.`);
  };

  const body = (card: C, col: KanbanColumn<C>, dragging: boolean) => renderCard ? renderCard(card, { dragging, column: col }) : (
    <>
      <span className="fx-kb__title">{card.title}</span>
      {card.description && <span className="fx-kb__desc">{card.description}</span>}
      {!!card.tags?.length && <span className="fx-kb__tags">{card.tags.map((t) => <span key={t} className="fx-kb__tag">{t}</span>)}</span>}
    </>
  );

  return (
    <div ref={root} className={cx("fx-kb", className)} data-moving={(act && !act.kbd) || undefined}>
      <div ref={board} className="fx-kb__board" role="group" aria-label={label}>
        {cols.map((col, ci) => {
          const over = !!col.wip && col.cards.length > col.wip, shut = folded.has(col.id);
          return (
            <section key={col.id} ref={(el) => { if (el) colEls.current.set(col.id, el); else colEls.current.delete(col.id); }} className="fx-kb__col" data-collapsed={shut || undefined} data-over={over || undefined} data-target={(act && !act.kbd && overCol === col.id) || undefined}
              aria-label={`${col.title}, ${col.cards.length} ${col.cards.length === 1 ? "tarjeta" : "tarjetas"}${col.wip ? `, límite ${col.wip}` : ""}${over ? " superado" : ""}`}>
              <div className="fx-kb__hd">
                <h3 className="fx-kb__name">
                  <button type="button" className="fx-kb__fold" aria-expanded={!shut} onClick={() => setFolded((s) => { const n = new Set(s); if (n.has(col.id)) n.delete(col.id); else n.add(col.id); return n; })}>
                    <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m4 6 4 4 4-4" /></svg>
                    <span>{col.title}</span>
                  </button>
                </h3>
                <span className="fx-kb__count" title={col.wip ? (over ? "Límite superado" : "Límite de trabajo en curso") : undefined}>{col.cards.length}{col.wip ? `/${col.wip}` : ""}</span>
              </div>
              {!shut && (
                <>
                  <div ref={(el) => { if (el) bodyEls.current.set(col.id, el); else bodyEls.current.delete(col.id); }} className="fx-kb__body">
                    <ul className="fx-kb__list">
                      {col.cards.map((card, i) => {
                        const grabbed = act?.id === card.id, first = ci === cols.findIndex((c) => c.cards.length > 0) && i === 0;
                        return (
                          <li key={card.id} ref={(el) => { if (el) cardEls.current.set(card.id, el); else cardEls.current.delete(card.id); }} className="fx-kb__card" tabIndex={disabled ? -1 : (focusId ? focusId === card.id : first) ? 0 : -1}
                            data-grabbed={grabbed || undefined} data-hole={(grabbed && !act!.kbd) || undefined} aria-roledescription="tarjeta arrastrable" aria-describedby={hint} aria-label={`${card.title}. ${col.title}, posición ${i + 1} de ${col.cards.length}`}
                            onFocus={(e) => { if (e.target === e.currentTarget) setFocusId(card.id); }} onKeyDown={(e) => onKey(e, card)} onPointerDown={(e) => down(e, card)}
                            onBlur={() => setTimeout(() => { if (act?.kbd && act.id === card.id && document.activeElement !== cardEls.current.get(card.id)) finish(true); }, 0)}
                            onClick={(e) => { if (onCardClick && !(e.target as HTMLElement).closest("[data-grip]")) onCardClick(card, col); }}>
                            <span className="fx-kb__grip" data-grip aria-hidden="true"><svg viewBox="0 0 16 16" width="14" height="14" fill="currentColor"><circle cx="5.5" cy="4" r="1.2" /><circle cx="10.5" cy="4" r="1.2" /><circle cx="5.5" cy="8" r="1.2" /><circle cx="10.5" cy="8" r="1.2" /><circle cx="5.5" cy="12" r="1.2" /><circle cx="10.5" cy="12" r="1.2" /></svg></span>
                            <div className="fx-kb__inner">{body(card, col, grabbed)}</div>
                          </li>
                        );
                      })}
                    </ul>
                    {!col.cards.length && <p className="fx-kb__empty">{emptyText}</p>}
                  </div>
                  {addable && !disabled && (adding === col.id ? (
                    <form className="fx-kb__add" onSubmit={(e) => { e.preventDefault(); submit(col); }}>
                      <input className="fx-input" autoFocus value={text} onChange={(e) => setText(e.target.value)} placeholder="Título de la tarjeta" aria-label={`Nueva tarjeta en ${col.title}`}
                        onKeyDown={(e) => { if (e.key === "Escape") { e.stopPropagation(); setAdding(null); setText(""); } }} onBlur={() => { if (!text.trim()) setAdding(null); }} />
                      <span className="fx-kb__addrow"><button type="submit" className="fx-btn fx-btn--primary fx-btn--sm">Añadir</button><button type="button" className="fx-btn fx-btn--ghost fx-btn--sm" onClick={() => { setAdding(null); setText(""); }}>Cancelar</button></span>
                    </form>
                  ) : <button type="button" className="fx-kb__addbtn" onClick={() => { setAdding(col.id); setText(""); }}>+ Añadir tarjeta</button>)}
                </>
              )}
            </section>
          );
        })}
      </div>
      {ghost && <div className="fx-kb__ghost" style={{ width: ghost.w, height: ghost.h, transform: `translate(${ghost.x}px, ${ghost.y}px)` }} aria-hidden="true"><div className="fx-kb__card" data-ghost><div className="fx-kb__inner">{body(ghost.card, colOf(ghost.card.id) ?? cols[0]!, true)}</div></div></div>}
      <span id={hint} className="fx-kb__sr">Pulsa Espacio para agarrar la tarjeta, las flechas para moverla entre columnas y posiciones, Espacio para soltar y Escape para cancelar.</span>
      <span className="fx-kb__sr" role="status" aria-live="assertive">{msg}</span>
    </div>
  );
}
