export const meta = { title: "StickyBoard · notas adhesivas", group: "Objetos", desc: "Notas arrastrables con ratón o dedo, movibles con flechas (Mayús = salto grande), Supr para quitar, la última tocada pasa al frente y se editan al vuelo." };
import { Sticky, StickyBoard } from "@facet/react";

export default function Demo() {
  return (
    <div style={{ display: "grid", gap: 20 }}>
      <StickyBoard height={400} defaultNotes={[
        { id: "a", x: 24, y: 28, text: "Llamar al gestor antes del jueves: modelo 303", tone: "warn", tilt: -2.5 },
        { id: "b", x: 210, y: 70, text: "Pedir 40 etiquetas nuevas para el almacén", tone: "accent", tilt: 1.8 },
        { id: "c", x: 400, y: 24, text: "Reunión con Irene · martes 10:30, sala 2", tone: "ok", tilt: -1.2 },
        { id: "d", x: 120, y: 210, text: "No olvidar: cerrar caja a las 21:00", tone: "bad", tilt: 2.4 },
      ]} />
      <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
        <Sticky tone="warn" tilt={-2} className="" style={{ width: 160 }}>Nota suelta, sin tablero</Sticky>
        <Sticky tone="neutral" tilt={2} style={{ width: 160 }}>Neutra: sale del color apagado del tema</Sticky>
      </div>
    </div>
  );
}
