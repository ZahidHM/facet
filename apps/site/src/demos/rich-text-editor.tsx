export const meta = { title: "RichTextEditor", group: "Editor", desc: "Editor de texto enriquecido sin dependencias: barra fija y burbuja al seleccionar, menú «/», atajos Markdown, listas anidadas con Tab, enlaces, imágenes, deshacer propio y salida en HTML saneado o Markdown." };
import { useState } from "react";
import { RichTextEditor, Segmented, Switch, toMarkdown } from "@facet/react";

const START = `<h2>Notas de la reunión</h2>
<p>Escribe con <strong>negrita</strong>, <em>cursiva</em>, <u>subrayado</u> o <code>código</code>. Pulsa <code>/</code> en una línea vacía para elegir un bloque.</p>
<ul><li>Primero lo primero<ul><li>Tab anida, Mayús+Tab sale</li></ul></li><li>Intro en una línea vacía termina la lista</li></ul>
<ul data-task><li data-checked="true">Revisar el borrador</li><li>Enviar a <a href="https://example.com">el equipo</a></li></ul>
<blockquote>Lo simple es difícil de hacer, y por eso vale la pena.</blockquote>
<pre>npx @zahidhm/facetui init</pre>`;

export default function Demo() {
  const [html, setHtml] = useState(START), [ro, setRo] = useState(false), [view, setView] = useState<"html" | "md">("html");
  return (
    <div style={{ display: "grid", gap: 14 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}><Switch checked={ro} onChange={setRo} label="Solo lectura" /><span>Solo lectura</span></div>
      <RichTextEditor defaultValue={START} onChange={setHtml} readOnly={ro} minHeight="16rem" />
      <p className="fx-muted" style={{ margin: 0, fontSize: ".9em" }}>Atajos: Ctrl/⌘ + B, I, U, K (enlace), Z, Mayús+Z · al escribir: <code>#</code> <code>-</code> <code>1.</code> <code>&gt;</code> <code>[]</code> <code>**x**</code> <code>`x`</code> · ``` + Intro para código.</p>
      <Segmented label="Salida" value={view} onChange={setView} items={[{ id: "html", label: "HTML" }, { id: "md", label: "Markdown" }]} />
      <pre className="fx-rte-out" tabIndex={0} aria-label="Salida del editor">{view === "html" ? html || "(vacío)" : toMarkdown(html)}</pre>
    </div>
  );
}
