export const meta = { title: "TiltCard · tarjeta inclinable", group: "Efectos", desc: "La tarjeta se inclina hacia el puntero con un reflejo de luz." };
import { TiltCard } from "@facet/react";

export default function Demo() {
  return (
    <TiltCard style={{ maxWidth: 360 }}>
      <h3 className="fx-card__title">Plan Pro</h3>
      <p className="fx-muted">Inclínala moviendo el puntero por encima.</p>
    </TiltCard>
  );
}
