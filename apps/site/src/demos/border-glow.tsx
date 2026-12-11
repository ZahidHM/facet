export const meta = { title: "BorderGlow · borde luminoso", group: "Efectos", desc: "Un haz de luz gira alrededor del borde con un resplandor suave." };
import { BorderGlow } from "@facet/react";

export default function Demo() {
  return (
    <BorderGlow style={{ maxWidth: 340, padding: 24 }}>
      <h3 className="fx-card__title">Destacado</h3>
      <p className="fx-muted">El borde respira con el color del tema.</p>
    </BorderGlow>
  );
}
