import { useEffect, useRef, useState, type ComponentType } from "react";
import { Theme } from "@facet/react";
import { Auth } from "./Auth";
import { Dashboard } from "./Dashboard";
import { Settings } from "./Settings";

export const templates: { id: string; name: string; desc: string; View: ComponentType }[] = [
  { id: "dashboard", name: "Dashboard", desc: "Panel admin: indicadores, gráficos y tabla.", View: Dashboard },
  { id: "auth", name: "Autenticación", desc: "Inicio de sesión y registro en dos paneles.", View: Auth },
  { id: "settings", name: "Ajustes", desc: "Pestañas, formularios, interruptores y modal de riesgo.", View: Settings },
];

/** Una plantilla renderizada en vivo dentro de un tema concreto (sin iframe: los temas son por contenedor). */
export function TemplateFrame({ template, theme, height = 720 }: { template: string; theme: string; height?: number | string }) {
  const T = (templates.find((t) => t.id === template) ?? templates[0]).View;
  return (
    <Theme id={theme} className="fx-frame t-frame" style={{ height }}>
      <T />
    </Theme>
  );
}

/** Miniatura viva: la plantilla a 1280px escalada para caber en su contenedor. No es interactiva. */
export function Thumb({ template, theme, aspect = 0.62 }: { template: string; theme: string; aspect?: number }) {
  const box = useRef<HTMLDivElement>(null);
  const [k, setK] = useState(0.3);
  useEffect(() => {
    const el = box.current; if (!el) return;
    const ro = new ResizeObserver(([e]) => setK(e.contentRect.width / 1280));
    ro.observe(el); return () => ro.disconnect();
  }, []);
  return (
    <div ref={box} className="t-thumb" style={{ aspectRatio: `1 / ${aspect}` }} aria-hidden>
      <div style={{ width: 1280, height: 1280 * aspect, transform: `scale(${k})`, transformOrigin: "0 0" }} inert>
        <TemplateFrame template={template} theme={theme} height={1280 * aspect} />
      </div>
    </div>
  );
}
