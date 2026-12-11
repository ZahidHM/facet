export const meta = { title: "MultiSelect", group: "Formularios", desc: "Selección múltiple con chips quitables, «Seleccionar todo», límite y filtro sin acentos. Backspace quita el último chip." };
import { useState } from "react";
import { Field, MultiSelect } from "@facet/react";

const equipos = ["Diseño", "Ingeniería", "Finanzas", "Legal", "Marketing", "Operaciones", "Soporte", "Ventas"];
export default function Demo() {
  const [v, setV] = useState(["Diseño", "Soporte"]);
  return (
    <div style={{ display: "grid", gap: 14, gridTemplateColumns: "repeat(auto-fit, minmax(min(260px, 100%), 1fr))", alignItems: "start" }}>
      <Field label="Equipos" hint={`${v.length} seleccionados`}>{(id) => <MultiSelect id={id} options={equipos} value={v} onChange={setV} selectAll placeholder="Elige equipos" />}</Field>
      <Field label="Máximo 3" hint="Al llegar al límite el resto se desactiva.">{(id) => <MultiSelect id={id} options={equipos} max={3} defaultValue={["Legal"]} placeholder="Hasta 3" />}</Field>
      <Field label="Con error" error="Elige al menos un equipo.">{(id) => <MultiSelect id={id} options={equipos} invalid placeholder="Obligatorio" />}</Field>
    </div>
  );
}
