export const meta = { title: "TimePicker · hora", group: "Fechas", desc: "Hora con máscara HH:mm, ↑/↓ para ajustar horas o minutos, columnas en popover, 24 h o 12 h con AM/PM y límites min/max." };
import { useState } from "react";
import { Field, TimePicker } from "@facet/react";

export default function Demo() {
  const [a, setA] = useState<string | null>("09:30"), [b, setB] = useState<string | null>(null);
  return (
    <div style={{ display: "grid", gap: 20, maxWidth: 320, margin: "0 auto", padding: "8px 0" }}>
      <Field label="Recordatorio (24 h)" hint="↑/↓ cambian horas o minutos según el cursor.">{(id) => <TimePicker id={id} value={a} onChange={setA} />}</Field>
      <p className="fx-muted">Valor: {a ?? "vacío"}</p>
      <Field label="Reserva (12 h, cada 15 min, 9:00 a 18:00)">{(id) => <TimePicker id={id} value={b} onChange={setB} format="12" minuteStep={15} min="09:00" max="18:00" />}</Field>
      <p className="fx-muted">Valor: {b ?? "vacío"}</p>
      <Field label="Con error" error="Esa hora ya está ocupada">{(id) => <TimePicker id={id} invalid defaultValue="13:05" />}</Field>
    </div>
  );
}
