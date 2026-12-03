import { useEffect, useRef, useState } from "react";
import { themes, themeById } from "@facet/core";
import { Button, Island } from "@facet/react";
import { ArrowRight, ArrowUp, Blocks, Check, ChevronDown, ChevronRight, Copy, Layers, LayoutTemplate, LogOut, Menu, Monitor, Palette, Search, Smartphone, Terminal, X } from "lucide-react";
import { GROUPS, demos } from "../lib/demos";
import { useCopy, useNarrow, useRoute, useSite } from "../lib/site";
import { SCREENS, demoHref, templates } from "../templates";
import { Mark, Preview } from "./Brand";
import { SearchPalette } from "./Search";

const isMac = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform);
const groupFirst = (g: string) => demos.find((d) => d.group === g)?.id ?? "";
const T = templates[0];
const SHEET = [
  ["#/componentes", "Componentes", `${demos.length} demos en vivo`, Blocks],
  ["#/plantillas", "Plantillas", "Atlas · web y móvil", LayoutTemplate],
  ["#/temas", "Temas", `${themes.length} plantillas de diseño`, Palette],
  ["#/frameworks", "Frameworks", "React, Ant Design, shadcn", Layers],
  ["#/instalar", "Instalación", "CLI y tokens CSS", Terminal],
] as const;

export function Logo({ tag }: { tag?: boolean }) {
  return (
    <a href="#/" className="s-logo" aria-label="Facet, inicio">
      <Mark />Facet{tag && <small>v0.1</small>}
    </a>
  );
}

function ThemeSwatches({ onPick }: { onPick?: () => void }) {
  const { theme, setTheme } = useSite();
  return (
    <div className="s-sw" role="group" aria-label="Plantillas">
      {themes.map((t) => (
        <button key={t.id} type="button" aria-pressed={t.id === theme} onClick={() => { setTheme(t.id); onPick?.(); }} title={t.name}>
          <Preview t={t} /><span>{t.name}</span>
        </button>
      ))}
    </div>
  );
}

/** Contenido del menú «Explorar»: lo usan el menú de escritorio y la hoja móvil. */
function Explore({ close }: { close: () => void }) {
  return (
    <div className="s-explore">
      <section aria-labelledby="ex-c">
        <h2 id="ex-c"><a href="#/componentes" onClick={close}>Componentes <span>{demos.length}</span></a></h2>
        <ul>{GROUPS.filter((g) => groupFirst(g)).map((g) => <li key={g}><a href={`#/componentes/${groupFirst(g)}`} onClick={close}>{g}<span>{demos.filter((d) => d.group === g).length}</span></a></li>)}</ul>
        <a className="s-explore__fx" href="#/componentes/island" onClick={close}>Efectos · Isla dinámica <ArrowRight size={14} aria-hidden /></a>
      </section>
      <section aria-labelledby="ex-t">
        <h2 id="ex-t"><a href="#/plantillas" onClick={close}>Plantillas <span>{templates.length}</span></a></h2>
        <p className="s-explore__t"><b>{T.name}</b><span>{T.kind}</span></p>
        <div className="s-explore__act"><a href={demoHref("resumen", "web")} onClick={close}><Monitor size={14} aria-hidden /> Web</a><a href={demoHref("resumen", "movil")} onClick={close}><Smartphone size={14} aria-hidden /> Móvil</a></div>
        <ul>{SCREENS.map((s) => <li key={s.id}><a href={demoHref(s.id, "web")} onClick={close}><s.Icon size={14} aria-hidden />{s.name}</a></li>)}</ul>
      </section>
      <section aria-labelledby="ex-p">
        <h2 id="ex-p"><a href="#/temas" onClick={close}>Temas <span>{themes.length}</span></a></h2>
        <ThemeSwatches onPick={close} />
      </section>
    </div>
  );
}

export function Nav({ page }: { page: string }) {
  const [mega, setMega] = useState(false), [menu, setMenu] = useState(false), [find, setFind] = useState(false), [stuck, setStuck] = useState(false);
  const head = useRef<HTMLElement>(null), timer = useRef<number>(0);
  const closeAll = () => { setMega(false); setMenu(false); };
  useEffect(closeAll, [page]);
  useEffect(() => { const h = () => setStuck(scrollY > 8); h(); addEventListener("scroll", h, { passive: true }); return () => removeEventListener("scroll", h); }, []);
  useEffect(() => { document.body.style.overflow = menu ? "hidden" : ""; return () => { document.body.style.overflow = ""; }; }, [menu]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const typing = /INPUT|TEXTAREA|SELECT/.test((e.target as HTMLElement)?.tagName) || (e.target as HTMLElement)?.isContentEditable;
      if ((e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing)) { e.preventDefault(); closeAll(); setFind(true); }
      if (e.key === "Escape") closeAll();
    };
    const away = (e: PointerEvent) => { if (!head.current?.contains(e.target as Node)) setMega(false); };
    addEventListener("keydown", key); document.addEventListener("pointerdown", away);
    return () => { removeEventListener("keydown", key); document.removeEventListener("pointerdown", away); };
  }, []);
  const hover = (on: boolean) => { if (!matchMedia("(hover: hover)").matches) return; clearTimeout(timer.current); timer.current = window.setTimeout(() => setMega(on), on ? 60 : 160); };
  return (
    <header ref={head} className="s-nav" data-stuck={stuck} onMouseLeave={() => hover(false)}>
      <div className="s-nav__bar">
        <Logo tag />
        <nav aria-label="Principal" className="s-nav__links">
          <div onMouseEnter={() => hover(true)}>
            <button type="button" className="s-nav__item" aria-expanded={mega} aria-controls="s-mega" data-active={["componentes", "plantillas", "temas"].includes(page)} onClick={() => setMega(!mega)}>Explorar <ChevronDown size={14} aria-hidden /></button>
          </div>
          <a className="s-nav__item" href="#/frameworks" aria-current={page === "frameworks" ? "page" : undefined}>Frameworks</a>
          <a className="s-nav__item" href="#/instalar" aria-current={page === "instalar" ? "page" : undefined}>Instalación</a>
        </nav>
        <button type="button" className="s-find" onClick={() => setFind(true)} aria-label="Buscar"><Search size={16} aria-hidden /><span>Buscar componentes, temas…</span><kbd>{isMac ? "⌘ K" : "Ctrl K"}</kbd></button>
        <a href={demoHref()} className="s-nav__cta"><Button size="sm">Abrir la demo <ArrowRight size={14} /></Button></a>
        <button type="button" className="s-ibtn s-nav__find" onClick={() => setFind(true)} aria-label="Buscar"><Search size={20} /></button>
        <button type="button" className="s-ibtn s-nav__menu" aria-label={menu ? "Cerrar menú" : "Abrir menú"} aria-expanded={menu} onClick={() => setMenu(!menu)}>{menu ? <X size={22} /> : <Menu size={22} />}</button>
      </div>
      {mega && <div id="s-mega" className="s-mega" role="region" aria-label="Explorar"><div className="s-wrap"><Explore close={closeAll} /></div></div>}
      {menu && (
        <div className="s-sheet" role="dialog" aria-label="Menú">
          <button type="button" className="s-find s-find--sheet" onClick={() => { setMenu(false); setFind(true); }}><Search size={16} aria-hidden /><span>Buscar componentes, temas…</span></button>
          <nav className="s-sheet__nav" aria-label="Secciones">
            {SHEET.map(([href, title, sub, Icon]) => (
              <a key={href} href={href} aria-current={page === href.slice(2) ? "page" : undefined}><Icon size={20} aria-hidden /><span><b>{title}</b><small>{sub}</small></span><ChevronRight size={18} aria-hidden /></a>
            ))}
          </nav>
          <section className="s-sheet__sec" aria-labelledby="sh-demo"><h2 id="sh-demo">Demo en vivo</h2>
            <div className="s-sheet__cta"><a href={demoHref("resumen", "web")}><Button block variant="outline"><Monitor size={16} /> Web</Button></a><a href={demoHref("resumen", "movil")}><Button block><Smartphone size={16} /> Móvil</Button></a></div></section>
          <section className="s-sheet__sec" aria-labelledby="sh-theme"><h2 id="sh-theme">Probar plantilla</h2><ThemeSwatches onPick={closeAll} /></section>
        </div>
      )}
      <SearchPalette open={find} onClose={() => setFind(false)} />
    </header>
  );
}

/** Isla dinámica: control central de plantilla. Abajo en el sitio; arriba en la demo de escritorio; sobre la barra de pestañas en la demo móvil. */
export function Dock() {
  const { theme, setTheme } = useSite();
  const { page, parts } = useRoute();
  const [open, setOpen] = useState(false);
  const narrow = useNarrow();
  const inDemo = page === "demo";
  const section = SCREENS.some((s) => s.id === parts[2]) ? parts[2] : "resumen", device = parts[3] === "movil" ? "movil" : "web";
  const cur = themeById(theme);
  const go = (s: string, d: "web" | "movil") => { location.hash = demoHref(s, d); };
  useEffect(() => setOpen(false), [page]);
  const Dev = device === "movil" ? Smartphone : Monitor;
  return (
    <div className="s-dock" data-pos={inDemo && !narrow ? "top" : "bottom"} data-demo={inDemo}>
      <Island open={open} onOpenChange={setOpen} width={420} height="auto" compactWidth={inDemo ? 172 : 150} label="Cambiar plantilla"
        compact={<span className="s-dock__c"><Palette size={15} aria-hidden /><b>{cur.name}</b>{inDemo && <Dev size={15} aria-label={device === "movil" ? "Versión móvil" : "Versión web"} role="img" />}</span>}
        expanded={
          <div className="s-dock__e">
            <div className="s-dock__head"><span><Palette size={14} aria-hidden /> Plantilla <b>{cur.name}</b></span><button type="button" onClick={() => setOpen(false)} aria-label="Cerrar"><X size={16} /></button></div>
            <div className="s-dock__grid" role="group" aria-label="Plantillas">
              {themes.map((t) => (
                <button key={t.id} type="button" aria-pressed={t.id === theme} onClick={() => setTheme(t.id)}
                  style={{ background: t.color.bg, color: t.color.fg, fontFamily: t.font.display, fontWeight: t.font.displayWeight, borderColor: t.color.lineStrong }}>
                  <i style={{ background: t.color.accent }} /><span>{t.name}</span>
                </button>
              ))}
            </div>
            {inDemo && (
              <>
                <div className="s-dock__row" role="group" aria-label="Versión">
                  <div className="s-dock__seg">
                    <button type="button" aria-pressed={device === "web"} onClick={() => go(section, "web")}><Monitor size={15} aria-hidden /> Web</button>
                    <button type="button" aria-pressed={device === "movil"} onClick={() => go(section, "movil")}><Smartphone size={15} aria-hidden /> Móvil</button>
                  </div>
                  <a className="s-dock__out" href="#/plantillas" aria-label="Salir de la demo" title="Salir de la demo"><LogOut size={15} aria-hidden /><span>Salir</span></a>
                </div>
                <div className="s-dock__row s-dock__row--scroll" role="group" aria-label={`Pantallas de ${T.name}`}>
                  {SCREENS.map((s) => <button key={s.id} type="button" aria-pressed={section === s.id} onClick={() => go(s.id, device)}><s.Icon size={14} aria-hidden />{s.name}</button>)}
                </div>
              </>
            )}
          </div>
        } />
    </div>
  );
}

export function Footer() {
  const { theme } = useSite();
  const { copy, done } = useCopy();
  const cmd = "npx facet init";
  const cur = themeById(theme);
  const soon = (l: string) => <li><span className="s-foot__soon">{l}<small>Pronto</small></span></li>;
  return (
    <footer className="s-foot">
      <div className="s-wrap s-foot__grid">
        <div className="s-foot__brand">
          <Logo tag />
          <p>Componentes, plantillas y temas para productos que quieren verse propios.</p>
          <button type="button" className="s-cmd" onClick={() => copy(cmd)} aria-label={`Copiar ${cmd}`}><code>{cmd}</code>{done === cmd ? <Check size={15} /> : <Copy size={15} />}</button>
          <div className="s-foot__try"><span>Probar plantilla</span><ThemeSwatches /></div>
        </div>
        <nav aria-label="Explorar" className="s-foot__col"><h2>Explorar</h2><ul>
          <li><a href="#/componentes">Componentes<small>{demos.length}</small></a></li>
          <li><a href="#/plantillas">Plantillas<small>{templates.length}</small></a></li>
          <li><a href="#/temas">Temas<small>{themes.length}</small></a></li>
          <li><a href="#/componentes/island">Efectos · Isla dinámica</a></li>
        </ul></nav>
        <nav aria-label="Recursos" className="s-foot__col"><h2>Recursos</h2><ul>
          <li><a href="#/instalar">Instalación y CLI</a></li>
          <li><a href="#/frameworks">Ant Design y shadcn</a></li>
          <li><a href="#/instalar">Tokens CSS</a></li>
          <li><a href={demoHref()}>Demo en vivo</a></li>
        </ul></nav>
        <nav aria-label="Comunidad" className="s-foot__col"><h2>Comunidad</h2><ul>
          <li><a href="#/temas">Crear un tema</a></li>
          {soon("Creadores")}{soon("Publicar un recurso")}{soon("Comunidad")}
        </ul></nav>
      </div>
      <div className="s-wrap s-foot__bar">
        <span>© 2026 Facet</span><span>v0.1.0 · {themes.length} temas · contraste AA verificado</span><span>Los datos de las demos son de ejemplo</span>
        <button type="button" className="s-foot__top" onClick={() => scrollTo({ top: 0 })}>Volver arriba <ArrowUp size={14} aria-hidden /></button>
      </div>
      <div className="s-foot__word" aria-hidden="true"><span>Facet</span><small>Tipografía activa · {cur.font.display.split(",")[0].replaceAll('"', "").replace(" Variable", "")}</small></div>
    </footer>
  );
}
