export const meta = { title: "NumberInput", group: "Formularios", desc: "Pasos, min/max, mantener pulsado − / + con aceleración, rueda opcional y formato localizado con Intl (moneda, porcentaje)." };
import { useState } from "react";
import { Field, NumberInput } from "@facet/react";

export default function Demo() {
  const [n, setN] = useState<number | null>(2);
  return (
    <div style={{ display: "grid", gap: 14, gridTemplateColumns: "repeat(auto-fit, minmax(min(220px, 100%), 1fr))", alignItems: "start" }}>
      <Field label="Cantidad" hint={`Valor: ${n ?? "vacío"} · 0–10. Flechas, Shift ×10.`}>{(id) => <NumberInput id={id} value={n} onChange={setN} min={0} max={10} />}</Field>
      <Field label="Precio" hint="Formato EUR; escribe «1.234,5».">{(id) => <NumberInput id={id} defaultValue={1234.5} step={0.5} min={0} format={{ style: "currency", currency: "EUR" }} precision={2} />}</Field>
      <Field label="Descuento" hint="Porcentaje; la rueda cambia el valor.">{(id) => <NumberInput id={id} defaultValue={0.15} step={0.01} min={0} max={1} format={{ style: "percent" }} precision={2} wheel />}</Field>
      <Field label="Con error" error="Debe ser mayor que 0.">{(id) => <NumberInput id={id} defaultValue={0} invalid />}</Field>
      <Field label="Sin botones" compact>{(id) => <NumberInput id={id} hideControls defaultValue={42} />}</Field>
      <Field label="Deshabilitado" compact>{(id) => <NumberInput id={id} defaultValue={5} disabled />}</Field>
    </div>
  );
}
