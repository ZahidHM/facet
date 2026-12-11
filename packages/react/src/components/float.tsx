import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type RefObject } from "react";

export type Placement = "bottom-start" | "bottom" | "bottom-end" | "top-start" | "top" | "top-end" | "right-start" | "right" | "left-start" | "left";
type Anchor = RefObject<HTMLElement | null> | { x: number; y: number };

/**
 * Base de todo lo flotante (Popover, menús, Combobox, DatePicker…): la capa vive en la capa superior del navegador
 * (`popover="manual"`), así que ningún overflow la recorta. Coloca junto al ancla, se voltea si no cabe, se ajusta al
 * viewport y se recoloca al hacer scroll o resize. Cierra con Esc y clic fuera. Usa la clase `fx-pop` en el elemento.
 *   const f = useFloat({ open, anchor: btnRef, onClose: () => setOpen(false) });
 *   <div ref={f.ref} popover="manual" className="fx-pop" style={f.style}>…</div>
 */
export function useFloat({ open, anchor, onClose, placement = "bottom-start", offset = 6, matchWidth, dismiss = true }: {
  open: boolean; anchor: Anchor; onClose?: (e?: Event) => void; placement?: Placement; offset?: number; matchWidth?: boolean; dismiss?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null), [style, setStyle] = useState<CSSProperties>({});
  const place = () => {
    const p = ref.current; if (!p) return;
    const a = "x" in anchor ? { left: anchor.x, right: anchor.x, top: anchor.y, bottom: anchor.y, width: 0, height: 0 } : anchor.current?.getBoundingClientRect();
    if (!a) return;
    const [side, align = "center"] = placement.split("-") as [string, string?], pw = p.offsetWidth, ph = p.scrollHeight, W = innerWidth, H = innerHeight, m = 8;
    const room = { bottom: H - a.bottom - m, top: a.top - m, right: W - a.right - m, left: a.left - m } as Record<string, number>;
    const need = side === "top" || side === "bottom" ? Math.min(ph, 320) + offset : pw + offset, opp = { top: "bottom", bottom: "top", left: "right", right: "left" }[side]!;
    const s = room[side] < need && room[opp] > room[side] ? opp : side, vertical = s === "top" || s === "bottom";
    let left: number, top: number;
    if (vertical) {
      left = align === "start" ? a.left : align === "end" ? a.right - pw : a.left + a.width / 2 - pw / 2;
      top = s === "bottom" ? a.bottom + offset : a.top - offset - Math.min(ph, room.top - offset);
    } else {
      top = align === "start" ? a.top : a.top + a.height / 2 - ph / 2;
      left = s === "right" ? a.right + offset : a.left - offset - pw;
    }
    left = Math.min(Math.max(m, left), Math.max(m, W - pw - m));
    const maxHeight = Math.max(120, vertical ? room[s] - offset : H - 2 * m);
    top = Math.min(Math.max(m, top), Math.max(m, H - Math.min(ph, maxHeight) - m));
    setStyle({ left, top, maxHeight, ...(matchWidth && !("x" in anchor) ? { minWidth: a.width } : {}), transformOrigin: `${vertical ? (align === "end" ? "right" : align === "start" ? "left" : "center") : s === "right" ? "left" : "right"} ${s === "bottom" ? "top" : s === "top" ? "bottom" : "center"}` });
  };
  useLayoutEffect(() => {
    const p = ref.current; if (!p) return;
    if (open) { if (!p.matches(":popover-open")) p.showPopover(); place(); } else if (p.matches(":popover-open")) p.hidePopover();
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!open) return;
    const away = (e: Event) => { if (!dismiss) return; const t = e.target as Node; if (!ref.current?.contains(t) && !("current" in anchor && anchor.current?.contains(t))) onClose?.(e); };
    const esc = (e: KeyboardEvent) => { if (dismiss && e.key === "Escape") { e.stopPropagation(); onClose?.(e); } };
    const re = (e: Event) => { if (e.type === "scroll" && ref.current?.contains(e.target as Node)) return; place(); };
    addEventListener("pointerdown", away, true); addEventListener("keydown", esc, true); addEventListener("resize", re); addEventListener("scroll", re, true);
    const ro = ref.current && new ResizeObserver(place); if (ro && ref.current) ro.observe(ref.current);
    return () => { removeEventListener("pointerdown", away, true); removeEventListener("keydown", esc, true); removeEventListener("resize", re); removeEventListener("scroll", re, true); ro?.disconnect(); };
  }, [open, dismiss]); // eslint-disable-line react-hooks/exhaustive-deps
  return { ref, style, place };
}
