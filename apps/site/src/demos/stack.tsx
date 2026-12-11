export const meta = { title: "Stack · pila de tarjetas", group: "Contenedores", desc: "Arrastra o toca la tarjeta de arriba y pasa al fondo de la pila. Intro también la pasa." };
import { Stack } from "@facet/react";

const cards = [["Reserva", "Mesa para 4 · viernes 21:00"], ["Entrega", "Pedido #2041 en camino"], ["Recordatorio", "Renovar plan el día 28"], ["Nota", "Llevar el contrato firmado"]];
export default function Demo() {
  return (
    <div style={{ display: "grid", justifyItems: "center" }}>
    <Stack width={280} height={170}>
      {cards.map(([t, d], i) => (
        <div key={t} className="fx-card" style={{ padding: 18, display: "grid", alignContent: "space-between", background: `color-mix(in oklab, var(--fx-accent) ${8 + i * 6}%, var(--fx-elevated))` }}>
          <b className="fx-display" style={{ fontSize: 20 }}>{t}</b><span className="fx-muted">{d}</span>
        </div>
      ))}
    </Stack>
    </div>
  );
}
