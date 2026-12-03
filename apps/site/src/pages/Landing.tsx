import { themes } from "@facet/core";
import { Button, Theme } from "@facet/react";
import { ArrowRight, Check, Copy, Terminal } from "lucide-react";
import { useCopy, useSite } from "../lib/site";
import { Code } from "../sections/Shared";
import { Thumb, templates } from "../templates";
import { Sample } from "./Themes";

function Hero() {
  const { theme } = useSite();
  const { copy, done } = useCopy();
  const cmd = "npx facet init";
  return (
    <section className="s-hero s-wrap">
      <h1 className="fx-display s-display">Cambia de plantilla,<br />no de código.</h1>
      <div className="s-hero__row">
        <p className="s-lead">Facet reúne componentes y una aplicación de ejemplo completa en nueve plantillas. Un atributo HTML cambia la forma, la tipografía, la densidad y el movimiento de toda la interfaz.</p>
        <div className="s-cta">
          <a href="#/demo/resumen/web"><Button size="lg">Abrir la demo <ArrowRight size={16} /></Button></a>
          <button type="button" className="s-cmd" onClick={() => copy(cmd)} aria-label={`Copiar ${cmd}`}><Terminal size={15} aria-hidden /><code>{cmd}</code>{done === cmd ? <Check size={15} /> : <Copy size={15} />}</button>
        </div>
      </div>
      <div className="s-stage" aria-label="Vista previa de la demo en escritorio y móvil">
        <a href="#/demo/resumen/web" className="s-stage__web" aria-label="Abrir la demo web"><Thumb section="resumen" theme={theme} /></a>
        <a href="#/demo/resumen/movil" className="s-stage__phone" aria-label="Abrir la demo móvil"><Thumb section="resumen" theme={theme} device="phone" /></a>
      </div>
    </section>
  );
}

function Worlds() {
  const { theme, setTheme } = useSite();
  return (
    <section className="s-section" aria-labelledby="worlds">
      <div className="s-wrap s-sec-head"><h2 id="worlds" className="fx-display s-h2">No son nueve paletas.</h2><p className="s-lead">Cada plantilla cambia el radio, el borde, la sombra, la tipografía y la velocidad. Debajo, el mismo bloque de interfaz en cada una.</p></div>
      <div className="s-worlds">
        {themes.map((t) => (
          <Theme key={t.id} id={t.id} className="s-world">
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
  const rows = templates.filter((t) => ["resumen", "clientes", "acceso"].includes(t.id));
  return (
    <section className="s-section s-wrap" aria-labelledby="apps">
      <div className="s-sec-head"><h2 id="apps" className="fx-display s-h2">Una aplicación real, no una captura.</h2><p className="s-lead">Atlas tiene sesión, panel, tabla con filtros, ajustes y el kit completo. En escritorio usa barra lateral; en el teléfono, barra de pestañas inferior.</p></div>
      <div className="s-apps">
        {rows.map((t) => (
          <article key={t.id} className="s-app-row">
            <div className="s-app-row__txt"><h3 className="fx-display s-h3">{t.name}</h3><p className="fx-muted">{t.desc}</p>
              <div className="s-cta"><a href={`#/demo/${t.id}/web`}><Button variant="outline" size="sm">Web</Button></a><a href={`#/demo/${t.id}/movil`}><Button variant="outline" size="sm">Móvil</Button></a></div></div>
            <a href={`#/demo/${t.id}/web`} className="s-app-row__web" aria-label={`Abrir ${t.name} en versión web`}><Thumb section={t.id} theme={theme} /></a>
            <a href={`#/demo/${t.id}/movil`} className="s-app-row__phone" aria-label={`Abrir ${t.name} en versión móvil`}><Thumb section={t.id} theme={theme} device="phone" /></a>
          </article>
        ))}
      </div>
      <p style={{ marginTop: 28 }}><a href="#/plantillas"><Button variant="soft">Ver las cinco pantallas <ArrowRight size={16} /></Button></a></p>
    </section>
  );
}

function Install() {
  return (
    <section className="s-section s-wrap s-install" aria-labelledby="inst">
      <div>
        <h2 id="inst" className="fx-display s-h2">Se instala como shadcn.</h2>
        <p className="s-lead">El código llega a tu repositorio y es tuyo. Sin runtime de estilos: el tema es CSS.</p>
        <dl className="s-fw">
          {([["React", "Componentes tipados", "Disponible"], ["Ant Design", "Tokens por tema, demo en vivo", "Disponible"], ["shadcn/ui", "Variables :root por tema", "Generado"], ["Tailwind v4", "Bloque @theme", "Generado"], ["Vue, Svelte, Angular", "Clases CSS fx-*", "Solo CSS"]] as const).map(([n, d, s]) => (
            <div key={n}><dt>{n}</dt><dd>{d}</dd><dd className="s-fw__s">{s}</dd></div>
          ))}
        </dl>
      </div>
      <Code title="terminal" code={`npx facet init --theme paper\nnpx facet add button card stat table\n\n# otros frameworks\nnpx facet export antd paper\nnpx facet export shadcn paper\nnpx facet export tailwind`} />
    </section>
  );
}

export function Landing() { return <><Hero /><Worlds /><Showcase /><Install /></>; }
