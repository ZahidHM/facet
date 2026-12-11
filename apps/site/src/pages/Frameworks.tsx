import { useState } from "react";
import { shadcnCss, tailwindCss, themeById } from "@facet/core";
import { useSite } from "../lib/site";
import { Code, PageHead } from "../sections/Shared";
import { FwLogo } from "../sections/Logos";
import { AntdDemo, CssDemo, ShadcnDemo, TailwindDemo } from "./FrameworkDemos";

export function Frameworks() {
  const { theme } = useSite();
  const t = themeById(theme);
  const [tab, setTab] = useState<"antd" | "shadcn" | "tailwind" | "css">("antd");
  const antdCode = `import { ConfigProvider, theme } from "antd";
import { antdTheme, themeById } from "@facet/core";   // o: npx @zahidhm/facetui export antd ${t.id}

const { token, dark } = antdTheme(themeById("${t.id}"));

<ConfigProvider theme={{ token, algorithm: dark ? theme.darkAlgorithm : theme.defaultAlgorithm }}>
  <App />
</ConfigProvider>`;
  const code = { antd: antdCode, shadcn: `/* npx @zahidhm/facetui export shadcn ${t.id}  →  pega en tu globals.css */\n${shadcnCss(t)}`, tailwind: `/* Tailwind v4:  @import "tailwindcss";  @import "./facet-tailwind.css";\n   npx @zahidhm/facetui export tailwind > facet-tailwind.css  →  bg-fx-surface text-fx-fg rounded-fx-card */\n${tailwindCss()}`, css: `<link rel="stylesheet" href="facet.css">\n\n<section class="fx-root" data-fx-theme="${t.id}">\n  <div class="fx-card"><div class="fx-card__body">\n    <h3 class="fx-card__title">Hola</h3>\n    <button class="fx-btn fx-btn--primary">Acción</button>\n  </div></div>\n</section>\n<!-- Funciona igual en Vue, Svelte, Angular o HTML puro: solo son clases. -->` }[tab];

  return (
    <div className="s-wrap s-page">
      <PageHead title="Un tema, todos tus frameworks">Cada pestaña es la misma pantalla con la librería real, tematizada con los tokens de Facet. Cambia el tema desde la isla inferior y responden todas al instante.</PageHead>
      <div className="s-fwpick" role="tablist" aria-label="Framework">
        {([["antd", "antd", "Ant Design", "Tokens por tema", "Demo en vivo"], ["shadcn", "shadcn", "shadcn/ui", "Variables :root", "Demo en vivo"], ["tailwind", "tailwind", "Tailwind v4", "Bloque @theme", "Demo en vivo"], ["css", "css", "CSS puro", "Clases fx-*", "Demo en vivo"]] as const).map(([k, logo, n, how, st]) => (
          <button key={k} role="tab" type="button" aria-selected={tab === k} onClick={() => setTab(k)}>
            <FwLogo id={logo} size={26} /><span><b>{n}</b><small>{how}</small></span><em>{st}</em>
          </button>
        ))}
      </div>
      <div className="s-split s-mt">
        {tab === "antd" ? <AntdDemo t={t} /> : tab === "shadcn" ? <ShadcnDemo t={t} /> : tab === "tailwind" ? <TailwindDemo /> : <CssDemo />}
        <div>
          <Code code={code} title={tab === "antd" ? "app.tsx" : tab === "css" ? "index.html" : "styles.css"} />
        </div>
      </div>
      <h2 className="fx-label s-mt">Compatibilidad</h2>
      <div className="fx-table-wrap"><table className="fx-table" aria-label="Compatibilidad por framework">
        <thead><tr><th>Destino</th><th>Integración</th><th>Comando</th><th>Estado</th></tr></thead>
        <tbody>
          <tr><td data-label="Destino"><span className="s-fwn"><FwLogo id="react" size={18} />React</span></td><td data-label="Integración"><span>Componentes copiables a tu proyecto</span></td><td data-label="Comando"><span><code>npx @zahidhm/facetui add button</code></span></td><td data-label="Estado"><span><span className="fx-badge fx-badge--ok">Disponible</span></span></td></tr>
          <tr><td data-label="Destino"><span className="s-fwn"><FwLogo id="antd" size={18} />Ant Design v5</span></td><td data-label="Integración"><span>Tokens por tema para <code>ConfigProvider</code></span></td><td data-label="Comando"><span><code>npx @zahidhm/facetui export antd {t.id}</code></span></td><td data-label="Estado"><span><span className="fx-badge fx-badge--ok">Disponible</span></span></td></tr>
          <tr><td data-label="Destino"><span className="s-fwn"><FwLogo id="shadcn" size={18} />shadcn/ui</span></td><td data-label="Integración"><span>Variables CSS que sus componentes ya esperan</span></td><td data-label="Comando"><span><code>npx @zahidhm/facetui export shadcn {t.id}</code></span></td><td data-label="Estado"><span><span className="fx-badge fx-badge--ok">Disponible</span></span></td></tr>
          <tr><td data-label="Destino"><span className="s-fwn"><FwLogo id="tailwind" size={18} />Tailwind v4</span></td><td data-label="Integración"><span>Bloque <code>@theme</code> con colores, radios y medidas</span></td><td data-label="Comando"><span><code>npx @zahidhm/facetui export tailwind</code></span></td><td data-label="Estado"><span><span className="fx-badge fx-badge--ok">Disponible</span></span></td></tr>
          <tr><td data-label="Destino"><span className="s-fwn"><FwLogo id="css" size={18} />HTML <FwLogo id="vue" size={18} />Vue <FwLogo id="svelte" size={18} />Svelte <FwLogo id="angular" size={18} />Angular</span></td><td data-label="Integración"><span>Clases <code>fx-*</code> sobre CSS puro, sin envoltorios propios</span></td><td data-label="Comando"><span><code>npx @zahidhm/facetui init</code></span></td><td data-label="Estado"><span><span className="fx-badge ">Solo CSS</span></span></td></tr>
        </tbody>
      </table></div>
    </div>
  );
}
