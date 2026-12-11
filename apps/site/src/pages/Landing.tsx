import { useEffect, useState } from "react";
import { aiGuide, themes } from "@facet/core";
import { Button, Theme } from "@facet/react";
import { ArrowRight, Check, Copy, Monitor, Smartphone, Terminal } from "lucide-react";
import { useCopy, useSite } from "../lib/site";
import { Preview } from "../sections/Brand";
import { Code } from "../sections/Shared";
import { Thumb, demoHref, templates, families } from "../templates";
import { FwLogo } from "../sections/Logos";
import { Sample } from "./Themes";

function Hero() {
  const { theme } = useSite();
  const { copy, done } = useCopy();
  const cmd = "npx @zahidhm/facetui init";
  return (
    <section className="s-hero s-wrap">
      <h1 className="fx-display s-display">Cambia de tema,<br />no de código.</h1>
      <div className="s-hero__row">
        <p className="s-lead">Facet reúne componentes y aplicaciones de ejemplo completas en cinco tipos de plantilla, cada una en tres variantes, y nueve temas. Un atributo HTML cambia la forma, la tipografía, la densidad y el movimiento de toda la interfaz.</p>
        <div className="s-cta">
          <a href={demoHref()}><Button size="lg">Abrir la demo <ArrowRight size={16} /></Button></a>
          <button type="button" className="s-cmd" onClick={() => copy(cmd)} aria-label={`Copiar ${cmd}`}><Terminal size={15} aria-hidden /><code>{cmd}</code>{done === cmd ? <Check size={15} /> : <Copy size={15} />}</button>
        </div>
      </div>
      <div className="s-stage" aria-label="Vista previa de la demo en escritorio y móvil">
        <a href={demoHref()} className="s-stage__web" aria-label="Abrir la demo web"><Thumb template="atlas" section="resumen" theme={theme} /></a>
        <a href={demoHref("resumen", "movil")} className="s-stage__phone" aria-label="Abrir la demo móvil"><Thumb template="atlas" section="resumen" theme={theme} device="phone" /></a>
      </div>
    </section>
  );
}

function Worlds() {
  const { theme, setTheme } = useSite();
  return (
    <section id="sec-worlds" className="s-section" aria-labelledby="worlds">
      <div className="s-wrap s-sec-head"><h2 id="worlds" className="fx-display s-h2">No son nueve paletas.</h2><p className="s-lead">Cada tema cambia el radio, el borde, la sombra, la tipografía y la velocidad. Debajo, el mismo bloque de interfaz en cada tema.</p>
        <div className="s-jump" role="group" aria-label="Ir a un tema">{themes.map((t) => <button key={t.id} type="button" onClick={() => document.querySelector(`[data-world="${t.id}"]`)?.scrollIntoView({ behavior: "smooth", block: "start" })}><Preview t={t} /><span>{t.name}</span></button>)}</div></div>
      <div className="s-worlds">
        {themes.map((t) => (
          <Theme key={t.id} id={t.id} className="s-world" data-world={t.id}>
            <div className="s-wrap s-world__in">
              <div className="s-world__name"><h3 className="fx-display">{t.name}</h3><p className="fx-muted">{t.tagline}</p>
                <div className="s-world__act"><Button size="sm" variant={t.id === theme ? "soft" : "outline"} onClick={() => setTheme(t.id)} aria-pressed={t.id === theme}>{t.id === theme ? "En uso" : "Usar en el sitio"}</Button></div></div>
              <Sample id={t.id} bare />
            </div>
          </Theme>
        ))}
      </div>
    </section>
  );
}

function Showcase() {
  const { theme } = useSite();
  return (
    <section id="sec-atlas" className="s-section s-wrap" aria-labelledby="apps">
      <div className="s-sec-head"><h2 id="apps" className="fx-display s-h2">Cinco tipos de plantilla, quince aplicaciones reales.</h2><p className="s-lead">Cinco familias —panel, tienda, proyectos, mensajes y sitio— con tres variantes cada una, y cada variante con su propia estructura. Funcionan: formularios con validación, tablas con filtros, arrastrar y soltar, descargas.</p></div>
      <ul className="s-cards">
        {templates.filter((t) => t.id === t.family).map((t) => (
          <li key={t.id} className="s-tcard">
            <a href={demoHref(t.thumb.web, "web", t.id)} className="s-tcard__shot" aria-label={`Abrir ${t.name} en versión web`}><Thumb template={t.id} section={t.thumb.web} theme={theme} /></a>
            <div className="s-tcard__txt"><h3 className="fx-display s-h3">{t.name} <span className="fx-muted">· {t.kind}</span></h3><p className="fx-muted">{t.layout}</p>
              <div className="s-cta"><a href={demoHref(t.thumb.web, "web", t.id)}><Button variant="outline" size="sm"><Monitor size={14} /> Web</Button></a><a href={demoHref(t.thumb.phone, "movil", t.id)}><Button variant="outline" size="sm"><Smartphone size={14} /> Móvil</Button></a></div></div>
          </li>
        ))}
      </ul>
      <p style={{ marginTop: 28 }}><a href="/plantillas"><Button variant="soft">Ver las {templates.length} variantes <ArrowRight size={16} /></Button></a></p>
    </section>
  );
}

function Install() {
  return (
    <section id="sec-install" className="s-section s-wrap s-install" aria-labelledby="inst">
      <div>
        <h2 id="inst" className="fx-display s-h2">Se instala como shadcn.</h2>
        <p className="s-lead">El código llega a tu repositorio y es tuyo. Sin runtime de estilos: el tema es CSS.</p>
        <dl className="s-fw">
          {([["React", "Componentes tipados", "Disponible"], ["Ant Design", "Tokens por tema, demo en vivo", "Disponible"], ["shadcn/ui", "Variables :root por tema", "Generado"], ["Tailwind v4", "Bloque @theme", "Generado"], ["Vue, Svelte, Angular", "Clases CSS fx-*", "Solo CSS"]] as const).map(([n, d, s]) => (
            <div key={n}><dt><span className="s-fwn">{(n === "Vue, Svelte, Angular" ? ["vue", "svelte", "angular"] : [({ "React": "react", "Ant Design": "antd", "shadcn/ui": "shadcn", "Tailwind v4": "tailwind" } as Record<string, string>)[n]]).map((i) => <FwLogo key={i} id={i} size={18} />)} {n}</span></dt><dd>{d}</dd><dd className="s-fw__s">{s}</dd></div>
          ))}
        </dl>
      </div>
      <Code title="terminal" code={`npx @zahidhm/facetui init --theme paper\nnpx @zahidhm/facetui add button card stat table\n\n# otros frameworks\nnpx @zahidhm/facetui export antd paper\nnpx @zahidhm/facetui export shadcn paper\nnpx @zahidhm/facetui export tailwind`} />
    </section>
  );
}

function ForAI() {
  const { theme } = useSite();
  const prompt = `Crea [lo que quieres] con Facet.
1. Ejecuta: npx @zahidhm/facetui init --for "[describe el producto]"
2. Lee FACET.md y sigue sus pasos.
3. Al terminar ejecuta: npx @zahidhm/facetui check y corrige hasta que pase.`;
  return (
    <section id="sec-ia" className="s-section s-wrap s-install" aria-labelledby="ia">
      <div>
        <h2 id="ia" className="fx-display s-h2">Que tu IA lo haga sola.</h2>
        <p className="s-lead">Pega este mensaje en tu asistente (Claude Code, Cursor, Codex…). Él se encarga del resto.</p>
        <ol className="s-steps">
          <li>Elige el tema según tu producto, instala sus fuentes y deja las instrucciones en el proyecto.</li>
          <li>Construye siguiendo esas instrucciones.</li>
          <li>Pasa el chequeo anti-genérico y corrige lo que marque.</li>
        </ol>
      </div>
      <div>
        <Code title="Mensaje para tu IA" code={prompt} />
        <details className="s-more"><summary>Ver las instrucciones completas</summary><Code title="FACET.md" code={aiGuide(theme)} /></details>
      </div>
    </section>
  );
}

const SECTIONS = [["sec-worlds", "Plantillas"], ["sec-atlas", "Aplicación"], ["sec-install", "Instalación"], ["sec-ia", "Para tu IA"]] as const;

/** Navegación de la portada: barra adhesiva con la sección actual resaltada y salto suave (sin tocar el hash, que es del router). */
function LandingNav() {
  const [cur, setCur] = useState<string>(SECTIONS[0][0]);
  useEffect(() => {
    const io = new IntersectionObserver((es) => { const v = es.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]; if (v) setCur(v.target.id); }, { rootMargin: "-25% 0px -60% 0px" });
    SECTIONS.forEach(([id]) => { const el = document.getElementById(id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, []);
  return (
    <nav className="s-lnav" aria-label="En esta página">
      <div className="s-wrap s-lnav__in">
        {SECTIONS.map(([id, label]) => <button key={id} type="button" aria-current={cur === id ? "true" : undefined} onClick={() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" })}>{label}</button>)}
      </div>
    </nav>
  );
}

export function Landing() { return <><Hero /><LandingNav /><Worlds /><Showcase /><Install /><ForAI /></>; }
