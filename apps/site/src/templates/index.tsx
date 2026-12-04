import { useEffect, useRef, useState, type ComponentType } from "react";
import { Theme } from "@facet/react";
import { Atlas } from "./Atlas";
import { Bazar } from "./bazar/Bazar";
import { Lumen } from "./lumen/Lumen";
import { Relay } from "./relay/Relay";
import { Sprint } from "./sprint/Sprint";
import { Meridian } from "./meridian/Meridian";
import { Cobalt } from "./cobalt/Cobalt";
import { Kiosko } from "./kiosko/Kiosko";
import { Inventario } from "./inventario/Inventario";
import { Cronos } from "./cronos/Cronos";
import { Hoja } from "./hoja/Hoja";
import { Charla } from "./charla/Charla";
import { Soporte } from "./soporte/Soporte";
import { Dossier } from "./dossier/Dossier";
import { Folio } from "./folio/Folio";
import "./templates.css";

export { templates, families, templateById, TEMPLATE_ID, demoHref, allScreens } from "./screens";
export type { TemplateMeta, ScreenMeta } from "./screens";

type Root = ComponentType<{ section: string; onSection: (s: string) => void }>;
const ROOTS: Record<string, Root> = { atlas: Atlas, bazar: Bazar, sprint: Sprint, relay: Relay, lumen: Lumen, meridian: Meridian, cobalt: Cobalt, kiosko: Kiosko, inventario: Inventario, cronos: Cronos, hoja: Hoja, charla: Charla, soporte: Soporte, dossier: Dossier, folio: Folio };

/** Una plantilla renderizada en vivo en un tema concreto. Los temas son por contenedor: no hace falta iframe. */
export function Screen({ template, section, theme, onSection, height = "100%" }: { template: string; section: string; theme: string; onSection?: (s: string) => void; height?: number | string }) {
  const [own, setOwn] = useState(section);
  useEffect(() => setOwn(section), [section, template]);
  const Root = ROOTS[template] ?? Atlas;
  return (
    <Theme id={theme} className="fx-frame t-frame" style={{ height }}>
      <Root key={template} section={onSection ? section : own} onSection={onSection ?? setOwn} />
    </Theme>
  );
}

const SIZE = { web: [1280, 800], phone: [390, 844] } as const;

/** Miniatura viva (no interactiva): la pantalla a tamaño real, escalada a su contenedor. Se renderiza solo al acercarse al viewport. */
export function Thumb({ template, section, theme, device = "web" }: { template: string; section: string; theme: string; device?: "web" | "phone" }) {
  const box = useRef<HTMLDivElement>(null);
  const [k, setK] = useState(0.3);
  const [seen, setSeen] = useState(false);
  const [w, h] = SIZE[device];
  useEffect(() => {
    const el = box.current; if (!el) return;
    const ro = new ResizeObserver(([e]) => setK(e.contentRect.width / w));
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setSeen(true), io.disconnect()), { rootMargin: "400px" });
    io.observe(el);
    return () => { ro.disconnect(); io.disconnect(); };
  }, [w]);
  return (
    <div ref={box} className={`t-thumb t-thumb--${device}`} style={{ aspectRatio: `${w} / ${h}` }} aria-hidden>
      <div style={{ position: "absolute", top: 0, left: 0, width: w, height: h, transform: `scale(${k})`, transformOrigin: "0 0" }} inert>
        {seen ? <Screen template={template} section={section} theme={theme} height={h} /> : <div className="t-thumb__ph" style={{ height: h }} />}
      </div>
    </div>
  );
}
