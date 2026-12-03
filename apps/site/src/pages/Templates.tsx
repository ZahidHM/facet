import { Button } from "@facet/react";
import { Monitor, Smartphone } from "lucide-react";
import { useSite } from "../lib/site";
import { PageHead } from "../sections/Shared";
import { Thumb, demoHref, templates } from "../templates";

/** Cada tarjeta es UNA plantilla (una aplicación completa); sus pantallas son páginas dentro de ella. */
export function Templates() {
  const { theme } = useSite();
  return (
    <div className="s-wrap s-page">
      <PageHead title="Plantillas">{templates.length} aplicaciones completas con estructuras distintas: barra lateral, navegación superior, tablero, tres paneles y sitio de marketing. Cada una en versión web y móvil, con el tema que tengas activo.</PageHead>
      <div className="s-tpls">
        {templates.map((t) => (
          <article key={t.id} className="s-tpl" aria-labelledby={`tpl-${t.id}`}>
            <div className="s-tpl__shots">
              <a href={demoHref(t.thumb.web, "web", t.id)} className="s-tpl__web" aria-label={`Abrir ${t.name} en versión web`}><Thumb template={t.id} section={t.thumb.web} theme={theme} /></a>
              <a href={demoHref(t.thumb.phone, "movil", t.id)} className="s-tpl__phone" aria-label={`Abrir ${t.name} en versión móvil`}><Thumb template={t.id} section={t.thumb.phone} theme={theme} device="phone" /></a>
            </div>
            <div className="s-tpl__info">
              <h2 id={`tpl-${t.id}`} className="fx-display s-h2">{t.name}</h2>
              <p className="fx-muted">{t.kind} · {t.layout}</p>
              <p>{t.desc}</p>
              <h3 className="s-tpl__h">{t.screens.length} pantallas</h3>
              <ul className="s-tpl__screens">
                {t.screens.map((s) => (
                  <li key={s.id}><s.Icon size={16} aria-hidden /><span><b>{s.name}</b><small>{s.desc}</small></span><a href={demoHref(s.id, "web", t.id)} aria-label={`${t.name}: ${s.name}, versión web`}><Monitor size={15} /></a><a href={demoHref(s.id, "movil", t.id)} aria-label={`${t.name}: ${s.name}, versión móvil`}><Smartphone size={15} /></a></li>
                ))}
              </ul>
              <div className="s-cta"><a href={demoHref(t.screens[0].id, "web", t.id)}><Button><Monitor size={16} /> Abrir versión web</Button></a><a href={demoHref(t.screens[0].id, "movil", t.id)}><Button variant="outline"><Smartphone size={16} /> Abrir versión móvil</Button></a></div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
