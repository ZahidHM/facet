export const meta = { title: "Orb · esfera luminosa", group: "Fondos", desc: "Orbe orgánico con un destello orbitante que reacciona al puntero. WebGL." };
import { Orb } from "@facet/react";

export default function Demo() {
  return (
    <div className="s-bgstage">
      <Orb />
      <b className="fx-display fx-h3" style={{ position: "relative" }}>Orb</b>
    </div>
  );
}
