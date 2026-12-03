import { useState } from "react";
import { Tabs } from "@facet/react";
import { Monitor, Smartphone, Tablet } from "lucide-react";
import { useRoute, useSite } from "../lib/site";
import { SectionHead, ThemePills } from "../sections/Shared";
import { TemplateFrame, templates } from "../templates";

const VIEWPORTS = [["Escritorio", "100%", Monitor], ["Tablet", "820px", Tablet], ["Móvil", "390px", Smartphone]] as const;

export function Templates() {
  const { theme, setTheme } = useSite();
  const { sub } = useRoute();
  const tpl = templates.some((t) => t.id === sub) ? sub : "dashboard";
  const [vp, setVp] = useState(0);
  const cur = templates.find((t) => t.id === tpl)!;
  return (
    <div className="s-wrap">
      <SectionHead eyebrow="Plantillas" title={<>Paneles completos, <span className="fx-gradient-text">en cualquier plantilla</span></>}>
        Son componentes reales en vivo (no capturas). Cambia el tema y el ancho: el diseño responde al contenedor.
      </SectionHead>
      <div className="s-toolbar">
        <Tabs variant="segmented" defaultId={tpl} onChange={(id) => (location.hash = `#/templates/${id}`)} items={templates.map((t) => ({ id: t.id, label: t.name }))} key={tpl} />
        <div className="s-pills" role="group" aria-label="Ancho">
          {VIEWPORTS.map(([n, , Icon], i) => <button key={n} type="button" aria-pressed={vp === i} onClick={() => setVp(i)}><Icon size={14} />{n}</button>)}
        </div>
      </div>
      <ThemePills value={theme} onChange={setTheme} />
      <p className="fx-muted" style={{ margin: "14px 0" }}>{cur.desc} · Tema <b>{theme}</b></p>
      <div className="s-stage" style={{ ["--vp" as string]: VIEWPORTS[vp][1] }}>
        <TemplateFrame template={tpl} theme={theme} height={760} />
      </div>
    </div>
  );
}
