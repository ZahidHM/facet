import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

/** Isla dinámica: pastilla que se expande con resorte. Controlada (open/onOpenChange) o autónoma. Esc o clic fuera la cierran. */
export function Island({ compact, expanded, open, onOpenChange, width = 340, height = 124, label = "Isla" }: { compact: ReactNode; expanded: ReactNode; open?: boolean; onOpenChange?: (o: boolean) => void; width?: number; height?: number; label?: string }) {
  const [own, setOwn] = useState(false);
  const isOpen = open ?? own;
  const set = onOpenChange ?? setOwn;
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!isOpen) return;
    const away = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) set(false); };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [isOpen]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div ref={root} className="fx-island" data-open={isOpen} role="group" aria-label={label} onKeyDown={(e) => e.key === "Escape" && set(false)} style={{ "--w-open": `${width}px`, "--h-open": `${height}px` } as CSSProperties}>
      <button type="button" className="fx-island__c" aria-expanded={isOpen} tabIndex={isOpen ? -1 : 0} onClick={() => set(true)}>{compact}</button>
      <div className="fx-island__e" inert={!isOpen}>{expanded}</div>
    </div>
  );
}
