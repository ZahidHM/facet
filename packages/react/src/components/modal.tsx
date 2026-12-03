import { useEffect, useRef, type ReactNode } from "react";

/** Usa <dialog> nativo: foco atrapado, Esc y capa superior gratis. */
export function Modal({ open, onClose, title, children, footer }: { open: boolean; onClose: () => void; title: string; children?: ReactNode; footer?: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = ref.current; if (!d) return; if (open && !d.open) d.showModal(); if (!open && d.open) d.close(); }, [open]);
  return (
    <dialog ref={ref} className="fx-modal" onClose={onClose} onClick={(e) => e.target === ref.current && onClose()} aria-label={title}>
      <div className="fx-modal__head"><h3 className="fx-card__title">{title}</h3></div>
      <div className="fx-modal__body">{children}</div>
      {footer && <div className="fx-modal__foot">{footer}</div>}
    </dialog>
  );
}
