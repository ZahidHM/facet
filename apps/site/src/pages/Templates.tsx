import { useState } from "react";
import { Button } from "@facet/react";
import { useSite } from "../lib/site";
import { PageHead } from "../sections/Shared";
import { Thumb, templates } from "../templates";

export function Templates() {
  const { theme } = useSite();
  const [device, setDevice] = useState<"web" | "phone">("web");
  return (
    <div className="s-wrap s-page">
      <PageHead title="Plantillas">Cinco pantallas de Atlas, vivas en la plantilla activa. Ábrelas a pantalla completa: la versión web usa barra lateral y la móvil, barra de pestañas.</PageHead>
      <div className="s-pills" role="group" aria-label="Versión de la vista previa">
        {([["web", "Web"], ["phone", "Móvil"]] as const).map(([d, l]) => <button key={d} type="button" aria-pressed={device === d} onClick={() => setDevice(d)}>{l}</button>)}
      </div>
      <div className="s-gallery" data-device={device}>
        {templates.map((t) => (
          <article key={t.id} className="s-gallery__item">
            <a href={`#/demo/${t.id}/${device === "web" ? "web" : "movil"}`} aria-label={`Abrir ${t.name}`}><Thumb section={t.id} theme={theme} device={device} /></a>
            <div className="fx-row"><div><h2 className="fx-display s-h3">{t.name}</h2><p className="fx-muted">{t.desc}</p></div></div>
            <div className="s-cta"><a href={`#/demo/${t.id}/web`}><Button size="sm">Abrir web</Button></a><a href={`#/demo/${t.id}/movil`}><Button size="sm" variant="outline">Abrir móvil</Button></a></div>
          </article>
        ))}
      </div>
    </div>
  );
}
