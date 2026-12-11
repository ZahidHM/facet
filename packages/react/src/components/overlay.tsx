import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { cx } from "../lib/cx";

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

export type CommandItem = { id: string; label: string; group?: string; hint?: string; kbd?: string; onSelect: () => void };
/** Paleta de comandos (⌘K / Ctrl K, como Linear, Raycast o Stripe): búsqueda sin acentos, flechas, Enter y grupos. Sobre <dialog>. */
export function CommandPalette({ open, onOpenChange, items, placeholder = "Busca una acción…", hotkey = true, empty = "Sin resultados" }: {
  open: boolean; onOpenChange: (o: boolean) => void; items: CommandItem[]; placeholder?: string; hotkey?: boolean; empty?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null), [q, setQ] = useState(""), [i, setI] = useState(0);
  const list = useMemo(() => items.filter((x) => norm(x.label + " " + (x.hint ?? "") + " " + (x.group ?? "")).includes(norm(q))), [items, q]);
  useEffect(() => { const d = ref.current; if (!d) return; if (open && !d.open) { setQ(""); setI(0); d.showModal(); } if (!open && d.open) d.close(); }, [open]);
  useEffect(() => {
    if (!hotkey) return;
    const f = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); onOpenChange(!open); } };
    addEventListener("keydown", f); return () => removeEventListener("keydown", f);
  }, [hotkey, open, onOpenChange]);
  const run = (x?: CommandItem) => { if (!x) return; onOpenChange(false); x.onSelect(); };
  const key = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setI((v) => Math.min(list.length - 1, v + 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setI((v) => Math.max(0, v - 1)); }
    else if (e.key === "Enter") { e.preventDefault(); run(list[i]); }
  };
  let last = "";
  return (
    <dialog ref={ref} className="fx-cmd" aria-label="Paleta de comandos" onClose={() => onOpenChange(false)} onClick={(e) => e.target === ref.current && onOpenChange(false)}>
      <div className="fx-cmd__in" onKeyDown={key}>
        <input className="fx-cmd__q" autoFocus value={q} onChange={(e) => { setQ(e.target.value); setI(0); }} placeholder={placeholder} role="combobox" aria-expanded="true" aria-controls="fx-cmd-l" aria-activedescendant={list[i] ? `fx-cmd-${list[i].id}` : undefined} />
        <ul id="fx-cmd-l" className="fx-cmd__l" role="listbox">
          {list.map((x, n) => {
            const head = x.group && x.group !== last ? (last = x.group) : null;
            return (
              <li key={x.id} role="presentation">
                {head && <p className="fx-cmd__g">{head}</p>}
                <button id={`fx-cmd-${x.id}`} role="option" aria-selected={n === i} className="fx-cmd__o" data-on={n === i || undefined} onMouseMove={() => setI(n)} onClick={() => run(x)}>
                  <span>{x.label}{x.hint && <small>{x.hint}</small>}</span>{x.kbd && <Kbd>{x.kbd}</Kbd>}
                </button>
              </li>
            );
          })}
          {!list.length && <li className="fx-cmd__e">{empty}</li>}
        </ul>
        <p className="fx-cmd__f"><Kbd>↑</Kbd><Kbd>↓</Kbd> navegar <Kbd>↵</Kbd> elegir <Kbd>esc</Kbd> cerrar</p>
      </div>
    </dialog>
  );
}

/** Tecla (atajo de teclado). */
export const Kbd = ({ children }: { children: ReactNode }) => <kbd className="fx-kbd">{children}</kbd>;

/** Panel lateral (como el detalle de un pago en Stripe): <dialog> nativo que entra desde un lado; en móvil sube desde abajo. */
export function Drawer({ open, onClose, title, side = "right", children, footer }: { open: boolean; onClose: () => void; title: string; side?: "right" | "left"; children?: ReactNode; footer?: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = ref.current; if (!d) return; if (open && !d.open) d.showModal(); if (!open && d.open) d.close(); }, [open]);
  return (
    <dialog ref={ref} className={cx("fx-drawer", side === "left" && "fx-drawer--l")} onClose={onClose} onClick={(e) => e.target === ref.current && onClose()} aria-label={title}>
      <div className="fx-drawer__h"><h3 className="fx-card__title">{title}</h3><button className="fx-drawer__x" onClick={onClose} aria-label="Cerrar">✕</button></div>
      <div className="fx-drawer__b">{children}</div>
      {footer && <div className="fx-drawer__f">{footer}</div>}
    </dialog>
  );
}

export type MenuItem = "sep" | { label: string; onSelect: () => void; kbd?: string; danger?: boolean; disabled?: boolean };
/** Menú desplegable: flechas, Esc, clic fuera y foco devuelto al botón. */
export function Menu({ trigger, items, align = "start", label = "Menú" }: { trigger: ReactNode; items: MenuItem[]; align?: "start" | "end"; label?: string }) {
  const [open, set] = useState(false), root = useRef<HTMLDivElement>(null), [i, setI] = useState(0);
  const acts = items.map((x, n) => [x, n] as const).filter(([x]) => x !== "sep" && !(x as { disabled?: boolean }).disabled).map(([, n]) => n);
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => !root.current?.contains(e.target as Node) && set(false);
    addEventListener("pointerdown", away); return () => removeEventListener("pointerdown", away);
  }, [open]);
  const key = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") { set(false); root.current?.querySelector<HTMLElement>("[aria-haspopup]")?.focus(); }
    const p = acts.indexOf(i);
    if (e.key === "ArrowDown") { e.preventDefault(); setI(acts[Math.min(acts.length - 1, p + 1)]); }
    if (e.key === "ArrowUp") { e.preventDefault(); setI(acts[Math.max(0, p - 1)]); }
  };
  useEffect(() => { if (open) root.current?.querySelector<HTMLElement>(`[data-i="${i}"]`)?.focus(); }, [open, i]);
  return (
    <div className="fx-menu" ref={root} onKeyDown={key}>
      <button className="fx-menu__t" aria-haspopup="menu" aria-expanded={open} onClick={() => { setI(acts[0]); set(!open); }}>{trigger}</button>
      {open && (
        <div className={cx("fx-menu__p", align === "end" && "fx-menu__p--end")} role="menu" aria-label={label}>
          {items.map((x, n) => x === "sep" ? <hr key={n} /> : (
            <button key={n} role="menuitem" data-i={n} data-danger={x.danger || undefined} disabled={x.disabled} tabIndex={n === i ? 0 : -1} onClick={() => { set(false); x.onSelect(); }}>
              <span>{x.label}</span>{x.kbd && <Kbd>{x.kbd}</Kbd>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
