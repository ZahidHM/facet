export const meta = { title: "Carousel · carrusel", group: "Contenedores", desc: "Scroll con ajuste, flechas, puntos y teclado. Táctil: desliza." };
import { Carousel } from "@facet/react";

export default function Demo() {
  return (
    <div style={{ width: "min(100%, 420px)", margin: "0 auto" }}>
      <Carousel>
        {["Elige", "Prueba", "Decide", "Compra"].map((t, i) => (
          <div key={t} className="fx-card" style={{ height: 180, padding: 20, display: "grid", alignContent: "end", background: `color-mix(in oklab, var(--fx-accent) ${8 + i * 8}%, var(--fx-card))` }}>
            <small className="fx-muted">{i + 1} / 4</small><b className="fx-display" style={{ fontSize: 28 }}>{t}</b>
          </div>
        ))}
      </Carousel>
    </div>
  );
}
