import { useState } from "react";
import { themes } from "@facet/core";
import { Button, Island } from "@facet/react";
import { Palette } from "lucide-react";
import { useSite } from "../lib/site";

export const LINKS = [["components", "Componentes"], ["templates", "Plantillas"], ["themes", "Temas"], ["frameworks", "Frameworks"], ["docs", "Instalación"]] as const;

export function Logo() {
  return (
    <a href="#/" className="s-logo" aria-label="Facet, inicio">
      <span className="fx-brand__mark"><svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden><path d="M2 3h12L8 14z" /></svg></span>Facet
    </a>
  );
}

export function Nav({ page }: { page: string }) {
  return (
    <header className="s-nav">
      <Logo />
      <nav aria-label="Principal" className="s-nav__links">
        {LINKS.map(([k, label]) => <a key={k} href={`#/${k}`} aria-current={page === k ? "page" : undefined}>{label}</a>)}
      </nav>
      <a href="#/docs"><Button size="sm">Empezar</Button></a>
    </header>
  );
}

/** Isla dinámica flotante: cambia el tema de TODO el sitio en vivo. */
export function Dock() {
  const { theme, setTheme } = useSite();
  const [open, setOpen] = useState(false);
  const cur = themes.find((t) => t.id === theme)!;
  return (
    <div className="s-dock">
      <Island open={open} onOpenChange={setOpen} width={Math.min(420, typeof window === "undefined" ? 420 : window.innerWidth - 24)} height={176} label="Cambiar plantilla"
        compact={<span className="s-dock__c"><Palette size={15} aria-hidden /><b>{cur.name}</b><span className="s-dock__dot" style={{ background: cur.color.accent }} /></span>}
        expanded={
          <div className="s-dock__e">
            <div className="s-dock__head"><span>Plantilla activa · {cur.name}</span><button type="button" onClick={() => setOpen(false)} aria-label="Cerrar">✕</button></div>
            <div className="s-dock__grid">
              {themes.map((t) => (
                <button key={t.id} type="button" aria-pressed={t.id === theme} onClick={() => { setTheme(t.id); setOpen(false); }}>
                  <i style={{ background: `linear-gradient(135deg, ${t.color.accent} 50%, ${t.color.bg} 50%)` }} />{t.name}
                </button>
              ))}
            </div>
          </div>
        } />
    </div>
  );
}

export function Footer() {
  return (
    <footer className="s-footer">
      <Logo />
      <p className="fx-muted">Plantillas, componentes y paneles admin para React, Ant Design, shadcn/Tailwind y CSS puro. Los datos de las demos son de ejemplo.</p>
      <nav aria-label="Pie" className="s-footer__links">{LINKS.map(([k, l]) => <a key={k} href={`#/${k}`}>{l}</a>)}</nav>
    </footer>
  );
}
