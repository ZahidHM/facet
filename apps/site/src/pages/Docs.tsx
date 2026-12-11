import { Accordion, Alert, Badge } from "@facet/react";
import { Info } from "lucide-react";
import { Code, PageHead } from "../sections/Shared";

export function Docs() {
  return (
    <div className="s-wrap s-prose s-page">
      <PageHead title="Instalación">Como shadcn: el código se copia a tu repositorio y es tuyo. Sin dependencias de runtime.</PageHead>
      <Alert icon={<Info size={18} />} title="Estado del paquete">La CLI funciona desde este monorepo (<code>node packages/cli/bin/facet.mjs</code>). Aún no está publicada en npm; al publicarla el comando será <code>npx facet-ui</code>.</Alert>

      <h3 className="fx-display s-h3">1 · Inicializa</h3>
      <Code title="terminal" code={`npx @zahidhm/facetui init --theme paper\n# crea facet.json y src/facet/facet.css (los 9 temas + estilos) y lib/cx.ts`} />
      <h3 className="fx-display s-h3">2 · Añade componentes</h3>
      <Code title="terminal" code={`npx @zahidhm/facetui add button card stat     # copia el código y sus dependencias\nnpx @zahidhm/facetui add all\nnpx @zahidhm/facetui list`} />
      <h3 className="fx-display s-h3">3 · Úsalos</h3>
      <Code title="main.tsx" code={`import "./facet/facet.css";\nimport { Button } from "./facet/components/button";\nimport { Card } from "./facet/components/card";\n\nexport default () => (\n  <div className="fx-root" data-fx-theme="obsidian">\n    <Card title="Hola"><Button>Acción</Button></Card>\n  </div>\n);`} />

      <h3 className="fx-display s-h3">Cambiar de tema</h3>
      <p className="fx-muted">Es un atributo: <code>data-fx-theme</code>. Puede ir en <code>&lt;html&gt;</code> o en un contenedor, y puedes mezclar varios temas en la misma página.</p>
      <Code title="tema.ts" code={`document.documentElement.dataset.fxTheme = "paper";          // toda la página\n<Theme id="emerald"><Preview /></Theme>                      // solo un bloque`} />

      <h3 className="fx-display s-h3">Otros frameworks</h3>
      <Code title="terminal" code={`npx @zahidhm/facetui export antd obsidian      # JSON de tokens para <ConfigProvider>\nnpx @zahidhm/facetui export shadcn paper       # variables :root para shadcn/ui\nnpx @zahidhm/facetui export tailwind           # @theme de Tailwind v4`} />

      <h3 className="fx-display s-h3">Variables que controlan todo</h3>
      <div className="s-table-scroll"><table className="s-matrix"><thead><tr><th>Grupo</th><th>Variables</th></tr></thead><tbody>
        <tr><td>Color</td><td><code>--fx-bg --fx-surface --fx-fg --fx-muted --fx-accent --fx-ok --fx-warn --fx-bad</code></td></tr>
        <tr><td>Forma</td><td><code>--fx-r-card --fx-r-ctl --fx-r-pill --fx-bw</code></td></tr>
        <tr><td>Tipografía</td><td><code>--fx-font --fx-font-display --fx-font-mono --fx-tracking</code></td></tr>
        <tr><td>Densidad</td><td><code>--fx-ctl-h --fx-pad --fx-fs</code></td></tr>
        <tr><td>Vidrio y sombra</td><td><code>--fx-blur --fx-sheen --fx-edge --fx-shadow</code></td></tr>
        <tr><td>Movimiento</td><td><code>--fx-ease --fx-dur --fx-lift --fx-press</code></td></tr>
      </tbody></table></div>

      <h3 className="fx-display s-h3">Preguntas</h3>
      <Accordion items={[
        { title: "Las fuentes", content: <>Facet no las incluye: declara los nombres en <code>--fx-font*</code>. Los temas parten de Hanken Grotesk, Literata, Instrument Sans, Schibsted Grotesk, Geist y Martian Mono como punto de partida: la guía pide elegir y probar tu propia tipografía para cada producto. Se cargan vía <code>@fontsource-variable</code>.</> },
        { title: "Accesibilidad", content: <>Cada tema pasa contraste AA (4.5:1) para texto, texto atenuado y estados en pruebas automáticas. Los controles usan roles ARIA y respetan <code>prefers-reduced-motion</code>. <Badge tone="warn">Pendiente</Badge> auditoría manual con lector de pantalla.</> },
        { title: "¿Y mi propio tema?", content: <>Añade un objeto a <code>themes.ts</code> y ejecuta <code>npm run build:core</code>.</> },
      ]} />
    </div>
  );
}
