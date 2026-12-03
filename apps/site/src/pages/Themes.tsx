import { themes, type Theme as T } from "@facet/core";
import { Badge, Button, Switch, Theme } from "@facet/react";
import { useState } from "react";
import { useSite } from "../lib/site";
import { PageHead } from "../sections/Shared";

/** Muestra real de un tema: el mismo bloque de UI, renderizado dentro de su propio tema. `bare` = sin fondo propio (ya está en una banda del tema). */
export function Sample({ id, bare }: { id: string; bare?: boolean }) {
  const [on, setOn] = useState(true);
  const body = (
    <>
      <div className="fx-row"><h4 className="fx-display fx-h3">Resumen</h4><span className="fx-spacer" /><Badge tone="ok" dot>Activo</Badge></div>
      <p className="fx-muted" style={{ margin: "4px 0 12px" }}>Ingresos del mes</p>
      <div className="fx-stat__value" style={{ marginBottom: 16 }}>$48,210</div>
      <div className="fx-row"><Button size="sm">Acción</Button><Button size="sm" variant="outline">Más</Button><span className="fx-spacer" /><Switch checked={on} onChange={setOn} label={`Interruptor ${id}`} /></div>
    </>
  );
  return bare ? <div className="s-sample s-sample--bare fx-card">{body}</div> : <Theme id={id} className="s-sample">{body}</Theme>;
}

function Spec({ t }: { t: T }) {
  const rows: [string, string][] = [["Esquema", t.scheme === "dark" ? "Oscuro" : "Claro"], ["Radio tarjeta / control", `${t.shape.rCard} / ${t.shape.rCtl}`], ["Borde", t.shape.bw], ["Altura de control", t.density.ctlH], ["Desenfoque", t.fx.blur === "0px" ? "ninguno" : t.fx.blur], ["Movimiento", t.motion.dur], ["Tipografía", t.font.display.split(",")[0].replaceAll('"', "").replace(" Variable", "")]];
  return <dl className="s-spec">{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>;
}

export function Themes() {
  const { theme, setTheme } = useSite();
  return (
    <div className="s-wrap s-page">
      <PageHead title="Nueve plantillas">Cada tarjeta renderiza el mismo bloque dentro de su tema. «Usar» lo aplica a todo el sitio; también puedes cambiarlo desde la isla inferior.</PageHead>
      <div className="s-themes">
        {themes.map((t) => (
          <article key={t.id} className="s-theme" aria-label={t.name}>
            <Sample id={t.id} />
            <div className="s-theme__info">
              <div className="fx-row"><div><h2 className="fx-display fx-h3">{t.name}</h2><p className="fx-muted">{t.tagline}</p></div><span className="fx-spacer" /><Button size="sm" variant={t.id === theme ? "soft" : "outline"} onClick={() => setTheme(t.id)} aria-pressed={t.id === theme}>{t.id === theme ? "En uso" : "Usar"}</Button></div>
              <div className="s-swatches" aria-label="Paleta">{[t.color.bg, t.color.surface, t.color.fg, t.color.accent, t.color.accent2, t.color.ok, t.color.warn, t.color.bad].map((c, i) => <i key={i} style={{ background: c }} title={c} />)}</div>
              <Spec t={t} />
            </div>
          </article>
        ))}
      </div>
      <p className="fx-muted s-note">Crear una nueva: añade un objeto a <code>packages/core/src/themes.ts</code>. Se generan solos el CSS, el tema de Ant Design, las variables de shadcn y el bloque de Tailwind, y la prueba de contraste AA lo valida.</p>
    </div>
  );
}
