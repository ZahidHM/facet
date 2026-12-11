export const meta = { title: "DateRangePicker · rango", group: "Fechas", desc: "Dos campos con máscara y un calendario de rango con atajos Hoy, Últimos 7 días, Este mes. Teclado: ↓ abre, flechas mueven por días, RePág cambia de mes; el título abre meses y años." };
import { useState } from "react";
import { Calendar, DateRangePicker, Field, type DateRange } from "@facet/react";

export default function Demo() {
  const [r, setR] = useState<DateRange>({ from: null, to: null }), [q, setQ] = useState<DateRange>({ from: null, to: null });
  const f = (x: Date | null) => (x ? x.toLocaleDateString("es", { day: "numeric", month: "short", year: "numeric" }) : "…");
  const days = r.from && r.to ? Math.round((+r.to - +r.from) / 864e5) + 1 : 0;
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(300px, 100%), 1fr))", gap: "28px 40px", maxWidth: 860, margin: "0 auto", padding: "8px 0", alignItems: "start" }}>
      <div style={{ display: "grid", gap: 18 }}>
        <Field label="Periodo del informe">{(id) => <DateRangePicker id={id} value={r} onChange={setR} />}</Field>
        <p className="fx-muted" style={{ margin: 0 }} aria-live="polite">{f(r.from)} → {f(r.to)}{days ? ` · ${days} ${days === 1 ? "día" : "días"}` : ""}</p>
        <Field label="Estancia (sin atajos, hasta fin de año)" hint="Los días anteriores a hoy están bloqueados.">
          {(id) => <DateRangePicker id={id} value={q} onChange={setQ} presets={false} min={new Date()} max={new Date(new Date().getFullYear(), 11, 31)} />}
        </Field>
      </div>
      <div style={{ display: "grid", gap: 10, justifyItems: "center", alignContent: "start", textAlign: "center" }}>
        <Calendar mode="range" value={r} onChange={setR} />
        <p className="fx-muted" style={{ margin: 0 }}>El mismo periodo, en calendario.</p>
      </div>
    </div>
  );
}
