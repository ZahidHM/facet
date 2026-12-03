import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

/**
 * Isla dinámica: pastilla que se expande. Controlada (open/onOpenChange) o autónoma. Esc o clic fuera la cierran.
 * - `height="auto"` mide el contenido expandido: nunca se corta (y avisa con `onMeasure` por si el padre debe recolocarla).
 * - `compactAction` es una zona interactiva a la derecha de la pastilla cerrada (p. ej. un interruptor) que funciona sin abrirla.
 */
export function Island({ compact, compactAction, expanded, open, onOpenChange, width = 340, height = 124, compactWidth, onMeasure, label = "Isla" }: {
  compact: ReactNode; compactAction?: ReactNode; expanded: ReactNode; open?: boolean; onOpenChange?: (o: boolean) => void;
  width?: number; height?: number | "auto"; compactWidth?: number; onMeasure?: (h: number) => void; label?: string;
}) {
  const [own, setOwn] = useState(false);
  const isOpen = open ?? own;
  const set = onOpenChange ?? setOwn;
  const root = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [measured, setMeasured] = useState(180);
  const wasOpen = useRef(false);
  useEffect(() => {
    if (!isOpen) { if (wasOpen.current) root.current?.querySelector<HTMLElement>(".fx-island__main")?.focus({ preventScroll: true }); wasOpen.current = false; return; }
    wasOpen.current = true;
    // al abrir, el foco entra al contenido (la pastilla queda inerte); Esc cierra desde cualquier punto y el foco vuelve a la pastilla
    const f = requestAnimationFrame(() => inner.current?.querySelector<HTMLElement>("button, a[href], input, select, textarea, [tabindex]")?.focus({ preventScroll: true }));
    const away = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) set(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") set(false); };
    document.addEventListener("pointerdown", away); document.addEventListener("keydown", esc);
    return () => { cancelAnimationFrame(f); document.removeEventListener("pointerdown", away); document.removeEventListener("keydown", esc); };
  }, [isOpen]); // eslint-disable-line react-hooks/exhaustive-deps
  useLayoutEffect(() => {
    if (height !== "auto" || !inner.current) return;
    const el = inner.current, ro = new ResizeObserver(() => setMeasured(el.offsetHeight + 28));
    ro.observe(el); setMeasured(el.offsetHeight + 28);
    return () => ro.disconnect();
  }, [height]);
  const h = height === "auto" ? measured : height;
  useLayoutEffect(() => { onMeasure?.(h); }, [h]); // eslint-disable-line react-hooks/exhaustive-deps
  const style = { "--w-open": `${width}px`, "--h-open": `${h}px`, ...(compactWidth ? { "--w": `${compactWidth}px` } : {}) } as CSSProperties;
  return (
    <div ref={root} className="fx-island" data-open={isOpen} role="group" aria-label={label} style={style}>
      <div className="fx-island__c" inert={isOpen}>
        <button type="button" className="fx-island__main" aria-expanded={isOpen} onClick={() => set(true)}>{compact}</button>
        {compactAction && <div className="fx-island__act">{compactAction}</div>}
      </div>
      <div className="fx-island__e" inert={!isOpen}><div ref={inner} className="fx-island__in">{expanded}</div></div>
    </div>
  );
}
