import { useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { cx } from "../lib/cx";

export type TabItem = { id: string; label: ReactNode; content?: ReactNode };
export function Tabs({ items, variant = "line", defaultId, onChange }: { items: TabItem[]; variant?: "line" | "pill" | "segmented"; defaultId?: string; onChange?: (id: string) => void }) {
  const [cur, setCur] = useState(defaultId ?? items[0].id);
  const uid = useId();
  const pick = (id: string) => { setCur(id); onChange?.(id); };
  const onKey = (e: KeyboardEvent) => {
    const i = items.findIndex((t) => t.id === cur), d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (d) { e.preventDefault(); const n = items[(i + d + items.length) % items.length]; pick(n.id); document.getElementById(`${uid}-${n.id}`)?.focus(); }
  };
  // indicador deslizante: mide la pestaña activa y se traslada hasta ella
  const list = useRef<HTMLDivElement>(null);
  const [ink, setInk] = useState<{ x: number; w: number } | null>(null);
  useLayoutEffect(() => {
    const l = list.current; if (!l) return;
    const m = () => { const el = l.querySelector<HTMLElement>('[aria-selected="true"]'); if (el) setInk({ x: el.offsetLeft, w: el.offsetWidth }); };
    m(); const ro = new ResizeObserver(m); ro.observe(l); l.querySelectorAll(".fx-tab").forEach((t) => ro.observe(t));
    return () => ro.disconnect();
  }, [cur, items.length]);
  const active = items.find((t) => t.id === cur);
  return (
    <div className={cx("fx-tabs", `fx-tabs--${variant}`)}>
      <div role="tablist" className="fx-tabs__list" ref={list} onKeyDown={onKey}>
        {ink && <i className="fx-tabs__ink" aria-hidden style={{ transform: `translateX(${ink.x}px)`, width: ink.w }} />}
        {items.map((t) => <button key={t.id} id={`${uid}-${t.id}`} role="tab" type="button" className="fx-tab" aria-selected={t.id === cur} tabIndex={t.id === cur ? 0 : -1} onClick={() => pick(t.id)}>{t.label}</button>)}
      </div>
      {active?.content && <div role="tabpanel" aria-labelledby={`${uid}-${cur}`} className="fx-tabs__panel">{active.content}</div>}
    </div>
  );
}
