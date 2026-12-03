import { useEffect, useState } from "react";
import { Theme } from "@facet/react";
import { ZoomIn } from "lucide-react";
import { useNarrow, useRoute, useSite } from "../lib/site";
import { Screen, SCREENS, TEMPLATE_ID, demoHref } from "../templates";

const WEB_W = 1024; // ancho al que se maqueta la versión web cuando se ve en un teléfono

/** Versión web en un teléfono: se maqueta a 1024px y se escala al ancho de la pantalla. El pellizco del navegador sigue funcionando para acercar. */
function ScaledWeb({ section, theme, onSection }: { section: string; theme: string; onSection: (s: string) => void }) {
  const [k, setK] = useState(() => innerWidth / WEB_W);
  const [hint, setHint] = useState(() => { try { return !sessionStorage.getItem("facet-web-hint"); } catch { return true; } });
  useEffect(() => { const h = () => setK(innerWidth / WEB_W); addEventListener("resize", h); return () => removeEventListener("resize", h); }, []);
  useEffect(() => { if (!hint) return; const t = setTimeout(() => { setHint(false); try { sessionStorage.setItem("facet-web-hint", "1"); } catch { /* sin almacenamiento */ } }, 4500); return () => clearTimeout(t); }, [hint]);
  return (
    <div className="demo-scaled" style={{ ["--k" as string]: k }}>
      <div className="demo-scaled__in" style={{ width: WEB_W }}><Screen section={section} theme={theme} onSection={onSection} height="100%" /></div>
      {hint && <p className="demo-hint" role="status"><ZoomIn size={15} aria-hidden /> Versión web a escala. Pellizca para acercar.</p>}
    </div>
  );
}

/** Demo a pantalla completa, fuera del sitio: sin cabecera ni pie. Ruta: #/demo/<plantilla>/<pantalla>/<web|movil>. Los controles viven en la isla. */
export function Demo() {
  const { theme } = useSite();
  const { parts } = useRoute();
  const narrow = useNarrow();
  const section = SCREENS.some((s) => s.id === parts[2]) ? parts[2] : "resumen";
  const device = parts[3] === "movil" ? "movil" : "web";
  const go = (s: string) => { location.hash = demoHref(s, device, TEMPLATE_ID); };
  if (device === "movil" && !narrow) {
    // en escritorio, la versión móvil va dentro de un marco de teléfono
    return (
      <Theme id={theme} className="demo demo--stage">
        <div className="phone"><div className="phone__screen"><Screen section={section} theme={theme} onSection={go} height="100%" /></div></div>
      </Theme>
    );
  }
  // en un teléfono, «móvil» es la propia pantalla y «web» es la versión de escritorio a escala
  if (device === "web" && narrow) return <Theme id={theme} className="demo"><ScaledWeb section={section} theme={theme} onSection={go} /></Theme>;
  return <Theme id={theme} className="demo"><Screen section={section} theme={theme} onSection={go} height="100dvh" /></Theme>;
}
