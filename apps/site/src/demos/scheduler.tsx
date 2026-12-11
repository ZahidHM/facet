export const meta = { title: "Scheduler · calendario", group: "Fechas", desc: "Vistas Día, Semana, Mes y Agenda. Arrastra eventos para moverlos, tira del borde para cambiar la duración (saltos de 15 min), arrastra sobre una franja vacía para crear. Teclado: Espacio agarra un evento, flechas lo mueven, Mayús+↑↓ cambia la duración. AvPág/RePág navegan. En móvil: día y mes compacto con lista." };
import { useState } from "react";
import { Scheduler, type SchedulerEvent, type SchedulerView } from "@facet/react";

const at = (dayOffset: number, h: number, m = 0) => { const d = new Date(); d.setHours(h, m, 0, 0); d.setDate(d.getDate() + dayOffset); return d; };
const mondayOffset = -((new Date().getDay() + 6) % 7);
const mk = (id: string, title: string, off: number, h: number, m: number, dur: number, category: string, location?: string): SchedulerEvent => ({ id, title, start: at(mondayOffset + off, h, m), end: new Date(at(mondayOffset + off, h, m).getTime() + dur * 6e4), category, location });
const cats = { reunion: { label: "Reuniones", tone: "accent" as const }, foco: { label: "Trabajo profundo", tone: "ok" as const }, cliente: { label: "Clientes", tone: "warn" as const }, personal: { label: "Personal", tone: "muted" as const }, urgente: { label: "Urgente", tone: "bad" as const } };
const seed: SchedulerEvent[] = [
  mk("1", "Daily del equipo", 0, 9, 30, 15, "reunion", "Meet"), mk("2", "Revisión de diseño", 0, 9, 30, 60, "reunion", "Sala 2"), mk("3", "Propuesta Hostelería Norte", 0, 11, 0, 120, "foco"),
  mk("4", "Comida con Lucía", 1, 14, 0, 90, "personal"), mk("5", "Demo para Aceros Vega", 1, 10, 0, 45, "cliente", "Videollamada"), mk("6", "Retro del sprint", 2, 16, 0, 60, "reunion"),
  mk("7", "Incidencia en cobros", 2, 8, 45, 75, "urgente"), mk("8", "Planificación trimestral", 3, 9, 0, 180, "reunion", "Sala grande"), mk("9", "Llamada con proveedor", 3, 12, 15, 30, "cliente"),
  mk("10", "Escribir informe mensual", 4, 10, 0, 150, "foco"), mk("11", "Cierre de mes", 4, 16, 30, 60, "urgente"),
  { id: "12", title: "Viaje a Valencia", allDay: true, start: at(mondayOffset + 2, 0), end: at(mondayOffset + 4, 0), category: "cliente" },
  { id: "13", title: "Cumpleaños de Marta", allDay: true, start: at(mondayOffset + 5, 0), end: at(mondayOffset + 6, 0), category: "personal" },
  mk("14", "Yoga", 5, 10, 0, 60, "personal"), mk("15", "Revisión de contratos", 8, 11, 0, 60, "cliente"), mk("16", "Taller de producto", 10, 9, 0, 240, "reunion"), mk("17", "Foco: refactor", 11, 15, 0, 120, "foco"),
];

export default function Demo() {
  const [events, setEvents] = useState(seed), [view, setView] = useState<SchedulerView>("week"), [date, setDate] = useState(new Date()), [log, setLog] = useState("");
  const fmt = (d: Date) => d.toLocaleString("es", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  return (
    <div style={{ display: "grid", gap: 12 }}>
      <Scheduler events={events} categories={cats} view={view} onViewChange={setView} date={date} onDateChange={setDate}
        onEventChange={(e) => { setEvents((l) => l.map((x) => (x.id === e.id ? e : x))); setLog(`«${e.title}» ahora ${fmt(e.start)} → ${fmt(e.end)}`); }}
        onCreate={({ start, end, allDay }) => { const title = window.prompt("Título del evento", "Nuevo evento"); if (title) { setEvents((l) => [...l, { id: `n${Date.now()}`, title, start, end, allDay, category: "reunion" }]); setLog(`Creado «${title}» ${fmt(start)}`); } }}
        onEventClick={(e) => setLog(`Abierto: ${e.title}${e.location ? ` (${e.location})` : ""}`)} />
      <p className="fx-muted" aria-live="polite">{log || "Arrastra un evento, estira su borde inferior o arrastra sobre una franja vacía para crear."}</p>
    </div>
  );
}
