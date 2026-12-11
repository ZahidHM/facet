export const meta = { title: "NotificationCenter", group: "Feedback", desc: "Campana con contador y bandeja: pestañas Todas / No leídas (←/→), agrupadas por día, marcar leída (clic) o todas a la vez, estado vacío. Esc cierra y devuelve el foco." };
import { useState } from "react";
import { Button, NotificationCenter, type Notice } from "@facet/react";

const ago = (min: number) => new Date(Date.now() - min * 60000);
const seed = (): Notice[] => [
  { id: "1", title: "Pago recibido", body: "Lucía Marín pagó 240,00 € (factura 0042).", time: ago(6), who: "Lucía Marín" },
  { id: "2", title: "Cobro fallido", body: "La tarjeta terminada en 4417 fue rechazada.", time: ago(55), tone: "bad" },
  { id: "3", title: "Te mencionaron en Reembolso #918", body: "«@tú ¿puedes confirmar el importe?»", time: ago(190), who: "Marco Ruiz" },
  { id: "4", title: "Informe semanal listo", time: ago(60 * 26), read: true, tone: "ok" },
  { id: "5", title: "Límite de API al 80 %", body: "Revisa tu plan antes de que se agote.", time: ago(60 * 27), tone: "warn", read: true },
  { id: "6", title: "Nuevo miembro en el equipo", body: "Sara Gil aceptó la invitación.", time: ago(60 * 24 * 4), who: "Sara Gil", read: true },
];
export default function Demo() {
  const [items, setItems] = useState(seed()), [last, setLast] = useState("");
  return (
    <div style={{ display: "grid", gap: 12, justifyItems: "center", textAlign: "center" }}>
      <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", justifyContent: "center" }}>
        <NotificationCenter items={items} onOpen={(n) => setLast(n.title)}
          onRead={(id) => setItems((l) => l.map((n) => n.id === id ? { ...n, read: true } : n))}
          onReadAll={() => setItems((l) => l.map((n) => ({ ...n, read: true })))} />
        <Button variant="outline" size="sm" onClick={() => setItems(seed())}>Restaurar</Button>
        <Button variant="outline" size="sm" onClick={() => setItems([])}>Vaciar</Button>
      </div>
      <p className="fx-muted">{last ? `Abriste: ${last}` : "Abre la campana, cambia de pestaña y marca alguna como leída."}</p>
    </div>
  );
}
