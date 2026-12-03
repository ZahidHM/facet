import { Theme } from "@facet/react";
import { useNarrow, useRoute, useSite } from "../lib/site";
import { Screen, templates } from "../templates";

/** Demo a pantalla completa, fuera del sitio: sin cabecera ni pie. Los controles viven en la isla superior. */
export function Demo() {
  const { theme } = useSite();
  const { parts } = useRoute();
  const narrow = useNarrow();
  const section = templates.some((t) => t.id === parts[1]) ? parts[1] : "resumen";
  const device = parts[2] === "movil" ? "movil" : "web";
  const go = (s: string) => { location.hash = `#/demo/${s}/${device}`; };
  // En un teléfono real la «versión móvil» es la propia pantalla: sin marco.
  if (device === "movil" && !narrow) {
    return (
      <Theme id={theme} className="demo demo--stage">
        <div className="phone"><div className="phone__screen"><Screen section={section} theme={theme} onSection={go} height="100%" /></div></div>
      </Theme>
    );
  }
  return <Theme id={theme} className="demo"><Screen section={section} theme={theme} onSection={go} height="100dvh" /></Theme>;
}
