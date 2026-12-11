export const meta = { title: "SwipeDeck", group: "Gestos", desc: "Mazo de tarjetas: arrastra con rotación, umbral y velocidad. Flechas ← → para decidir, Retroceso para deshacer; también hay botones." };
import { useState } from "react";
import { SwipeDeck } from "@facet/react";

const pisos = [
  { t: "Ático en Malasaña", d: "62 m² · 2 hab. · terraza", p: "1.250 €/mes", c: "oklch(0.78 0.1 60)" },
  { t: "Estudio en Gràcia", d: "38 m² · luminoso · reformado", p: "890 €/mes", c: "oklch(0.76 0.09 160)" },
  { t: "Piso en Ruzafa", d: "80 m² · 3 hab. · ascensor", p: "1.050 €/mes", c: "oklch(0.76 0.09 250)" },
  { t: "Loft en Poblenou", d: "55 m² · techos de 4 m", p: "1.480 €/mes", c: "oklch(0.78 0.09 20)" },
  { t: "Casa en Triana", d: "120 m² · patio andaluz", p: "1.320 €/mes", c: "oklch(0.78 0.09 100)" },
];
export default function Demo() {
  const [log, setLog] = useState("Desliza una tarjeta o usa ← y →.");
  return (
    <div style={{ display: "grid", gap: 14, width: "100%", maxWidth: 420, justifyItems: "stretch" }}>
      <SwipeDeck items={pisos} labels={{ left: "Descartar", right: "Guardar" }} labelOf={(x) => x.t} onSwipe={(x, d) => setLog(`${d === "right" ? "Guardado" : "Descartado"}: ${x.t}`)}
        renderCard={(x) => (
          <div style={{ display: "grid", gridTemplateRows: "1fr auto", height: "100%" }}>
            <div style={{ background: `linear-gradient(160deg, ${x.c}, color-mix(in oklab, ${x.c} 60%, black))` }} />
            <div style={{ padding: 16, display: "grid", gap: 4 }}><b style={{ fontSize: "1.2em" }}>{x.t}</b><span className="fx-muted">{x.d}</span><b>{x.p}</b></div>
          </div>
        )} />
      <p className="fx-muted" style={{ margin: 0, textAlign: "center" }}>{log}</p>
    </div>
  );
}
