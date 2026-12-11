export const meta = { title: "BusinessCard · tarjeta de visita", group: "Objetos", desc: "Tarjeta que gira en 3D al pulsarla (botón con aria-pressed) y muestra el reverso; con reduced-motion cambia por fundido." };
import { BusinessCard } from "@facet/react";

export default function Demo() {
  return (
    <div style={{ display: "flex", gap: 28, flexWrap: "wrap" }}>
      <BusinessCard
        front={<><div><b className="fx-display" style={{ fontSize: "1.35rem", display: "block" }}>Elena Ortuño</b><span className="fx-muted">Restauradora de papel</span></div><div style={{ fontSize: ".85em" }}>Taller Ortuño &amp; Hijas<br />C/ del Pozo 8, Valencia</div></>}
        back={<><b className="fx-display" style={{ fontSize: "1.1rem" }}>Contacto</b><div style={{ fontSize: ".9em", lineHeight: 1.6 }}>elena@tallerortuno.example<br /><span className="fx-tk__num">+34 963 21 04 77</span><br />Martes a sábado · 10 a 14 h</div></>} />
      <BusinessCard variant="relieve" tone="accent"
        front={<><b className="fx-display" style={{ fontSize: "1.6rem" }}>Casa Bruma</b><span>Vinos naturales · desde 2014</span></>}
        back={<><span>Pedidos y catas</span><b className="fx-display" style={{ fontSize: "1.1rem" }}>hola@casabruma.example</b></>} />
    </div>
  );
}
