import { useState, type CSSProperties, type ReactNode } from "react";

/** Isla dinámica: pastilla que se expande con resorte. Controlada (open/onOpenChange) o autónoma. Esc la cierra. */
export function Island({ compact, expanded, open, onOpenChange, width = 340, height = 124, label = "Isla" }: { compact: ReactNode; expanded: ReactNode; open?: boolean; onOpenChange?: (o: boolean) => void; width?: number; height?: number; label?: string }) {
  const [own, setOwn] = useState(false);
  const isOpen = open ?? own;
  const set = onOpenChange ?? setOwn;
  return (
    <div className="fx-island" data-open={isOpen} role="group" aria-label={label} onKeyDown={(e) => e.key === "Escape" && set(false)} style={{ "--w-open": `${width}px`, "--h-open": `${height}px` } as CSSProperties}>
      <button type="button" className="fx-island__c" aria-expanded={isOpen} tabIndex={isOpen ? -1 : 0} onClick={() => set(true)}>{compact}</button>
      <div className="fx-island__e" inert={!isOpen}>{expanded}</div>
    </div>
  );
}
