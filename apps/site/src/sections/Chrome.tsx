import { useEffect, useState } from "react";
import { themes, themeById } from "@facet/core";
import { Button, Island } from "@facet/react";
import { ArrowLeft, Menu, X } from "lucide-react";
import { useNarrow, useRoute, useSite } from "../lib/site";
import { templates } from "../templates";

export const LINKS = [["componentes", "Componentes"], ["plantillas", "Plantillas"], ["temas", "Temas"], ["frameworks", "Frameworks"], ["instalar", "Instalación"]] as const;

export function Logo() {
  return (
    <a href="#/" className="s-logo" aria-label="Facet, inicio">
      <span className="s-logo__mark" aria-hidden><svg width="13" height="13" viewBox="0 0 16 16" fill="currentColor"><path d="M2 3h12L8 14z" /></svg></span>Facet
    </a>
  );
}

export function Nav({ page }: { page: string }) {
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [page]);
  useEffect(() => { document.body.style.overflow = open ? "hidden" : ""; return () => { document.body.style.overflow = ""; }; }, [open]);
  return (
    <header className="s-nav">
      <Logo />
      <nav aria-label="Principal" className="s-nav__links">
        {LINKS.map(([k, label]) => <a key={k} href={`#/${k}`} aria-current={page === k ? "page" : undefined}>{label}</a>)}
      </nav>
      <a href="#/demo/resumen/web" className="s-nav__cta"><Button size="sm">Abrir la demo</Button></a>
      <button type="button" className="s-nav__menu" aria-label={open ? "Cerrar menú" : "Abrir menú"} aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X size={22} /> : <Menu size={22} />}</button>
      {open && (
        <nav className="s-sheet" aria-label="Menú">
          {LINKS.map(([k, label]) => <a key={k} href={`#/${k}`} aria-current={page === k ? "page" : undefined}>{label}</a>)}
          <a href="#/demo/resumen/movil" className="s-sheet__cta"><Button size="lg" block>Abrir la demo</Button></a>
        </nav>
      )}
    </header>
  );
}

/** Isla dinámica: control central de plantilla. Abajo en el sitio; arriba dentro de la demo (donde la barra de pestañas ocupa el borde inferior). */
export function Dock() {
  const { theme, setTheme } = useSite();
  const { page, parts } = useRoute();
  const [open, setOpen] = useState(false);
  const inDemo = page === "demo", narrow = useNarrow();
  const coarse = typeof matchMedia !== "undefined" && matchMedia("(pointer: coarse)").matches;
  const section = parts[1] || "resumen", device = parts[2] === "movil" ? "movil" : "web";
  const cur = themeById(theme);
  const go = (s: string, d: string) => { location.hash = `#/demo/${s}/${d}`; };
  useEffect(() => setOpen(false), [page]);
  return (
    <div className="s-dock" data-pos={inDemo && !narrow ? "top" : "bottom"} data-demo={inDemo}>
      <Island open={open} onOpenChange={setOpen} width={inDemo ? 470 : 400} height={coarse ? (inDemo ? 332 : 224) : inDemo ? 280 : 184} label="Cambiar plantilla"
        compact={
          <span className="s-dock__c"><i className="s-dock__dot" style={{ background: cur.color.accent }} /><b>{cur.name}</b>{inDemo && <span>{device === "movil" ? "Móvil" : "Web"}</span>}</span>
        }
        expanded={
          <div className="s-dock__e">
            <div className="s-dock__head"><span>Plantilla · {cur.name}</span><button type="button" onClick={() => setOpen(false)} aria-label="Cerrar"><X size={16} /></button></div>
            <div className="s-dock__grid" role="group" aria-label="Plantillas">
              {themes.map((t) => (
                <button key={t.id} type="button" aria-pressed={t.id === theme} onClick={() => setTheme(t.id)}
                  style={{ background: t.color.bg, color: t.color.fg, fontFamily: t.font.display, fontWeight: t.font.displayWeight, borderColor: t.color.lineStrong }}>
                  <i style={{ background: t.color.accent }} />{t.name}
                </button>
              ))}
            </div>
            {inDemo && (
              <>
                <div className="s-dock__row" role="group" aria-label="Versión">
                  {([["web", "Web"], ["movil", "Móvil"]] as const).map(([d, l]) => <button key={d} type="button" aria-pressed={device === d} onClick={() => go(section, d)}>{l}</button>)}
                  <a href="#/plantillas"><ArrowLeft size={14} /> Salir de la demo</a>
                </div>
                <div className="s-dock__row s-dock__row--scroll" role="group" aria-label="Sección">
                  {templates.map((t) => <button key={t.id} type="button" aria-pressed={section === t.id} onClick={() => go(t.id, device)}>{t.name}</button>)}
                </div>
              </>
            )}
          </div>
        } />
    </div>
  );
}

export function Footer() {
  return (
    <footer className="s-footer">
      <div><Logo /><p className="fx-muted">Componentes y plantillas para React, Ant Design, shadcn y CSS puro. Los datos de las demos son de ejemplo.</p></div>
      <nav aria-label="Pie" className="s-footer__links">{LINKS.map(([k, l]) => <a key={k} href={`#/${k}`}>{l}</a>)}</nav>
    </footer>
  );
}
