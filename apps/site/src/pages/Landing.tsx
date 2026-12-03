import { useState } from "react";
import { themes } from "@facet/core";
import { AreaChart, Avatar, AvatarGroup, Badge, Button, Card, Progress, Stat, Switch } from "@facet/react";
import { ArrowRight, Blocks, Check, Copy, Layers, Palette, Terminal, Zap } from "lucide-react";
import { useCopy, useSite } from "../lib/site";
import { SectionHead } from "../sections/Shared";
import { Thumb, templates } from "../templates";
import { Sample } from "./Themes";

function HeroVisual() {
  const [on, setOn] = useState(true);
  return (
    <div className="s-hero__visual" aria-label="Vista previa de componentes">
      <div className="s-float s-float--a"><Stat label="Ingresos" value="$48.2k" delta={12.4} footer={<AreaChart label="Ingresos" height={64} data={[4, 6, 5, 8, 7, 10, 9, 12, 11, 14, 13, 17]} />} /></div>
      <div className="s-float s-float--b"><Card><div className="fx-row"><AvatarGroup>{["Ana Ruiz", "Luis Mora", "Sofía Paz"].map((n) => <Avatar key={n} name={n} size="sm" />)}</AvatarGroup><span className="fx-spacer" /><Badge tone="ok" dot>3 en línea</Badge></div><p style={{ margin: "12px 0 8px" }}><b>Lanzamiento v2</b></p><Progress value={68} label="Progreso del lanzamiento" /></Card></div>
      <div className="s-float s-float--c"><Card><div className="fx-row"><span><b>Modo oscuro</b><br /><span className="fx-muted">Sigue al sistema</span></span><span className="fx-spacer" /><Switch checked={on} onChange={setOn} label="Modo oscuro" /></div></Card></div>
      <div className="s-float s-float--d"><Button size="lg">Empezar gratis <ArrowRight size={16} /></Button></div>
    </div>
  );
}

function Hero() {
  const { copy, done } = useCopy();
  const cmd = "npx facet init";
  return (
    <section className="s-hero s-wrap">
      <div className="s-hero__copy">
        <Badge tone="accent" dot>9 plantillas · React · Ant Design · shadcn</Badge>
        <h1 className="fx-display fx-h1">Interfaces premium, <span className="fx-gradient-text">una plantilla a la vez</span>.</h1>
        <p className="fx-muted s-lead">Componentes, paneles admin y 9 plantillas completas — vidrio iOS, editorial, terminal, brutalista y más — que cambian forma, tipografía y movimiento, no solo el color.</p>
        <div className="s-cta">
          <a href="#/templates"><Button size="lg">Ver plantillas en vivo <ArrowRight size={16} /></Button></a>
          <button type="button" className="s-cmd" onClick={() => copy(cmd)} aria-label={`Copiar ${cmd}`}><Terminal size={15} aria-hidden /><code>{cmd}</code>{done === cmd ? <Check size={15} /> : <Copy size={15} />}</button>
        </div>
      </div>
      <HeroVisual />
    </section>
  );
}

function ThemeStrip() {
  const { theme, setTheme } = useSite();
  return (
    <section className="s-section">
      <div className="s-wrap"><SectionHead eyebrow="Plantillas" title={<>Misma interfaz, <span className="fx-gradient-text">nueve personalidades</span></>}>Cada tarjeta es el mismo componente renderizado en su propio tema. Pulsa una para aplicarla a todo el sitio.</SectionHead></div>
      <div className="s-strip" role="list">
        {themes.map((t) => (
          <div key={t.id} role="listitem" className="s-strip__item" data-active={t.id === theme}>
            <Sample id={t.id} />
            <span className="s-strip__name"><b>{t.name}</b><span className="fx-muted">{t.tagline}</span></span>
            <Button size="sm" variant={t.id === theme ? "soft" : "outline"} aria-pressed={t.id === theme} onClick={() => setTheme(t.id)}>{t.id === theme ? "En uso" : `Usar ${t.name}`}</Button>
          </div>
        ))}
      </div>
    </section>
  );
}

const FEATURES = [
  { icon: Palette, title: "Temas que cambian de verdad", text: "Forma, tipografía, densidad, vidrio y movimiento viven en tokens. Un atributo, otra personalidad.", wide: true },
  { icon: Layers, title: "Multi-framework", text: "React, Ant Design, shadcn y Tailwind v4 salen de la misma fuente." },
  { icon: Terminal, title: "Se instala como shadcn", text: "facet add button: el código llega a tu repo y es tuyo." },
  { icon: Blocks, title: "Plantillas completas", text: "Dashboard, autenticación y ajustes, responsivos por contenedor.", wide: true },
  { icon: Zap, title: "CSS puro, cero runtime", text: "Sin CSS-in-JS. Rápido, cacheable y compatible con cualquier stack." },
  { icon: Check, title: "Contraste AA verificado", text: "Pruebas automáticas validan cada tema." },
];
function Features() {
  return (
    <section className="s-section s-wrap">
      <SectionHead eyebrow="Por qué Facet" title="Hecho para equipos que quieren verse bien y entregar rápido" />
      <div className="s-bento">
        {FEATURES.map(({ icon: Icon, title, text, wide }) => (
          <Card key={title} className={wide ? "s-bento__wide" : undefined}><span className="s-ico"><Icon size={20} aria-hidden /></span><h3 className="fx-display fx-h3" style={{ margin: "14px 0 6px" }}>{title}</h3><p className="fx-muted">{text}</p></Card>
        ))}
      </div>
    </section>
  );
}

function Showcase() {
  const { theme } = useSite();
  return (
    <section className="s-section s-wrap">
      <SectionHead eyebrow="Plantillas completas" title={<>Paneles reales, <span className="fx-gradient-text">listos para usar</span></>}>Miniaturas vivas en la plantilla «{themes.find((t) => t.id === theme)!.name}». Ábrelas para interactuar.</SectionHead>
      <div className="s-showcase">
        {templates.map((t) => (
          <a key={t.id} href={`#/templates/${t.id}`} className="s-showcase__card" aria-label={`Abrir plantilla ${t.name}`}>
            <Thumb template={t.id} theme={theme} />
            <span className="s-showcase__meta"><b>{t.name}</b><span className="fx-muted">{t.desc}</span></span>
          </a>
        ))}
      </div>
    </section>
  );
}

function Frameworks() {
  const items = [["React", "Componentes tipados", true], ["Ant Design", "Tokens por tema", true], ["shadcn/ui", "Variables :root", true], ["Tailwind v4", "@theme", true], ["Vue · Svelte · Angular", "Clases CSS (sin wrappers aún)", false]] as const;
  return (
    <section className="s-section s-wrap">
      <SectionHead eyebrow="Frameworks" title="Tu stack, tu tema" />
      <ul className="s-fw">{items.map(([n, d, ok]) => <li key={n}><Card variant="flat"><b>{n}</b><p className="fx-muted">{d}</p><Badge tone={ok ? "ok" : "warn"} dot>{ok ? "Disponible" : "Parcial"}</Badge></Card></li>)}</ul>
      <p style={{ marginTop: 18 }}><a href="#/frameworks"><Button variant="soft">Ver demo de Ant Design <ArrowRight size={16} /></Button></a></p>
    </section>
  );
}

function Final() {
  return (
    <section className="s-wrap s-section">
      <Card variant="accent" className="s-final"><div><h2 className="fx-display fx-h2">Empieza con la plantilla que te represente.</h2><p style={{ opacity: 0.85, marginTop: 8 }}>Instálala, cámbiala cuando quieras y crea la tuya en minutos.</p></div><a href="#/docs"><Button variant="outline" size="lg">Ver instalación</Button></a></Card>
    </section>
  );
}

export function Landing() { return <><Hero /><ThemeStrip /><Features /><Showcase /><Frameworks /><Final /></>; }
