import { createContext, useCallback, useContext, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent as RKeyboardEvent, type ReactNode } from "react";
import { cx } from "../lib/cx";
import { Avatar } from "./avatar";
import { Button } from "./button";
import { useFloat, type Placement } from "./float";

/* ───────── utilidades internas ───────── */
/** Estado controlado o no: `value === undefined` ⇒ no controlado. */
function useCtl<T>(value: T | undefined, def: T, on?: (v: T) => void): [T, (v: T) => void] {
  const [s, setS] = useState(def);
  return [value === undefined ? s : value, (n) => { if (value === undefined) setS(n); on?.(n); }];
}
const store = {
  get<T>(k?: string): T | undefined { try { const v = k && localStorage.getItem(k); return v ? JSON.parse(v) as T : undefined; } catch { return undefined; } },
  set(k: string | undefined, v: unknown) { try { if (k) localStorage.setItem(k, JSON.stringify(v)); } catch { /* sin almacenamiento */ } },
};
function useMedia(q: string) {
  const [m, setM] = useState(() => typeof matchMedia !== "undefined" && matchMedia(q).matches);
  useEffect(() => { const mq = matchMedia(q), f = () => setM(mq.matches); f(); mq.addEventListener("change", f); return () => mq.removeEventListener("change", f); }, [q]);
  return m;
}
const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])';
const Chevron = ({ dir = "down" }: { dir?: "down" | "right" }) => <svg className="fx-chev" data-dir={dir} width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m4 6 4 4 4-4" /></svg>;

/* ───────── Collapsible ───────── */
/** Bloque que se pliega. `trigger` es el contenido del botón (se añade el chevron). */
export function Collapsible({ open, defaultOpen = false, onOpenChange, trigger, children, disabled, className }: {
  open?: boolean; defaultOpen?: boolean; onOpenChange?: (open: boolean) => void; trigger: ReactNode; children: ReactNode; disabled?: boolean; className?: string;
}) {
  const [o, setO] = useCtl(open, defaultOpen, onOpenChange), id = useId();
  return (
    <div className={cx("fx-coll", className)} data-open={o || undefined}>
      <button type="button" className="fx-coll__trigger" aria-expanded={o} aria-controls={id} disabled={disabled} onClick={() => setO(!o)}><span>{trigger}</span><Chevron /></button>
      <div className="fx-coll__body" id={id} role="region" inert={!o}><div>{children}</div></div>
    </div>
  );
}

/* ───────── Separator ───────── */
export function Separator({ orientation = "horizontal", label, decorative, className }: { orientation?: "horizontal" | "vertical"; label?: ReactNode; decorative?: boolean; className?: string }) {
  return <div role={decorative ? "none" : "separator"} aria-orientation={decorative || orientation === "horizontal" ? undefined : "vertical"} className={cx("fx-sep", className)} data-orientation={orientation} data-label={label ? "" : undefined}>{label && <span>{label}</span>}</div>;
}

/* ───────── Banner ───────── */
export function Banner({ tone = "accent", icon, action, dismissible = true, onDismiss, persistKey, sticky, className, children }: {
  tone?: "accent" | "neutral" | "ok" | "warn" | "bad"; icon?: ReactNode; action?: ReactNode; dismissible?: boolean; onDismiss?: () => void; persistKey?: string; sticky?: boolean; className?: string; children: ReactNode;
}) {
  const [gone, setGone] = useState(() => !!store.get<boolean>(persistKey)), [leaving, setLeaving] = useState(false);
  if (gone) return null;
  const close = () => { setLeaving(true); store.set(persistKey, true); setTimeout(() => { setGone(true); onDismiss?.(); }, 220); };
  return (
    <div className={cx("fx-banner", sticky && "fx-banner--sticky", className)} data-tone={tone} data-leaving={leaving || undefined} role={tone === "bad" || tone === "warn" ? "alert" : "status"}>
      <div className="fx-banner__in">
        {icon && <span className="fx-banner__icon" aria-hidden="true">{icon}</span>}
        <div className="fx-banner__msg">{children}</div>
        {action && <div className="fx-banner__act">{action}</div>}
      </div>
      {dismissible && <button type="button" className="fx-banner__x" aria-label="Cerrar aviso" onClick={close}><svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="M3 3l8 8M11 3l-8 8" /></svg></button>}
    </div>
  );
}

/* ───────── Sidebar ───────── */
const SbCtx = createContext({ collapsed: false });
const Burger = () => <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true"><path d="M3 5h12M3 9h12M3 13h12" /></svg>;
const PanelIcon = () => <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="2.5" y="3.5" width="13" height="11" rx="2.5" /><path d="M7 3.5v11" /></svg>;

/**
 * Barra lateral en flujo (`position: sticky`, no `fixed`). Colapsa a iconos (`collapsed`/`defaultCollapsed`, `persistKey` la recuerda,
 * atajo ⌘/Ctrl+B) y por debajo de `breakpoint` px se convierte en drawer (`mobileOpen`). Úsala dentro de `.fx-frame` o de cualquier grid.
 */
export function Sidebar({ header, footer, user, collapsed, defaultCollapsed = false, onCollapsedChange, persistKey, hotkey = "b", mobileOpen, onMobileOpenChange, breakpoint = 768, label = "Navegación lateral", className, children }: {
  header?: ReactNode; footer?: ReactNode; user?: ReactNode; collapsed?: boolean; defaultCollapsed?: boolean; onCollapsedChange?: (c: boolean) => void; persistKey?: string;
  hotkey?: string | false; mobileOpen?: boolean; onMobileOpenChange?: (o: boolean) => void; breakpoint?: number; label?: string; className?: string; children: ReactNode;
}) {
  const mobile = useMedia(`(max-width: ${breakpoint}px)`);
  const [col, setCol] = useCtl(collapsed, store.get<boolean>(persistKey) ?? defaultCollapsed, (c) => { store.set(persistKey, c); onCollapsedChange?.(c); });
  const [mo, setMo] = useCtl(mobileOpen, false, onMobileOpenChange), dlg = useRef<HTMLDialogElement>(null);
  const toggle = () => mobile ? setMo(!mo) : setCol(!col), last = useRef(toggle); last.current = toggle;
  useEffect(() => {
    if (hotkey === false) return;
    const f = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if ((e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === hotkey && !t?.isContentEditable) { e.preventDefault(); last.current(); }
    };
    addEventListener("keydown", f); return () => removeEventListener("keydown", f);
  }, [hotkey]);
  useEffect(() => { const d = dlg.current; if (!d) return; if (mo && mobile && !d.open) d.showModal(); else if ((!mo || !mobile) && d.open) d.close(); }, [mo, mobile]);
  const c = col && !mobile;
  const body = (
    <aside className={cx("fx-sb", className)} data-collapsed={c || undefined} aria-label={label} onClick={mobile ? (e) => { if ((e.target as HTMLElement).closest(".fx-sb__item")) setMo(false); } : undefined}>
      <div className="fx-sb__head">
        {header && <div className="fx-sb__brand">{header}</div>}
        {!mobile && <button type="button" className="fx-sb__toggle" aria-label={c ? "Expandir barra lateral" : "Contraer barra lateral"} aria-expanded={!c} title={hotkey ? `${c ? "Expandir" : "Contraer"} (Ctrl B)` : undefined} onClick={toggle}><PanelIcon /></button>}
      </div>
      <nav className="fx-sb__nav" aria-label={label}>{children}</nav>
      {(footer || user) && <div className="fx-sb__foot">{footer}{user}</div>}
    </aside>
  );
  return (
    <SbCtx.Provider value={{ collapsed: c }}>
      {mobile
        ? <dialog ref={dlg} className="fx-sb-drawer" aria-label={label} onClose={() => setMo(false)} onClick={(e) => { if (e.target === dlg.current) setMo(false); }}>{body}</dialog>
        : body}
    </SbCtx.Provider>
  );
}
/** Botón hamburguesa para abrir el drawer en móvil. */
export const SidebarTrigger = ({ onClick, className }: { onClick: () => void; className?: string }) => <button type="button" className={cx("fx-btn fx-btn--ghost fx-btn--icon", className)} aria-label="Abrir menú" onClick={onClick}><Burger /></button>;

export function SidebarGroup({ label, collapsible, defaultOpen = true, children }: { label?: ReactNode; collapsible?: boolean; defaultOpen?: boolean; children: ReactNode }) {
  const { collapsed } = useContext(SbCtx), [o, setO] = useState(defaultOpen), id = useId(), open = !collapsible || o || collapsed;
  return (
    <div className="fx-sb__group" role="group" aria-labelledby={label ? id : undefined}>
      {label && (collapsible
        ? <button type="button" id={id} className="fx-sb__label fx-sb__glabel" aria-expanded={open} onClick={() => setO(!o)}><span>{label}</span><Chevron /></button>
        : <div id={id} className="fx-sb__label fx-sb__glabel"><span>{label}</span></div>)}
      {open && <div className="fx-sb__items">{children}</div>}
    </div>
  );
}
export function SidebarItem({ icon, active, badge, href, onClick, disabled, children }: { icon?: ReactNode; active?: boolean; badge?: ReactNode; href?: string; onClick?: () => void; disabled?: boolean; children: ReactNode }) {
  const { collapsed } = useContext(SbCtx), txt = typeof children === "string" ? children : undefined;
  const p = { className: "fx-sb__item", "aria-current": active ? ("page" as const) : undefined, title: collapsed ? txt : undefined, "aria-label": collapsed ? txt : undefined, onClick };
  const inner = <>{icon && <span className="fx-sb__icon" aria-hidden="true">{icon}</span>}<span className="fx-sb__text">{children}</span>{badge != null && <span className="fx-sb__badge">{badge}</span>}</>;
  return href && !disabled ? <a href={href} {...p}>{inner}</a> : <button type="button" disabled={disabled} {...p}>{inner}</button>;
}
export function SidebarUser({ name, detail, avatar, action }: { name: string; detail?: ReactNode; avatar?: ReactNode; action?: ReactNode }) {
  return (
    <div className="fx-sb__user">
      {avatar ?? <Avatar name={name} />}
      <div className="fx-sb__who"><b>{name}</b>{detail && <span>{detail}</span>}</div>
      {action && <div className="fx-sb__uact">{action}</div>}
    </div>
  );
}

/* ───────── NavigationMenu ───────── */
export type NavMenuItem = { id: string; label: ReactNode; href?: string; onClick?: () => void; content?: ReactNode };
/** Enlace con título y descripción para el interior de un panel. */
export function NavigationMenuLink({ title, description, icon, href, onClick }: { title: ReactNode; description?: ReactNode; icon?: ReactNode; href?: string; onClick?: () => void }) {
  const inner = <>{icon && <span className="fx-nm__ico" aria-hidden="true">{icon}</span>}<span><b>{title}</b>{description && <small>{description}</small>}</span></>;
  return href ? <a className="fx-nm__link" href={href} onClick={onClick}>{inner}</a> : <button type="button" className="fx-nm__link" onClick={onClick}>{inner}</button>;
}

/** Mega-menú: los elementos con `content` abren un panel (hover, foco, clic, ↓). El panel cambia de tamaño y la flecha viaja entre triggers. */
export function NavigationMenu({ items, label = "Principal", delay = 100, className }: { items: NavMenuItem[]; label?: string; delay?: number; className?: string }) {
  const [open, setOpen] = useState<string | null>(null), [geo, setGeo] = useState({ left: 0, width: 0, height: 0, arrow: 0 }), [dir, setDir] = useState<"l" | "r">("r");
  const root = useRef<HTMLDivElement>(null), list = useRef<HTMLUListElement>(null), inner = useRef<HTMLDivElement>(null), timer = useRef(0), prev = useRef<string | null>(null), hovered = useRef(0), uid = useId();
  const idx = (id: string | null) => items.findIndex((i) => i.id === id);
  const show = (id: string | null) => { setOpen((cur) => { if (id && cur && id !== cur) setDir(idx(id) > idx(cur) ? "r" : "l"); return id; }); };
  const later = (id: string | null, ms: number) => { clearTimeout(timer.current); timer.current = window.setTimeout(() => show(id), ms); };
  useEffect(() => () => clearTimeout(timer.current), []);
  const measure = useCallback(() => {
    const r = root.current, t = open && list.current?.querySelector<HTMLElement>(`[data-nm="${CSS.escape(open)}"]`), c = inner.current; if (!r || !t || !c) return;
    const w = c.offsetWidth, h = c.offsetHeight, mid = t.offsetLeft + t.offsetWidth / 2;
    const x = r.getBoundingClientRect().left, left = Math.max(8 - x, Math.min(mid - w / 2, innerWidth - 8 - x - w)); setGeo({ left, width: w, height: h, arrow: mid - left });
  }, [open]);
  useLayoutEffect(() => { measure(); }, [measure, items]);
  useEffect(() => { const c = inner.current; if (!c) return; const ro = new ResizeObserver(measure); ro.observe(c); addEventListener("resize", measure); return () => { ro.disconnect(); removeEventListener("resize", measure); }; }, [measure, open]);
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) show(null); }, esc = (e: KeyboardEvent) => { if (e.key === "Escape") show(null); };
    addEventListener("pointerdown", away); addEventListener("keydown", esc); return () => { removeEventListener("pointerdown", away); removeEventListener("keydown", esc); };
  }, [open]);
  const moving = prev.current !== null && open !== null; useEffect(() => { prev.current = open; });
  const focusItem = (i: number) => list.current?.querySelectorAll<HTMLElement>("[data-nm]")[(i + items.length) % items.length]?.focus();
  const onKey = (e: RKeyboardEvent, it: NavMenuItem, i: number) => {
    if (e.key === "ArrowRight") { e.preventDefault(); focusItem(i + 1); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); focusItem(i - 1); }
    else if (e.key === "Home") { e.preventDefault(); focusItem(0); } else if (e.key === "End") { e.preventDefault(); focusItem(items.length - 1); }
    else if (it.content && (e.key === "ArrowDown" || (e.key === "Tab" && !e.shiftKey && open === it.id))) {
      e.preventDefault(); show(it.id); requestAnimationFrame(() => inner.current?.querySelector<HTMLElement>(FOCUSABLE)?.focus());
    }
  };
  const active = items.find((i) => i.id === open);
  return (
    <div ref={root} className={cx("fx-nm", className)} onPointerLeave={(e) => { if (e.pointerType === "mouse") later(null, delay + 80); }} onPointerEnter={() => clearTimeout(timer.current)}
      onKeyDown={(e) => { if (e.key === "Escape" && open) { e.stopPropagation(); const t = list.current?.querySelector<HTMLElement>(`[data-nm="${CSS.escape(open)}"]`); show(null); t?.focus(); } }}
      onBlur={(e) => { if (open && !root.current?.contains(e.relatedTarget as Node) && e.relatedTarget) show(null); }}>
      <nav aria-label={label}>
        <ul ref={list} className="fx-nm__list">
          {items.map((it, i) => (
            <li key={it.id}>
              {it.content
                ? <button type="button" className="fx-nm__trigger" data-nm={it.id} data-open={open === it.id || undefined} aria-expanded={open === it.id} aria-controls={`${uid}${it.id}`}
                    onPointerEnter={(e) => { if (e.pointerType === "mouse") { hovered.current = Date.now(); later(it.id, open ? 0 : delay); } }}
                    onClick={() => { if (open === it.id && Date.now() - hovered.current > 350) show(null); else show(it.id); }} onKeyDown={(e) => onKey(e, it, i)}>{it.label}<Chevron /></button>
                : (it.href ? <a href={it.href} className="fx-nm__trigger" data-nm={it.id} onClick={it.onClick} onKeyDown={(e) => onKey(e, it, i)} onPointerEnter={(e) => { if (e.pointerType === "mouse") later(null, delay); }}>{it.label}</a>
                  : <button type="button" className="fx-nm__trigger" data-nm={it.id} onClick={it.onClick} onKeyDown={(e) => onKey(e, it, i)} onPointerEnter={(e) => { if (e.pointerType === "mouse") later(null, delay); }}>{it.label}</button>)}
            </li>
          ))}
        </ul>
      </nav>
      <div className="fx-nm__pos" data-open={open ? "" : undefined} data-moving={moving || undefined} style={{ "--_l": `${geo.left}px`, "--_w": `${geo.width}px`, "--_h": `${geo.height}px`, "--_a": `${geo.arrow}px` } as CSSProperties}>
        <i className="fx-nm__arrow" aria-hidden="true" />
        <div className="fx-nm__vp">
          <div ref={inner} key={open ?? "none"} className="fx-nm__panel" id={open ? `${uid}${open}` : undefined} data-dir={dir} data-fresh={!moving || undefined}>{active?.content}</div>
        </div>
      </div>
    </div>
  );
}

/* ───────── Resizable ───────── */
export type ResizablePanelDef = { id: string; children: ReactNode; defaultSize?: number; minSize?: number; maxSize?: number; className?: string };
const clamp = (v: number, a: number, b: number) => Math.min(Math.max(v, a), b);
/** Paneles redimensionables (tamaños en %). Asa con role="separator": arrastre, flechas (Mayús = paso grande), Inicio/Fin y doble clic para restablecer. */
export function Resizable({ panels, direction = "horizontal", persistKey, onResize, label = "Redimensionar panel", className, style }: {
  panels: ResizablePanelDef[]; direction?: "horizontal" | "vertical"; persistKey?: string; onResize?: (sizes: number[]) => void; label?: string; className?: string; style?: CSSProperties;
}) {
  const uid = useId(), box = useRef<HTMLDivElement>(null), horiz = direction === "horizontal";
  const defaults = useMemo(() => {
    const fixed = panels.reduce((s, p) => s + (p.defaultSize ?? 0), 0), free = panels.filter((p) => p.defaultSize == null).length;
    return panels.map((p) => p.defaultSize ?? Math.max(0, (100 - fixed) / free));
  }, [panels]);
  const [sizes, setSizes] = useState<number[]>(() => { const s = store.get<number[]>(persistKey); return s && s.length === panels.length ? s : defaults; });
  useEffect(() => { store.set(persistKey, sizes); onResize?.(sizes); }, [sizes]); // eslint-disable-line react-hooks/exhaustive-deps
  const lim = (i: number, s: number[]) => {
    const a = panels[i]!, b = panels[i + 1]!, tot = s[i]! + s[i + 1]!;
    return [Math.max(a.minSize ?? 10, tot - (b.maxSize ?? 100)), Math.min(a.maxSize ?? 100, tot - (b.minSize ?? 10))] as const;
  };
  const set = (i: number, na: number, from: number[]) => { const [lo, hi] = lim(i, from), v = clamp(na, lo, Math.max(lo, hi)), n = [...from]; n[i + 1] = from[i]! + from[i + 1]! - v; n[i] = v; setSizes(n); };
  const drag = useRef<{ i: number; p: number; s: number[]; px: number } | null>(null);
  const onDown = (e: React.PointerEvent, i: number) => {
    const el = box.current; if (!el || e.button !== 0) return;
    const handles = (panels.length - 1) * 10, px = (horiz ? el.clientWidth : el.clientHeight) - handles; if (px <= 0) return;
    e.currentTarget.setPointerCapture(e.pointerId); drag.current = { i, p: horiz ? e.clientX : e.clientY, s: sizes, px };
  };
  const onMove = (e: React.PointerEvent) => { const d = drag.current; if (d) set(d.i, d.s[d.i]! + (((horiz ? e.clientX : e.clientY) - d.p) / d.px) * 100, d.s); };
  const onKey = (e: RKeyboardEvent, i: number) => {
    const step = e.shiftKey ? 10 : 2, [lo, hi] = lim(i, sizes), [dec, inc] = horiz ? ["ArrowLeft", "ArrowRight"] : ["ArrowUp", "ArrowDown"];
    const to = e.key === dec ? sizes[i]! - step : e.key === inc ? sizes[i]! + step : e.key === "Home" ? lo : e.key === "End" ? hi : null;
    if (to !== null) { e.preventDefault(); set(i, to, sizes); }
  };
  return (
    <div ref={box} className={cx("fx-rsz", className)} data-direction={direction} style={style}>
      {panels.map((p, i) => (
        <div key={p.id} className="fx-rsz__wrap" style={{ display: "contents" }}>
          <div id={`${uid}${p.id}`} className={cx("fx-rsz__panel", p.className)} style={{ flex: `${sizes[i]} 1 0%` }}>{p.children}</div>
          {i < panels.length - 1 && (() => { const [lo, hi] = lim(i, sizes); return (
            <div role="separator" tabIndex={0} className="fx-rsz__handle" aria-label={label} aria-orientation={horiz ? "vertical" : "horizontal"} aria-controls={`${uid}${p.id}`}
              aria-valuenow={Math.round(sizes[i]!)} aria-valuemin={Math.ceil(lo)} aria-valuemax={Math.floor(hi)} aria-valuetext={`${Math.round(sizes[i]!)}%`}
              onPointerDown={(e) => onDown(e, i)} onPointerMove={onMove} onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }}
              onKeyDown={(e) => onKey(e, i)} onDoubleClick={() => set(i, defaults[i]!, defaults)}><i /></div>
          ); })()}
        </div>
      ))}
    </div>
  );
}

/* ───────── TreeView ───────── */
export type TreeNode = { id: string; label: ReactNode; icon?: ReactNode; children?: TreeNode[]; /** tiene hijos por cargar con `loadChildren` */ lazy?: boolean; disabled?: boolean; text?: string };
type Row = { node: TreeNode; level: number; pos: number; size: number; parent: string | null; kids: TreeNode[] | undefined };
/** Árbol WAI-ARIA: ↑↓ mueven, → expande/entra, ← pliega/sube, Inicio/Fin, * expande hermanos, letras saltan por texto, Intro/Espacio seleccionan. */
export function TreeView({ nodes, selectionMode = "single", selected, defaultSelected = [], onSelectedChange, expanded, defaultExpanded = [], onExpandedChange, loadChildren, onActivate, label = "Árbol", className }: {
  nodes: TreeNode[]; selectionMode?: "single" | "multiple"; selected?: string[]; defaultSelected?: string[]; onSelectedChange?: (ids: string[]) => void;
  expanded?: string[]; defaultExpanded?: string[]; onExpandedChange?: (ids: string[]) => void; loadChildren?: (node: TreeNode) => Promise<TreeNode[]>; onActivate?: (node: TreeNode) => void; label?: string; className?: string;
}) {
  const [sel, setSel] = useCtl(selected, defaultSelected, onSelectedChange), [exp, setExp] = useCtl(expanded, defaultExpanded, onExpandedChange);
  const [loaded, setLoaded] = useState<Record<string, TreeNode[]>>({}), [busy, setBusy] = useState<string[]>([]), [failed, setFailed] = useState<string[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null), els = useRef(new Map<string, HTMLElement>()), typed = useRef({ s: "", t: 0 });
  const multi = selectionMode === "multiple";
  const rows = useMemo(() => {
    const out: Row[] = [], walk = (list: TreeNode[], level: number, parent: string | null) => list.forEach((node, i) => {
      const kids = node.children ?? loaded[node.id]; out.push({ node, level, pos: i + 1, size: list.length, parent, kids });
      if (exp.includes(node.id) && kids) walk(kids, level + 1, node.id);
    }); walk(nodes, 1, null); return out;
  }, [nodes, loaded, exp]);
  const isParent = (r: Row) => r.kids ? r.kids.length > 0 : !!r.node.lazy;
  const cur = rows.find((r) => r.node.id === activeId) ?? rows.find((r) => !r.node.disabled);
  const focusId = (id: string) => { setActiveId(id); els.current.get(id)?.focus(); };
  const load = async (n: TreeNode) => {
    if (!loadChildren || busy.includes(n.id)) return;
    setBusy((b) => [...b, n.id]); setFailed((f) => f.filter((x) => x !== n.id));
    try { const k = await loadChildren(n); setLoaded((l) => ({ ...l, [n.id]: k })); } catch { setFailed((f) => [...f, n.id]); setExp(exp.filter((x) => x !== n.id)); }
    setBusy((b) => b.filter((x) => x !== n.id));
  };
  const expand = (r: Row) => { if (!exp.includes(r.node.id)) setExp([...exp, r.node.id]); if (!r.kids) void load(r.node); };
  const collapse = (r: Row) => setExp(exp.filter((x) => x !== r.node.id));
  const choose = (r: Row) => { if (r.node.disabled) return; setSel(multi ? (sel.includes(r.node.id) ? sel.filter((x) => x !== r.node.id) : [...sel, r.node.id]) : [r.node.id]); };
  const onKey = (e: RKeyboardEvent) => {
    if (!cur || e.ctrlKey || e.metaKey || e.altKey) return;
    const i = rows.indexOf(cur), open = exp.includes(cur.node.id), go = (j: number) => { const r = rows[clamp(j, 0, rows.length - 1)]; if (r) focusId(r.node.id); };
    const k = e.key; let h = true;
    if (k === "ArrowDown") go(i + 1); else if (k === "ArrowUp") go(i - 1); else if (k === "Home") go(0); else if (k === "End") go(rows.length - 1);
    else if (k === "ArrowRight") { if (isParent(cur) && !open) expand(cur); else if (open && rows[i + 1]?.parent === cur.node.id) go(i + 1); }
    else if (k === "ArrowLeft") { if (open) collapse(cur); else if (cur.parent) focusId(cur.parent); }
    else if (k === "Enter" || k === " ") { choose(cur); if (k === "Enter") onActivate?.(cur.node); }
    else if (k === "*") rows.filter((r) => r.parent === cur.parent && isParent(r)).forEach(expand);
    else if (k.length === 1) {
      const t = typed.current, now = Date.now(); t.s = now - t.t > 600 ? k.toLowerCase() : t.s + k.toLowerCase(); t.t = now;
      const text = (r: Row) => (typeof r.node.label === "string" ? r.node.label : r.node.text ?? "").toLowerCase();
      const order = [...rows.slice(i + (t.s.length > 1 ? 0 : 1)), ...rows.slice(0, i + 1)], m = order.find((r) => text(r).startsWith(t.s));
      if (m) focusId(m.node.id);
    } else h = false;
    if (h) e.preventDefault();
  };
  return (
    <ul role="tree" aria-label={label} aria-multiselectable={multi || undefined} className={cx("fx-tree", className)} onKeyDown={onKey}>
      {rows.flatMap((r) => {
        const id = r.node.id, parent = isParent(r), open = exp.includes(id), on = sel.includes(id), loading = busy.includes(id);
        const li = (
          <li key={id} role="treeitem" ref={(el) => { if (el) els.current.set(id, el); else els.current.delete(id); }} aria-level={r.level} aria-posinset={r.pos} aria-setsize={r.size}
            aria-expanded={parent ? open : undefined} aria-selected={r.node.disabled ? undefined : on} aria-disabled={r.node.disabled || undefined} aria-busy={loading || undefined}
            tabIndex={cur?.node.id === id ? 0 : -1} onFocus={(e) => { if (e.target === e.currentTarget) setActiveId(id); }} className="fx-tree__item" data-selected={on || undefined}
            onClick={(e) => { e.stopPropagation(); setActiveId(id); choose(r); if (!multi && parent && !r.node.disabled) (open ? collapse : expand)(r); }}
            onDoubleClick={(e) => { e.stopPropagation(); if (!r.node.disabled) onActivate?.(r.node); }}>
            <div className="fx-tree__row" style={{ paddingInlineStart: `calc(${r.level - 1} * 18px + 6px)` }}>
              <span className="fx-tree__tog" data-open={open || undefined} onClick={(e) => { if (parent && !r.node.disabled) { e.stopPropagation(); setActiveId(id); (open ? collapse : expand)(r); } }}>{parent && <Chevron dir="right" />}</span>
              {r.node.icon && <span className="fx-tree__ico" aria-hidden="true">{r.node.icon}</span>}
              <span className="fx-tree__lbl">{r.node.label}</span>
              {failed.includes(id) && <span className="fx-tree__err">No se pudo cargar</span>}
            </div>
          </li>
        );
        return loading ? [li, <li key={`${id}~`} role="none" className="fx-tree__load" style={{ paddingInlineStart: `calc(${r.level} * 18px + 28px)` }}><i className="fx-spin" aria-hidden="true" /> Cargando…</li>] : [li];
      })}
    </ul>
  );
}

/* ───────── Tour ───────── */
export type TourStep = { /** selector CSS o función; sin target el paso se muestra centrado */ target?: string | (() => Element | null); title: ReactNode; content?: ReactNode; placement?: Placement };
type Box = { x: number; y: number; w: number; h: number };
const PAD = 6;
export function Tour({ steps, open, onClose, step, onStepChange, labels }: {
  steps: TourStep[]; open: boolean; onClose: (reason: "finish" | "skip" | "esc") => void; step?: number; onStepChange?: (i: number) => void; labels?: { next?: string; prev?: string; skip?: string; finish?: string };
}) {
  return open && steps.length ? <TourRun steps={steps} onClose={onClose} step={step} onStepChange={onStepChange} labels={labels} /> : null;
}
function TourRun({ steps, onClose, step, onStepChange, labels = {} }: { steps: TourStep[]; onClose: (r: "finish" | "skip" | "esc") => void; step?: number; onStepChange?: (i: number) => void; labels?: { next?: string; prev?: string; skip?: string; finish?: string } }) {
  const back = useRef(document.activeElement as HTMLElement | null).current, [i, setI] = useCtl(step, 0, onStepChange), s = steps[Math.min(i, steps.length - 1)]!, last = i >= steps.length - 1;
  const mask = useRef<HTMLDivElement>(null), card = useRef<HTMLDivElement>(null), anchor = useRef<Element | null>(null), [box, setBox] = useState<Box | null>(null), tid = useId();
  const resolve = () => (typeof s.target === "string" ? document.querySelector(s.target) : s.target?.() ?? null);
  useLayoutEffect(() => { mask.current?.showPopover(); }, []); // antes que useFloat: la tarjeta queda por encima
  const f = useFloat({ open: true, anchor: anchor.current ? anchor as unknown as { current: HTMLElement | null } : { x: innerWidth / 2, y: innerHeight / 2 - 80 }, placement: s.placement ?? "bottom", offset: PAD + 10, dismiss: false });
  useLayoutEffect(() => { anchor.current = resolve(); anchor.current?.scrollIntoView({ block: "center", inline: "nearest" }); }, [i]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    let raf = 0, prev = "";
    const tick = () => {
      const el = anchor.current, r = el?.getBoundingClientRect(), k = r ? `${r.x}|${r.y}|${r.width}|${r.height}` : "";
      if (k !== prev) { prev = k; setBox(r ? { x: r.x, y: r.y, w: r.width, h: r.height } : null); }
      raf = requestAnimationFrame(tick);
    };
    tick(); return () => cancelAnimationFrame(raf);
  }, [i]);
  useLayoutEffect(() => { f.place(); }, [box?.x, box?.y, box?.w, box?.h, i]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { card.current?.querySelector<HTMLElement>("[data-autofocus]")?.focus(); }, [i]);
  useEffect(() => () => back?.focus?.(), []); // eslint-disable-line react-hooks/exhaustive-deps
  const go = (n: number) => { if (n >= 0 && n < steps.length) setI(n); };
  const keys = useRef({ go, i, last, onClose }); keys.current = { go, i, last, onClose };
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      const c = keys.current;
      if (e.key === "Escape") { e.preventDefault(); c.onClose("esc"); }
      else if (e.key === "ArrowRight") c.go(c.i + 1); else if (e.key === "ArrowLeft") c.go(c.i - 1);
      else if (e.key === "Tab") {
        const els = [...(card.current?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? [])]; if (!els.length) return;
        const a = document.activeElement, first = els[0]!, lastEl = els[els.length - 1]!;
        if (!card.current?.contains(a)) { e.preventDefault(); first.focus(); } else if (e.shiftKey && a === first) { e.preventDefault(); lastEl.focus(); } else if (!e.shiftKey && a === lastEl) { e.preventDefault(); first.focus(); }
      }
    };
    addEventListener("keydown", k, true); return () => removeEventListener("keydown", k, true);
  }, []);
  return (
    <>
      <div ref={mask} popover="manual" className="fx-tour__mask">
        {box ? <i className="fx-tour__hole" style={{ left: box.x - PAD, top: box.y - PAD, width: box.w + PAD * 2, height: box.h + PAD * 2 }} /> : <i className="fx-tour__dim" />}
      </div>
      <div ref={(el) => { (f.ref as { current: HTMLDivElement | null }).current = el; (card as { current: HTMLDivElement | null }).current = el; }} popover="manual" role="dialog" aria-modal="true" aria-labelledby={tid} className="fx-pop fx-pop--card fx-tour" style={f.style}>
        <div className="fx-tour__top"><span className="fx-tour__count">Paso {i + 1} de {steps.length}</span></div>
        <h3 id={tid} className="fx-tour__title">{s.title}</h3>
        {s.content && <div className="fx-tour__body">{s.content}</div>}
        <div className="fx-tour__foot">
          {!last ? <Button variant="ghost" size="sm" onClick={() => onClose("skip")}>{labels.skip ?? "Omitir"}</Button> : <span />}
          <span className="fx-tour__nav">
            {i > 0 && <Button variant="outline" size="sm" onClick={() => go(i - 1)}>{labels.prev ?? "Anterior"}</Button>}
            <Button size="sm" data-autofocus onClick={() => (last ? onClose("finish") : go(i + 1))}>{last ? labels.finish ?? "Finalizar" : labels.next ?? "Siguiente"}</Button>
          </span>
        </div>
      </div>
    </>
  );
}
