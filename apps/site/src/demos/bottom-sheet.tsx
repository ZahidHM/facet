export const meta = { title: "BottomSheet", group: "Móvil", desc: "Hoja inferior (panel flotante en escritorio) con puntos de anclaje (25/50/100 %), arrastre con velocidad, asa accesible, cierre al arrastrar abajo, foco atrapado y scroll interno que no pelea con el gesto." };
import { useState } from "react";
import { BottomSheet, Button, Field, Input, Segmented } from "@facet/react";

export default function Demo() {
  const [open, setOpen] = useState(false), [snap, setSnap] = useState(1), [mode, setMode] = useState<"anchors" | "form">("anchors");
  return (
    <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: 16 }}>
      <Segmented label="Variante" value={mode} onChange={setMode} items={[{ id: "anchors", label: "25 · 50 · 100 %" }, { id: "form", label: "Con formulario" }]} />
      <div>
        <div style={{ padding: 24, display: "grid", gap: 12, justifyItems: "center" }}>
          <h3 style={{ margin: 0 }}>Cafetería Sur</h3>
          <p className="fx-muted" style={{ margin: 0 }}>Abierto hasta las 22:00 · a 400 m</p>
          <Button onClick={() => setOpen(true)}>Ver detalles</Button>
          <p className="fx-muted" style={{ margin: 0, fontSize: ".85em" }}>Arrastra el asa o el contenido. Con teclado: Tab al asa y flechas arriba/abajo.</p>
        </div>
        <BottomSheet open={open} onOpenChange={setOpen} snapPoints={mode === "anchors" ? [0.25, 0.5, 1] : [0.6, 1]} snap={Math.min(snap, mode === "anchors" ? 2 : 1)} onSnapChange={setSnap} title={mode === "anchors" ? "Cafetería Sur" : "Reservar mesa"}>
          {mode === "anchors" ? (
            <div style={{ display: "grid", gap: 12 }}>
              {Array.from({ length: 14 }, (_, i) => <div key={i} className="fx-card" style={{ padding: 14 }}><b>Reseña {i + 1}</b><div className="fx-muted">Muy buen café y atención rápida.</div></div>)}
            </div>
          ) : (
            <form style={{ display: "grid", gap: 12 }} onSubmit={(e) => { e.preventDefault(); setOpen(false); }}>
              <Field label="Nombre" compact>{(id) => <Input id={id} placeholder="Tu nombre" />}</Field><Field label="Personas" compact>{(id) => <Input id={id} type="number" defaultValue="2" />}</Field><Field label="Notas" compact>{(id) => <Input id={id} placeholder="Alergias, cumpleaños…" />}</Field>
              <Button type="submit">Confirmar reserva</Button>
            </form>
          )}
        </BottomSheet>
      </div>
    </div>
  );
}
