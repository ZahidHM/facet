import { cloneElement, isValidElement, useEffect, useId, useLayoutEffect, useRef, useState, type ReactElement, type ReactNode, type RefObject } from "react";
import { cx } from "../lib/cx";
import { useFloat, type Placement } from "./float";
import { Kbd } from "./overlay";
import { Button } from "./button";

/* ───────── utilidades internas ───────── */

/** Abierto controlado (`open`) o no (`defaultOpen`). */
function useOpen(open?: boolean, def = false, on?: (o: boolean) => void) {
  const [s, set] = useState(def);
  return [open ?? s, (n: boolean) => { if (open === undefined) set(n); on?.(n); }] as const;
}

/** Clona el disparador (sin envoltorio) añadiéndole ARIA, ref y manejadores; encadena los que ya traiga. */
function withTrigger(trigger: ReactNode, ref: RefObject<HTMLElement | null>, ours: Record<string, unknown>) {
  const el = (isValidElement(trigger) ? trigger : <Button variant="soft">{trigger}</Button>) as ReactElement<Record<string, any>>;
  const p = el.props, merged: Record<string, unknown> = { ...ours };
  for (const k in ours) if (typeof ours[k] === "function" && typeof p[k] === "function") merged[k] = (e: unknown) => { p[k](e); (ours[k] as (e: unknown) => void)(e); };
  merged.ref = (n: HTMLElement | null) => { ref.current = n; const r = p.ref; if (typeof r === "function") r(n); else if (r) r.current = n; };
  return cloneElement(el, merged);
}

/** Devuelve el foco al disparador cuando la capa se cierra (el clic fuera lo sobrescribe después, como debe). */
function useRestoreFocus(open: boolean, ref: RefObject<HTMLElement | null>) {
  const was = useRef(false);
  useEffect(() => { if (was.current && !open) ref.current?.focus(); was.current = open; }, [open, ref]);
}

const Check = () => <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="m3.5 8.5 3 3 6-7" /></svg>;
const Dot = () => <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden><circle cx="8" cy="8" r="3" fill="currentColor" /></svg>;
const Chevron = () => <svg className="fx-menu2__c" viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="m6 3.5 4.5 4.5L6 12.5" /></svg>;

/* ───────── capa de tarjeta: Popover y HoverCard ───────── */

function Layer({ anchor, placement, arrow, onClose, focusIn, className, children, ...rest }: {
  anchor: RefObject<HTMLElement | null>; placement: Placement; arrow?: boolean; onClose: () => void; focusIn?: boolean; className?: string; children: ReactNode;
} & Record<string, unknown>) {
  const f = useFloat({ open: true, anchor, placement, onClose, offset: arrow ? 11 : 8 });
  const [ar, setAr] = useState<{ side: string; off: number } | null>(null);
  useLayoutEffect(() => { // la flecha apunta al centro del disparador, venga la capa por el lado que venga
    if (!arrow) return;
    const p = f.ref.current, a = anchor.current?.getBoundingClientRect(); if (!p || !a) return;
    const r = p.getBoundingClientRect(), side = r.bottom <= a.top + 1 ? "top" : r.top >= a.bottom - 1 ? "bottom" : r.left >= a.right - 1 ? "right" : "left", v = side === "top" || side === "bottom";
    const off = v ? a.left + a.width / 2 - r.left : a.top + a.height / 2 - r.top;
    setAr({ side, off: Math.min(Math.max(off, 18), (v ? r.width : r.height) - 18) });
  }, [f.style]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!focusIn) return;
    const p = f.ref.current; (p?.querySelector<HTMLElement>("[autofocus],input,textarea,select,button,a[href],[tabindex]:not([tabindex='-1'])") ?? p)?.focus({ preventScroll: true });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const v = ar?.side === "top" || ar?.side === "bottom";
  return (
    <div ref={f.ref} popover="manual" tabIndex={-1} className={cx("fx-pop fx-popover", className)} style={f.style} {...rest}>
      <div className="fx-popover__body">{children}</div>
      {arrow && ar && <span className="fx-popover__arrow" data-side={ar.side} style={v ? { left: ar.off } : { top: ar.off }} aria-hidden />}
    </div>
  );
}

type CardProps = { trigger: ReactNode; content: ReactNode | ((a: { close: () => void }) => ReactNode); open?: boolean; defaultOpen?: boolean; onOpenChange?: (o: boolean) => void; placement?: Placement; arrow?: boolean; className?: string };

/**
 * Popover: disparador + contenido arbitrario. Se abre con clic, el foco entra, Esc/clic fuera lo cierran y el foco vuelve.
 * `content` puede ser una función `({ close }) => …`. Con `arrow` muestra la flecha hacia el disparador.
 */
export function Popover({ trigger, content, open, defaultOpen, onOpenChange, placement = "bottom", arrow, label, className }: CardProps & { label?: string }) {
  const [o, set] = useOpen(open, defaultOpen, onOpenChange), ref = useRef<HTMLElement>(null), id = useId(), close = () => set(false);
  useRestoreFocus(o, ref);
  return (
    <>
      {withTrigger(trigger, ref, { "aria-haspopup": "dialog", "aria-expanded": o, "aria-controls": o ? id : undefined, onClick: () => set(!o) })}
      {o && (
        <Layer anchor={ref} placement={placement} arrow={arrow} onClose={close} focusIn className={className} id={id} role="dialog" aria-label={label}
          onBlur={(e: React.FocusEvent) => { const n = e.relatedTarget as Node | null; if (n && !e.currentTarget.contains(n) && !ref.current?.contains(n)) close(); }}>
          {typeof content === "function" ? content({ close }) : content}
        </Layer>
      )}
    </>
  );
}

/**
 * HoverCard: vista previa que se abre con hover o foco de teclado (tras `openDelay`) y se cierra al salir (tras `closeDelay`),
 * sin cerrarse mientras el puntero está sobre la tarjeta. En táctil: un toque la abre (y no navega si el disparador es un enlace);
 * el segundo toque ejecuta el disparador.
 */
export function HoverCard({ trigger, content, open, defaultOpen, onOpenChange, placement = "bottom", arrow, className, openDelay = 300, closeDelay = 150 }: Omit<CardProps, "content"> & { content: ReactNode } & { openDelay?: number; closeDelay?: number }) {
  const [o, set] = useOpen(open, defaultOpen, onOpenChange), ref = useRef<HTMLElement>(null), id = useId(), timer = useRef(0), touch = useRef(false);
  const later = (v: boolean, ms: number) => { clearTimeout(timer.current); if (ms > 0) timer.current = window.setTimeout(() => set(v), ms); else set(v); };
  useEffect(() => () => clearTimeout(timer.current), []);
  return (
    <>
      {withTrigger(trigger, ref, {
        "aria-describedby": o ? id : undefined,
        onPointerEnter: (e: React.PointerEvent) => { if (e.pointerType !== "touch") later(true, openDelay); },
        onPointerLeave: (e: React.PointerEvent) => { if (e.pointerType !== "touch") later(false, closeDelay); },
        onPointerDown: (e: React.PointerEvent) => { touch.current = e.pointerType === "touch"; },
        onFocus: (e: React.FocusEvent) => { if (e.currentTarget.matches(":focus-visible")) later(true, 0); },
        onBlur: (e: React.FocusEvent) => { if (!document.getElementById(id)?.contains(e.relatedTarget as Node)) later(false, closeDelay); },
        onClick: (e: React.MouseEvent) => { if (!touch.current) return; touch.current = false; if (!o) { e.preventDefault(); later(true, 0); } else later(false, 0); },
      })}
      {o && (
        <Layer anchor={ref} placement={placement} arrow={arrow} onClose={() => later(false, 0)} className={cx("fx-popover--hover", className)} id={id}
          onPointerEnter={() => clearTimeout(timer.current)} onPointerLeave={(e: React.PointerEvent) => e.pointerType !== "touch" && later(false, closeDelay)}
          onFocus={() => clearTimeout(timer.current)}
          onBlur={(e: React.FocusEvent) => { const n = e.relatedTarget as Node | null; if (!e.currentTarget.contains(n) && !ref.current?.contains(n)) later(false, closeDelay); }}>
          {content}
        </Layer>
      )}
    </>
  );
}

/* ───────── menús: DropdownMenu y ContextMenu ───────── */

type Flags = { disabled?: boolean; keepOpen?: boolean };
export type MenuEntry =
  | "sep"
  | { type: "label"; label: ReactNode }
  | ({ type?: "item"; label: ReactNode; icon?: ReactNode; kbd?: string; danger?: boolean; onSelect?: () => void } & Flags)
  | ({ type: "checkbox"; label: ReactNode; icon?: ReactNode; kbd?: string; checked: boolean; onCheckedChange: (v: boolean) => void } & Flags)
  | { type: "radios"; value: string; onValueChange: (v: string) => void; options: { value: string; label: ReactNode; kbd?: string; disabled?: boolean }[] }
  | ({ type: "sub"; label: ReactNode; icon?: ReactNode; items: MenuEntry[] } & Flags);

type Row = { k: "sep" | "label" | "item" | "check" | "radio" | "sub"; label?: ReactNode; icon?: ReactNode; kbd?: string; danger?: boolean; disabled?: boolean; keepOpen?: boolean; checked?: boolean; run?: () => void; items?: MenuEntry[] };
const flat = (items: MenuEntry[]): Row[] => items.flatMap<Row>((e) =>
  e === "sep" ? [{ k: "sep" }]
  : e.type === "label" ? [{ k: "label", label: e.label }]
  : e.type === "radios" ? e.options.map((o) => ({ k: "radio" as const, label: o.label, kbd: o.kbd, disabled: o.disabled, checked: o.value === e.value, run: () => e.onValueChange(o.value) }))
  : e.type === "checkbox" ? [{ k: "check", label: e.label, icon: e.icon, kbd: e.kbd, disabled: e.disabled, keepOpen: e.keepOpen, checked: e.checked, run: () => e.onCheckedChange(!e.checked) }]
  : e.type === "sub" ? [{ k: "sub", label: e.label, icon: e.icon, disabled: e.disabled, items: e.items }]
  : [{ k: "item", label: e.label, icon: e.icon, kbd: e.kbd, danger: e.danger, disabled: e.disabled, keepOpen: e.keepOpen, run: e.onSelect }]);

type Focus = "first" | "last" | "panel";
const ROLE = { item: "menuitem", check: "menuitemcheckbox", radio: "menuitemradio", sub: "menuitem" } as const;

function MenuPanel({ items, anchor, placement, root, closeAll, closeSelf, focus, label, className }: {
  items: MenuEntry[]; anchor: RefObject<HTMLElement | null> | { x: number; y: number }; placement: Placement; root?: boolean;
  closeAll: () => void; closeSelf?: () => void; focus: Focus; label?: string; className?: string;
}) {
  const rows = flat(items), f = useFloat({ open: true, anchor, placement, onClose: closeAll, dismiss: !!root, offset: root ? 6 : 2 });
  const [sub, setSub] = useState<{ i: number; focus: boolean } | null>(null), subAnchor = useRef<HTMLElement>(null);
  const hover = useRef(0), buf = useRef(""), bufT = useRef(0);
  const els = () => [...(f.ref.current?.querySelectorAll<HTMLElement>("[role^='menuitem']") ?? [])].filter((x) => x.closest("[role=menu]") === f.ref.current && x.getAttribute("aria-disabled") !== "true");
  useEffect(() => { const e = els(); if (focus === "first") e[0]?.focus(); else if (focus === "last") e.at(-1)?.focus(); else f.ref.current?.focus({ preventScroll: true }); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { clearTimeout(hover.current); clearTimeout(bufT.current); }, []);
  const own = (e: React.SyntheticEvent) => (e.target as HTMLElement).closest("[role=menu]") === e.currentTarget;
  const onKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!own(e)) return;
    const L = els(), cur = L.indexOf(document.activeElement as HTMLElement), go = (n: number) => { e.preventDefault(); L[(n + L.length) % L.length]?.focus(); };
    const rtl = getComputedStyle(e.currentTarget).direction === "rtl", fwd = rtl ? "ArrowLeft" : "ArrowRight", back = rtl ? "ArrowRight" : "ArrowLeft";
    if (e.key === "ArrowDown") go(cur + 1);
    else if (e.key === "ArrowUp") go(cur < 0 ? L.length - 1 : cur - 1);
    else if (e.key === "Home") go(0);
    else if (e.key === "End") go(L.length - 1);
    else if (e.key === "Tab") { e.preventDefault(); closeAll(); }
    else if (e.key === fwd) { const i = Number((document.activeElement as HTMLElement)?.dataset.i); if (rows[i]?.k === "sub") { e.preventDefault(); setSub({ i, focus: true }); } }
    else if (e.key === back) { if (closeSelf) { e.preventDefault(); closeSelf(); } }
    else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey && (e.key !== " " || buf.current)) { // typeahead
      e.preventDefault(); clearTimeout(bufT.current); buf.current += e.key.toLowerCase(); bufT.current = window.setTimeout(() => (buf.current = ""), 700);
      const o = buf.current.length === 1 ? 1 : 0, hit = L.map((_, n) => L[(cur + o + n + L.length) % L.length]).find((x) => x.textContent!.trim().toLowerCase().startsWith(buf.current));
      hit?.focus();
    }
  };
  const onMove = (e: React.PointerEvent<HTMLDivElement>) => { // el foco sigue al puntero; los submenús se abren/cierran con un pequeño retardo
    if (e.pointerType === "touch") return;
    if (!own(e)) { clearTimeout(hover.current); return; }
    const b = (e.target as HTMLElement).closest<HTMLElement>("[role^='menuitem']"); if (!b) return;
    const i = Number(b.dataset.i), r = rows[i];
    if (!r.disabled && document.activeElement !== b) b.focus({ preventScroll: true });
    if (r.k === "sub" && !r.disabled) { if (sub?.i !== i) { clearTimeout(hover.current); hover.current = window.setTimeout(() => setSub({ i, focus: false }), 120); } else clearTimeout(hover.current); }
    else if (sub && sub.i !== i) { clearTimeout(hover.current); hover.current = window.setTimeout(() => setSub(null), 200); }
  };
  const click = (e: React.MouseEvent, r: Row, i: number) => {
    if (r.disabled) return;
    if (r.k === "sub") return setSub({ i, focus: e.detail === 0 });
    r.run?.(); if (!r.keepOpen) closeAll();
  };
  const hasInd = rows.some((r) => r.k === "check" || r.k === "radio");
  return (
    <div ref={f.ref} popover="manual" role="menu" aria-label={label} tabIndex={-1} className={cx("fx-pop fx-menu2", !root && "fx-menu2--sub", className)} style={f.style}
      onKeyDown={onKey} onPointerMove={onMove} onContextMenu={(e) => e.preventDefault()}>
      {rows.map((r, i) => {
        if (r.k === "sep") return <div key={i} role="separator" className="fx-pop__sep" />;
        if (r.k === "label") return <div key={i} role="presentation" className="fx-pop__lbl">{r.label}</div>;
        const open = r.k === "sub" && sub?.i === i;
        return (
          <div key={i} className="fx-menu2__r">
            <button type="button" data-i={i} ref={open ? (subAnchor as RefObject<HTMLButtonElement>) : undefined} role={ROLE[r.k]} tabIndex={-1} className="fx-pop__item fx-menu2__i"
              aria-checked={r.k === "check" || r.k === "radio" ? !!r.checked : undefined} aria-haspopup={r.k === "sub" ? "menu" : undefined} aria-expanded={r.k === "sub" ? open : undefined}
              aria-disabled={r.disabled || undefined} data-danger={r.danger || undefined} data-sub-open={open || undefined} data-ind={hasInd || undefined} onClick={(e) => click(e, r, i)}>
              {(r.k === "check" || r.k === "radio") && <span className="fx-menu2__ind" aria-hidden>{r.checked && (r.k === "check" ? <Check /> : <Dot />)}</span>}
              {r.icon && <span className="fx-menu2__ico" aria-hidden>{r.icon}</span>}
              <span className="fx-menu2__t">{r.label}</span>
              {r.kbd && <span className="fx-menu2__k">{r.kbd.split(" ").map((k, n) => <Kbd key={n}>{k}</Kbd>)}</span>}
              {r.k === "sub" && <Chevron />}
            </button>
            {open && sub && <MenuPanel key={`${sub.i}${sub.focus}`} items={r.items!} anchor={subAnchor} placement="right-start" closeAll={closeAll} focus={sub.focus ? "first" : "panel"}
              closeSelf={() => { setSub(null); f.ref.current?.querySelector<HTMLElement>(`[data-i="${i}"]`)?.focus(); }} label={typeof r.label === "string" ? r.label : undefined} />}
          </div>
        );
      })}
    </div>
  );
}

/**
 * DropdownMenu: menú completo (reemplaza al `Menu` básico). Entradas: items, "sep", etiquetas, checkbox, radios, submenús, atajos (`kbd`),
 * `danger` y `disabled`. Teclado: ↑↓ Home End, → abre submenú y ← lo cierra (invertido en RTL), Enter/Espacio, typeahead, Esc, Tab.
 */
export function DropdownMenu({ trigger, items, open, defaultOpen, onOpenChange, placement = "bottom-start", label = "Menú", className }: {
  trigger: ReactNode; items: MenuEntry[]; open?: boolean; defaultOpen?: boolean; onOpenChange?: (o: boolean) => void; placement?: Placement; label?: string; className?: string;
}) {
  const [o, set] = useOpen(open, defaultOpen, onOpenChange), ref = useRef<HTMLElement>(null), mode = useRef<Focus>("panel");
  useRestoreFocus(o, ref);
  return (
    <>
      {withTrigger(trigger, ref, {
        "aria-haspopup": "menu", "aria-expanded": o,
        onClick: (e: React.MouseEvent) => { mode.current = e.detail === 0 ? "first" : "panel"; set(!o); },
        onKeyDown: (e: React.KeyboardEvent) => { if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); mode.current = e.key === "ArrowDown" ? "first" : "last"; set(true); } },
      })}
      {o && <MenuPanel root items={items} anchor={ref} placement={placement} closeAll={() => set(false)} focus={mode.current} label={label} className={className} />}
    </>
  );
}

/**
 * ContextMenu: menú en el puntero con clic derecho, tecla de menú / Shift+F10 y pulsación larga (500 ms) en táctil.
 * Envuelve la zona sensible; mismas entradas que `DropdownMenu`.
 */
export function ContextMenu({ items, children, disabled, label = "Menú contextual", className, style }: {
  items: MenuEntry[]; children: ReactNode; disabled?: boolean; label?: string; className?: string; style?: React.CSSProperties;
}) {
  const [pt, setPt] = useState<{ x: number; y: number; focus: Focus } | null>(null), prev = useRef<Element | null>(null), lp = useRef({ t: 0, x: 0, y: 0 });
  const openAt = (x: number, y: number, focus: Focus) => { prev.current = document.activeElement; setPt({ x, y, focus }); };
  const close = () => { setPt(null); (prev.current as HTMLElement | null)?.focus?.(); };
  const cancel = () => clearTimeout(lp.current.t);
  useEffect(() => cancel, []);
  return (
    <>
      <div className={cx("fx-ctx", className)} style={style}
        onContextMenu={(e) => { if (disabled) return; e.preventDefault(); openAt(e.clientX, e.clientY, e.button === 2 ? "panel" : "first"); }}
        onPointerDown={(e) => { if (disabled || e.pointerType === "mouse") return; const { clientX: x, clientY: y } = e; lp.current = { x, y, t: window.setTimeout(() => openAt(x, y, "panel"), 500) }; }}
        onPointerMove={(e) => { if (Math.hypot(e.clientX - lp.current.x, e.clientY - lp.current.y) > 10) cancel(); }}
        onPointerUp={cancel} onPointerCancel={cancel}>
        {children}
      </div>
      {pt && <MenuPanel root items={items} anchor={{ x: pt.x, y: pt.y }} placement="bottom-start" closeAll={close} focus={pt.focus} label={label} />}
    </>
  );
}

/* ───────── AlertDialog ───────── */

export type AlertDialogOptions = {
  title: string; description?: ReactNode; confirmLabel?: string; cancelLabel?: string; tone?: "default" | "danger";
};
const Warn = () => <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M12 3.5 2.8 19.5h18.4z" /><path d="M12 10v4.5M12 17.2v.1" /></svg>;

/**
 * AlertDialog: confirmación (p. ej. destructiva) sobre <dialog> modal con role="alertdialog". El foco inicial va a Cancelar, Esc cancela
 * y el fondo NO cierra. Si `onConfirm` devuelve una promesa, el botón queda en carga y el diálogo se cierra al resolverse (si falla, sigue abierto).
 * Con `trigger` funciona solo; también controlado con `open`. Para uso imperativo mira `useAlertDialog`.
 */
export function AlertDialog({ trigger, open, defaultOpen, onOpenChange, title, description, confirmLabel = "Confirmar", cancelLabel = "Cancelar", tone = "default", onConfirm, onCancel }: AlertDialogOptions & {
  trigger?: ReactNode; open?: boolean; defaultOpen?: boolean; onOpenChange?: (o: boolean) => void; onConfirm?: () => void | Promise<unknown>; onCancel?: () => void;
}) {
  const [o, set] = useOpen(open, defaultOpen, onOpenChange), ref = useRef<HTMLDialogElement>(null), cancelRef = useRef<HTMLButtonElement>(null), tRef = useRef<HTMLElement>(null);
  const [busy, setBusy] = useState(false), id = useId(), danger = tone === "danger";
  useEffect(() => {
    const d = ref.current; if (!d) return;
    if (o && !d.open) { d.showModal(); cancelRef.current?.focus(); } else if (!o && d.open) d.close();
  }, [o]);
  useRestoreFocus(o, tRef);
  const cancel = () => { onCancel?.(); set(false); };
  const confirm = async () => {
    if (!onConfirm) return set(false);
    try { const r = onConfirm(); if (r instanceof Promise) { setBusy(true); await r; } set(false); } catch { /* sigue abierto para reintentar */ } finally { setBusy(false); }
  };
  return (
    <>
      {trigger !== undefined && withTrigger(trigger, tRef, { "aria-haspopup": "dialog", onClick: () => set(true) })}
      <dialog ref={ref} role="alertdialog" className={cx("fx-modal fx-adlg", danger && "fx-adlg--danger")} aria-labelledby={id + "t"} aria-describedby={description ? id + "d" : undefined}
        onCancel={(e) => busy && e.preventDefault()} onClose={() => { if (o) cancel(); }}>
        <div className="fx-adlg__body">
          {danger && <span className="fx-adlg__ico"><Warn /></span>}
          <div>
            <h2 id={id + "t"} className="fx-adlg__t">{title}</h2>
            {description && <div id={id + "d"} className="fx-adlg__d">{description}</div>}
          </div>
        </div>
        <div className="fx-modal__foot">
          <Button ref={cancelRef} variant="outline" disabled={busy} onClick={cancel}>{cancelLabel}</Button>
          <Button variant={danger ? "danger" : "primary"} loading={busy} onClick={confirm}>{confirmLabel}</Button>
        </div>
      </dialog>
    </>
  );
}

/** Uso con promesa: `const { confirm, dialog } = useAlertDialog(); … if (await confirm({ title, tone: "danger" })) borrar(); … {dialog}` */
export function useAlertDialog() {
  const [o, setO] = useState(false), [opts, setOpts] = useState<AlertDialogOptions>({ title: "" }), res = useRef<(v: boolean) => void>(null);
  const confirm = (x: AlertDialogOptions) => new Promise<boolean>((r) => { res.current?.(false); res.current = r; setOpts(x); setO(true); });
  const done = (v: boolean) => { res.current?.(v); res.current = null; setO(false); };
  return { confirm, dialog: <AlertDialog {...opts} open={o} onConfirm={() => done(true)} onCancel={() => done(false)} /> };
}
