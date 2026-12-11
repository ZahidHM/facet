export const meta = { title: "HoldToConfirm", group: "Gestos", desc: "Acción destructiva que se confirma manteniendo pulsado: el anillo se llena y soltar antes cancela. Ratón, dedo, o mantener Espacio/Intro." };
import { useState } from "react";
import { HoldToConfirm } from "@facet/react";

export default function Demo() {
  const [log, setLog] = useState<string[]>([]);
  const add = (t: string) => setLog((l) => [`${new Date().toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit", second: "2-digit" })} · ${t}`, ...l].slice(0, 4));
  return (
    <div style={{ display: "grid", gap: 20, justifyItems: "center", maxWidth: 420 }}>
      <div style={{ display: "grid", gap: 6 }}>
        <b>Cerrar la cuenta de Lucía Ferrer</b>
        <span className="fx-muted">Se eliminarán sus 14 facturas pendientes y no se puede deshacer.</span>
      </div>
      <HoldToConfirm onConfirm={() => add("Cuenta cerrada")} doneLabel="Cuenta cerrada">Mantén para cerrar la cuenta</HoldToConfirm>
      <HoldToConfirm tone="accent" duration={600} onConfirm={() => add("Pedido #4821 enviado")} doneLabel="Enviado">Mantén para enviar el pedido</HoldToConfirm>
      <HoldToConfirm disabled onConfirm={() => {}}>Sin permiso para borrar</HoldToConfirm>
      <ul className="fx-muted" style={{ margin: 0, paddingLeft: 18, minHeight: 80 }}>{log.length ? log.map((l, i) => <li key={i}>{l}</li>) : <li>Aún no has confirmado nada.</li>}</ul>
    </div>
  );
}
