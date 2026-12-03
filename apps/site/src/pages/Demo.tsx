import { useEffect, useState } from "react";
import { Theme } from "@facet/react";
import { ZoomIn } from "lucide-react";
import { useNarrow, useRoute, useSite } from "../lib/site";
import { Screen, demoHref, templateById } from "../templates";

const WEB_W = 1024; // ancho al que se maqueta la versión web cuando se ve en un teléfono

/** Versión web en un teléfono: se maqueta a 1024px y se escala al ancho de la pantalla. El pellizco del navegador sigue funcionando para acercar. */
function ScaledWeb({ children }: { children: React.ReactNode }) {
  const [k, setK] = useState(() => innerWidth / WEB_W);
  const [hint, setHint] = useState(() => { try { return !sessionStorage.getItem("facet-web-hint"); } catch { return true; } });
  useEffect(() => { const h = () => setK(innerWidth / WEB_W); addEventListener("resize", h); return () => removeEventListener("resize", h); }, []);
  useEffect(() => { if (!hint) return; const t = setTimeout(() => { setHint(false); try { sessionStorage.setItem("facet-web-hint", "1"); } catch { /* sin almacenamiento */ } }, 4500); return () => clearTimeout(t); }, [hint]);
  return (
    <div className="demo-scaled" style={{ ["--k" as string]: k }}>
      <div className="demo-scaled__in" style={{ width: WEB_W }}>{children}</div>
      {hint && <p className="demo-hint" role="status"><ZoomIn size={15} aria-hidden /> Versión web a escala. Pellizca para acercar.</p>}
    </div>
  );
}

/** Demo a pantalla completa, fuera del sitio: sin cabecera ni pie. Ruta: #/demo/<plantilla>/<pantalla>/<web|movil>. Los controles viven en la isla. */
export function Demo() {
  const { theme } = useSite();
  const { parts } = useRoute();
  const narrow = useNarrow();
  const tpl = templateById(parts[1]);
  const section = tpl.screens.some((s) => s.id === parts[2]) ? parts[2] : tpl.screens[0].id;
  const device = parts[3] === "movil" ? "movil" : "web";
  // al cambiar de pantalla, fundido corto del navegador (View Transitions); sin él o con movimiento reducido, cambio directo
  const go = (s: string) => {
    const to = demoHref(s, device, tpl.id), calm = matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.fxMotion === "reduced";
    if (!document.startViewTransition || calm) { location.hash = to; return; }
    document.startViewTransition(() => new Promise<void>((done) => { addEventListener("hashchange", () => setTimeout(done, 40), { once: true }); location.hash = to; }));
  };
  const screen = (height: string) => <Screen template={tpl.id} section={section} theme={theme} onSection={go} height={height} />;
  if (device === "movil" && !narrow) {
    // en escritorio, la versión móvil va dentro de un marco de teléfono
    return <Theme id={theme} className="demo demo--stage"><div className="phone"><div className="phone__screen">{screen("100%")}</div></div></Theme>;
  }
  // en un teléfono, «móvil» es la propia pantalla y «web» es la versión de escritorio a escala
  if (device === "web" && narrow) return <Theme id={theme} className="demo"><ScaledWeb>{screen("100%")}</ScaledWeb></Theme>;
  return <Theme id={theme} className="demo">{screen("100dvh")}</Theme>;
}
