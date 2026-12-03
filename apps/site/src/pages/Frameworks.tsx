import { useMemo, useState } from "react";
import { Button as AButton, ConfigProvider, DatePicker, Input as AInput, Progress as AProgress, Select as ASelect, Space, Switch as ASwitch, Table as ATable, Tag, theme as antTheme } from "antd";
import { antdTheme, shadcnCss, tailwindCss, themeById } from "@facet/core";
import { useSite } from "../lib/site";
import { Code, SectionHead, ThemePills } from "../sections/Shared";

const data = [
  { key: "1", name: "Ana Ruiz", plan: "Equipo", status: "Activo", mrr: 480 },
  { key: "2", name: "Luis Mora", plan: "Pro", status: "Pendiente", mrr: 129 },
  { key: "3", name: "Sofía Paz", plan: "Pro", status: "Activo", mrr: 129 },
];

export function Frameworks() {
  const { theme, setTheme } = useSite();
  const t = themeById(theme);
  const [tab, setTab] = useState<"antd" | "shadcn" | "tailwind" | "css">("antd");
  const a = useMemo(() => antdTheme(t), [t]);
  const antdCode = `import { ConfigProvider, theme } from "antd";
import { antdTheme, themeById } from "@facet/core";   // o: npx facet export antd ${t.id}

const { token, dark } = antdTheme(themeById("${t.id}"));

<ConfigProvider theme={{ token, algorithm: dark ? theme.darkAlgorithm : theme.defaultAlgorithm }}>
  <App />
</ConfigProvider>`;
  const code = { antd: antdCode, shadcn: `/* npx facet export shadcn ${t.id}  →  pega en tu globals.css */\n${shadcnCss(t)}`, tailwind: `/* Tailwind v4:  @import "tailwindcss";  @import "./facet-tailwind.css";\n   npx facet export tailwind > facet-tailwind.css  →  bg-fx-surface text-fx-fg rounded-fx-card */\n${tailwindCss()}`, css: `<link rel="stylesheet" href="facet.css">\n\n<section class="fx-root" data-fx-theme="${t.id}">\n  <div class="fx-card"><div class="fx-card__body">\n    <h3 class="fx-card__title">Hola</h3>\n    <button class="fx-btn fx-btn--primary">Acción</button>\n  </div></div>\n</section>\n<!-- Funciona igual en Vue, Svelte, Angular o HTML puro: solo son clases. -->` }[tab];

  return (
    <div className="s-wrap">
      <SectionHead eyebrow="Frameworks" title={<>Un tema, <span className="fx-gradient-text">todos tus frameworks</span></>}>
        La demo de abajo es Ant Design real, tematizado con los tokens de Facet. Cambia la plantilla y mira cómo responde.
      </SectionHead>
      <ThemePills value={theme} onChange={setTheme} />
      <div className="s-split s-mt">
        <ConfigProvider theme={{ token: a.token, algorithm: a.dark ? antTheme.darkAlgorithm : antTheme.defaultAlgorithm }}>
          <section className="s-antd" aria-label="Demostración de Ant Design">
            <Space direction="vertical" size="middle" style={{ width: "100%" }}>
              <Space wrap><AButton type="primary">Primario</AButton><AButton>Por defecto</AButton><AButton type="dashed">Punteado</AButton><AButton danger>Peligro</AButton><Tag color="success">Activo</Tag><Tag color="warning">Pendiente</Tag></Space>
              <Space wrap style={{ width: "100%" }}><AInput placeholder="Buscar…" aria-label="Buscar" style={{ width: 200 }} /><ASelect defaultValue="pro" aria-label="Plan" style={{ width: 130 }} options={[{ value: "free", label: "Gratis" }, { value: "pro", label: "Pro" }]} /><DatePicker aria-label="Fecha" /><ASwitch defaultChecked aria-label="Activo" /></Space>
              <AProgress percent={72} />
              <ATable size="small" pagination={false} dataSource={data} columns={[{ title: "Cliente", dataIndex: "name" }, { title: "Plan", dataIndex: "plan" }, { title: "Estado", dataIndex: "status", render: (s: string) => <Tag color={s === "Activo" ? "success" : "warning"}>{s}</Tag> }, { title: "MRR", dataIndex: "mrr", align: "right" as const, render: (v: number) => `$${v}` }]} />
            </Space>
          </section>
        </ConfigProvider>
        <div>
          <div className="s-pills" role="tablist" aria-label="Framework">
            {([["antd", "Ant Design"], ["shadcn", "shadcn/ui"], ["tailwind", "Tailwind v4"], ["css", "CSS puro"]] as const).map(([k, l]) => <button key={k} role="tab" type="button" aria-selected={tab === k} aria-pressed={tab === k} onClick={() => setTab(k)}>{l}</button>)}
          </div>
          <Code code={code} title={tab === "antd" ? "app.tsx" : tab === "css" ? "index.html" : "styles.css"} />
        </div>
      </div>
      <table className="s-matrix s-mt"><caption className="fx-label">Estado de soporte</caption>
        <thead><tr><th>Destino</th><th>Cómo</th><th>Estado</th></tr></thead>
        <tbody>
          <tr><td>React</td><td>14 módulos de componentes + <code>facet add</code></td><td>✅ Disponible</td></tr>
          <tr><td>Ant Design v5</td><td>Tokens por tema (<code>antdTheme</code>)</td><td>✅ Disponible · demo en vivo</td></tr>
          <tr><td>shadcn/ui</td><td>Variables <code>:root</code> por tema</td><td>✅ Generado (no hay demo en vivo)</td></tr>
          <tr><td>Tailwind v4</td><td><code>@theme</code> con colores y radios</td><td>✅ Generado (no hay demo en vivo)</td></tr>
          <tr><td>HTML / Vue / Svelte / Angular</td><td>Clases <code>fx-*</code> sobre CSS puro</td><td>🟡 CSS listo; sin envoltorios propios aún</td></tr>
        </tbody>
      </table>
    </div>
  );
}
