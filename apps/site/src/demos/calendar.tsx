export const meta = { title: "Calendar · rango de fechas", group: "Fechas", desc: "Calendario con lunes primero, selección simple o de rango, días bloqueados y marcas. El título abre meses y años; los que no tienen días elegibles se bloquean." };
import { useState } from "react";
import { Calendar, type DateRange } from "@facet/react";

const fmt = (d: Date | null) => (d ? d.toLocaleDateString("es", { day: "numeric", month: "short", year: "numeric" }) : "…");
const y = new Date().getFullYear();
const Card = ({ title, note, children }: { title: string; note: string; children: React.ReactNode }) => (
  <section style={{ display: "grid", gap: 10, width: 320, maxWidth: "100%", justifyItems: "center", alignContent: "start", textAlign: "center" }}>
    <h3 style={{ margin: 0, fontSize: "1rem" }}>{title}</h3>
    {children}
    <p className="fx-muted" style={{ margin: 0, maxWidth: 300 }} aria-live="polite">{note}</p>
  </section>
);
export default function Demo() {
  const [r, setR] = useState<DateRange>({ from: new Date(y, new Date().getMonth(), 14), to: new Date(y, new Date().getMonth(), 18) });
  const [s, setS] = useState<Date | null>(null), [t, setT] = useState<Date | null>(null);
  const days = r.from && r.to ? Math.round((+r.to - +r.from) / 864e5) + 1 : 0;
  return (
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "28px 32px", maxWidth: 980, margin: "0 auto", padding: "8px 0" }}>
      <Card title="Rango con domingos cerrados" note={`Del ${fmt(r.from)} al ${fmt(r.to)}${days ? ` · ${days} ${days === 1 ? "día" : "días"}` : ""}`}>
        <Calendar mode="range" value={r} onChange={setR} disabled={(d) => d.getDay() === 0} marks={(d) => d.getDate() % 9 === 0} />
      </Card>
      <Card title="Un día, con marcas" note={s ? s.toLocaleDateString("es", { dateStyle: "full" }) : "Pulsa el título para saltar de mes o de año."}>
        <Calendar value={s} onChange={setS} marks={(d) => d.getDate() % 5 === 0} />
      </Card>
      <Card title={`Solo de ${y - 1} a ${y + 1}`} note={t ? t.toLocaleDateString("es", { dateStyle: "full" }) : "Abre los años: los de fuera están bloqueados."}>
        <Calendar value={t} onChange={setT} disabled={(d) => d.getFullYear() < y - 1 || d.getFullYear() > y + 1 || (d.getFullYear() === y + 1 && d.getMonth() > 5)} />
      </Card>
    </div>
  );
}
