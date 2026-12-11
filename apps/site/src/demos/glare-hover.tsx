export const meta = { title: "GlareHover · destello", group: "Efectos", desc: "Un destello diagonal cruza el elemento al pasar el puntero." };
import { GlareHover } from "@facet/react";

export default function Demo() {
  return (
    <GlareHover style={{ maxWidth: 320, padding: 28, background: "var(--fx-elevated)", border: "var(--fx-bw) solid var(--fx-line)" }}>
      <h3 className="fx-card__title">Pasa el puntero</h3>
      <p className="fx-muted">Un brillo recorre la tarjeta.</p>
    </GlareHover>
  );
}
