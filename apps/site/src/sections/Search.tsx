import { useEffect, useMemo, useRef, useState } from "react";
import { themes } from "@facet/core";
import { Blocks, CornerDownLeft, FileText, LayoutTemplate, Monitor, Palette, Search, Smartphone, type LucideIcon } from "lucide-react";
import { demos } from "../lib/demos";
import { navigate, useSite } from "../lib/site";
import { allScreens, demoHref } from "../templates";

type Item = { id: string; group: string; label: string; hint?: string; Icon: LucideIcon; run: () => void };
const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const go = (hash: string) => () => { navigate(hash); };

/** Paleta de búsqueda (Ctrl/⌘ K o «/»): componentes, pantallas de la plantilla, temas y páginas. Todo lo que lista existe. */
export function SearchPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { setTheme } = useSite();
  const dlg = useRef<HTMLDialogElement>(null);
  const [q, setQ] = useState(""), [cur, setCur] = useState(0);
  const items = useMemo<Item[]>(() => [
    ...[["componentes", "Componentes", Blocks], ["plantillas", "Plantillas", LayoutTemplate], ["temas", "Temas", Palette], ["frameworks", "Frameworks", FileText], ["instalar", "Instalación", FileText]].map(([k, l, Icon]) => ({ id: `p-${k}`, group: "Páginas", label: l as string, Icon: Icon as LucideIcon, run: go(`/${k}`) })),
    ...allScreens.flatMap((s) => [
      { id: `d-${s.template.id}-${s.id}-w`, group: `Plantilla ${s.template.name}`, label: `${s.name} · versión web`, hint: s.desc, Icon: Monitor, run: go(demoHref(s.id, "web", s.template.id)) },
      { id: `d-${s.template.id}-${s.id}-m`, group: `Plantilla ${s.template.name}`, label: `${s.name} · versión móvil`, hint: s.desc, Icon: Smartphone, run: go(demoHref(s.id, "movil", s.template.id)) },
    ]),
    ...demos.map((d) => ({ id: `c-${d.id}`, group: "Componentes", label: d.title, hint: d.desc, Icon: Blocks, run: go(`/componentes/${d.id}`) })),
    ...themes.map((t) => ({ id: `t-${t.id}`, group: "Temas", label: `Usar ${t.name}`, hint: t.tagline, Icon: Palette, run: () => setTheme(t.id) })),
  ], [setTheme]);
  const shown = useMemo(() => { const w = norm(q).split(/\s+/).filter(Boolean); return items.filter((i) => w.every((x) => norm(`${i.label} ${i.hint ?? ""} ${i.group}`).includes(x))).slice(0, 30); }, [q, items]);
  useEffect(() => setCur(0), [q]);
  useEffect(() => { const d = dlg.current; if (!d) return; if (open && !d.open) { setQ(""); d.showModal(); } if (!open && d.open) d.close(); }, [open]);
  useEffect(() => { dlg.current?.querySelector<HTMLElement>(`[data-i="${cur}"]`)?.scrollIntoView({ block: "nearest" }); }, [cur]);
  const choose = (i?: Item) => { if (!i) return; onClose(); i.run(); };
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setCur((c) => Math.min(c + 1, shown.length - 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setCur((c) => Math.max(c - 1, 0)); }
    else if (e.key === "Enter") { e.preventDefault(); choose(shown[cur]); }
  };
  let lastGroup = "";
  return (
    <dialog ref={dlg} className="s-pal" aria-label="Buscar" onClose={onClose} onClick={(e) => e.target === dlg.current && onClose()}>
      <div className="s-pal__box" onKeyDown={onKey}>
        <div className="s-pal__in"><Search size={18} aria-hidden /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Busca componentes, pantallas, temas…" aria-label="Buscar" role="combobox" aria-expanded="true" aria-controls="s-pal-list" aria-activedescendant={shown[cur] ? `s-pal-${shown[cur].id}` : undefined} autoFocus /></div>
        <ul id="s-pal-list" role="listbox" className="s-pal__list">
          {shown.length === 0 && <li className="s-pal__empty">Nada coincide con «{q}».</li>}
          {shown.map((it, i) => {
            const head = it.group !== lastGroup ? (lastGroup = it.group) : null;
            return (
              <li key={it.id} role="presentation">
                {head && <div className="s-pal__group">{head}</div>}
                <button id={`s-pal-${it.id}`} data-i={i} role="option" aria-selected={i === cur} type="button" className="s-pal__item" onMouseMove={() => setCur(i)} onClick={() => choose(it)}>
                  <it.Icon size={16} aria-hidden /><span><b>{it.label}</b>{it.hint && <small>{it.hint}</small>}</span>{i === cur && <CornerDownLeft size={14} aria-hidden />}
                </button>
              </li>
            );
          })}
        </ul>
        <div className="s-pal__foot"><span><kbd>↑</kbd><kbd>↓</kbd> navegar</span><span><kbd>Enter</kbd> abrir</span><span><kbd>Esc</kbd> cerrar</span></div>
      </div>
    </dialog>
  );
}
