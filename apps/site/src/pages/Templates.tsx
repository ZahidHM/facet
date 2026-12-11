import { useState } from "react";
import { Button } from "@facet/react";
import { Monitor, Smartphone } from "lucide-react";
import { useSite } from "../lib/site";
import { PageHead } from "../sections/Shared";
import { Thumb, demoHref, families, templateById } from "../templates";

/** Una tarjeta por TIPO de plantilla; sus variantes (estructuras distintas) se eligen dentro de la tarjeta. */
function Family({ f }: { f: (typeof families)[number] }) {
  const { theme } = useSite();
  const [vid, setVid] = useState(f.variants[0].id);
  const t = templateById(vid);
  return (
    <article className="s-tpl" aria-labelledby={`tpl-${f.id}`}>
      <div className="s-tpl__shots">
        <a href={demoHref(t.thumb.web, "web", t.id)} className="s-tpl__web" aria-label={`Abrir ${t.name} en versión web`}><Thumb key={t.id} template={t.id} section={t.thumb.web} theme={theme} /></a>
        <a href={demoHref(t.thumb.phone, "movil", t.id)} className="s-tpl__phone" aria-label={`Abrir ${t.name} en versión móvil`}><Thumb key={t.id} template={t.id} section={t.thumb.phone} theme={theme} device="phone" /></a>
      </div>
      <div className="s-tpl__info">
        <h2 id={`tpl-${f.id}`} className="fx-display s-h2">{f.name}</h2>
        <div className="s-var" role="group" aria-label={`Variantes de ${f.name}`}>
          {f.variants.map((v) => <button key={v.id} type="button" aria-pressed={v.id === vid} onClick={() => setVid(v.id)}>{v.name}</button>)}
        </div>
        <p className="fx-muted"><b>{t.name}</b> · {t.kind} · {t.layout}</p>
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
  );
}

export function Templates() {
  return (
    <div className="s-wrap s-page">
      <PageHead eyebrow="Pantallas completas" title="Plantillas" meta={[<><b>{families.length}</b> tipos</>, <><b>3</b> variantes c/u</>, "Web y móvil", "Usan el tema activo"]}>Cada variante cambia la estructura, no solo los colores. Elige una, mírala en web o móvil y ábrela en la demo.</PageHead>
      <div className="s-tpls">{families.map((f) => <Family key={f.id} f={f} />)}</div>
    </div>
  );
}
