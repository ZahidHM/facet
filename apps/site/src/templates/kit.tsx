import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Check } from "lucide-react";
import { Toast } from "@facet/react";

/** Contexto que Atlas pasa a cada pantalla: navegar, búsqueda global compartida y avisos. */
export type Ctx = { go: (s: string) => void; q: string; setQ: (s: string) => void; toast: (t: string) => void };

/** Avisos efímeros de una plantilla. `push("Guardado")` y se retira solo. */
export function useToasts() {
  const [list, setList] = useState<{ id: number; text: string }[]>([]);
  const push = useCallback((text: string) => {
    const id = Date.now() + Math.random(); setList((l) => [...l.slice(-2), { id, text }]);
    setTimeout(() => setList((l) => l.filter((t) => t.id !== id)), 3200);
  }, []);
  const view = <div className="t-toasts" aria-live="polite">{list.map((t) => <Toast key={t.id} icon={<Check size={18} />} title={t.text} />)}</div>;
  return { push, view };
}

/** Panel flotante anclado a un botón: se cierra con clic fuera o Esc. */
export function Popover({ trigger, children, align = "end", label }: { trigger: (o: { open: boolean; toggle: () => void }) => ReactNode; children: (close: () => void) => ReactNode; align?: "start" | "end"; label: string }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", away); document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("pointerdown", away); document.removeEventListener("keydown", esc); };
  }, [open]);
  return (
    <div ref={ref} className="t-pop">
      {trigger({ open, toggle: () => setOpen(!open) })}
      {open && <div className="t-pop__panel" data-align={align} role="dialog" aria-label={label}>{children(() => setOpen(false))}</div>}
    </div>
  );
}

/** Descarga real de un archivo de texto generado en el navegador. */
export function download(name: string, text: string, type = "text/csv;charset=utf-8") {
  const url = URL.createObjectURL(new Blob(["﻿" + text], { type }));
  const a = Object.assign(document.createElement("a"), { href: url, download: name });
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 500);
}
export const toCsv = (rows: (string | number)[][]) => rows.map((r) => r.map((c) => `"${String(c).replaceAll('"', '""')}"`).join(",")).join("\n");

export const money = (n: number) => n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
