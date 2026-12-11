export const meta = { title: "Hyperspeed · velocidad luz", group: "Fondos", desc: "Las estrellas se estiran desde el centro; más rápido con el puntero encima. Canvas." };
import { Hyperspeed } from "@facet/react";

export default function Demo() {
  return (
    <div className="s-bgstage">
      <Hyperspeed />
      <b className="fx-display fx-h3" style={{ position: "relative" }}>Hyperspeed</b>
    </div>
  );
}
