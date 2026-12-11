export const meta = { title: "ColorPicker", group: "Formularios", desc: "Campo con muestra y valor hex, paleta de swatches con flechas y selector nativo. Sin dependencias." };
import { useState } from "react";
import { ColorPicker, Field } from "@facet/react";

export default function Demo() {
  const [c, setC] = useState("#6366f1");
  return (
    <div style={{ display: "grid", gap: 14, gridTemplateColumns: "repeat(auto-fit, minmax(min(240px, 100%), 1fr))", alignItems: "start" }}>
      <Field label="Color de marca" hint={`Valor: ${c}. Escribe «#abc» o elige.`}>{(id) => <ColorPicker id={id} value={c} onChange={setC} />}</Field>
      <Field label="Paleta propia" hint="8 colores, sin selector nativo.">{(id) => <ColorPicker id={id} custom={false} swatches={["#0f172a", "#1d4ed8", "#0891b2", "#15803d", "#ca8a04", "#c2410c", "#be123c", "#7e22ce"]} defaultValue="#15803d" />}</Field>
      <Field label="Deshabilitado" compact>{(id) => <ColorPicker id={id} disabled />}</Field>
    </div>
  );
}
