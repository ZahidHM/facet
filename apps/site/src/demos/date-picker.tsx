export const meta = { title: "DatePicker · fecha", group: "Fechas", desc: "Campo con máscara dd/mm/aaaa y calendario en popover (título para meses y años). Se puede teclear entero; min, max y días bloqueados valen también al escribir." };
import { useState } from "react";
import { Calendar, DatePicker, Field } from "@facet/react";

const d = (n: number) => { const x = new Date(); x.setDate(x.getDate() + n); x.setHours(0, 0, 0, 0); return x; };
export default function Demo() {
  const [a, setA] = useState<Date | null>(d(6)), [b, setB] = useState<Date | null>(d(3));
  const f = (x: Date | null) => (x ? x.toLocaleDateString("es", { dateStyle: "full" }) : "sin fecha");
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(300px, 100%), 1fr))", gap: "28px 40px", maxWidth: 800, margin: "0 auto", padding: "8px 0", alignItems: "start" }}>
      <div style={{ display: "grid", gap: 18 }}>
        <Field label="Fecha de entrega" hint="Teclea 25122026 o pulsa ↓ para abrir el calendario.">{(id) => <DatePicker id={id} value={a} onChange={setA} />}</Field>
        <Field label="Cita (próximos 30 días, sin domingos)" hint="Domingos y fechas fuera de rango no se eligen ni se escriben.">
          {(id) => <DatePicker id={id} value={b} onChange={setB} min={d(0)} max={d(30)} disabledDate={(x) => x.getDay() === 0} />}
        </Field>
        <Field label="Con error" error="Elige una fecha futura">{(id) => <DatePicker id={id} invalid defaultValue={d(-2)} />}</Field>
        <Field label="Desactivado">{(id) => <DatePicker id={id} disabled defaultValue={d(1)} />}</Field>
      </div>
      <div style={{ display: "grid", gap: 10, justifyItems: "center", alignContent: "start", textAlign: "center" }}>
        <Calendar value={a} onChange={setA} />
        <p className="fx-muted" style={{ margin: 0 }} aria-live="polite">Entrega: {f(a)}</p>
      </div>
    </div>
  );
}
