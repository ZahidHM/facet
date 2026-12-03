import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

/**
 * Isla dinámica: pastilla que se expande. Controlada (open/onOpenChange) o autónoma. Esc o clic fuera la cierran.
 * `height="auto"` mide el contenido expandido: nunca se corta, sea cual sea el ancho o el tamaño de fuente del dispositivo.
 */
export function Island({ compact, expanded, open, onOpenChange, width = 340, height = 124, compactWidth, label = "Isla" }: { compact: ReactNode; expanded: ReactNode; open?: boolean; onOpenChange?: (o: boolean) => void; width?: number; height?: number | "auto"; compactWidth?: number; label?: string }) {
  const [own, setOwn] = useState(false);
  const isOpen = open ?? own;
  const set = onOpenChange ?? setOwn;
  const root = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [measured, setMeasured] = useState(180);
  useEffect(() => {
    if (!isOpen) return;
    const away = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) set(false); };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [isOpen]); // eslint-disable-line react-hooks/exhaustive-deps
  useLayoutEffect(() => {
    if (height !== "auto" || !inner.current) return;
    const el = inner.current, ro = new ResizeObserver(() => setMeasured(el.offsetHeight + 28));
    ro.observe(el); setMeasured(el.offsetHeight + 28);
    return () => ro.disconnect();
  }, [height]);
  const h = height === "auto" ? measured : height;
  const style = { "--w-open": `${width}px`, "--h-open": `${h}px`, ...(compactWidth ? { "--w": `${compactWidth}px` } : {}) } as CSSProperties;
  return (
    <div ref={root} className="fx-island" data-open={isOpen} role="group" aria-label={label} onKeyDown={(e) => e.key === "Escape" && set(false)} style={style}>
      <button type="button" className="fx-island__c" aria-expanded={isOpen} tabIndex={isOpen ? -1 : 0} onClick={() => set(true)}>{compact}</button>
      <div className="fx-island__e" inert={!isOpen}><div ref={inner} className="fx-island__in">{expanded}</div></div>
    </div>
  );
}
