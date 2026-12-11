export const meta = { title: "Ballpit · piscina de bolas", group: "Fondos", desc: "Bolas con gravedad y choques; el puntero las empuja y al hacer clic atrae las cercanas. Canvas." };
import { Ballpit } from "@facet/react";

export default function Demo() {
  return (
    <div className="s-bgstage">
      <Ballpit />
      <b className="fx-display fx-h3" style={{ position: "relative" }}>Ballpit</b>
    </div>
  );
}
