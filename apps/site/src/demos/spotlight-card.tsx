export const meta = { title: "SpotlightCard · tarjeta con foco", group: "Efectos", desc: "Un foco de luz del color del tema sigue al puntero dentro de la tarjeta." };
import { SpotlightCard } from "@facet/react";

export default function Demo() {
  return (
    <SpotlightCard style={{ maxWidth: 360 }}>
      <h3 className="fx-card__title">Ingresos del mes</h3>
      <p className="fx-muted">Pasa el puntero: la luz te sigue.</p>
    </SpotlightCard>
  );
}
