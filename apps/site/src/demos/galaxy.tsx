export const meta = { title: "Galaxy · galaxia de estrellas", group: "Fondos", desc: "Campo de estrellas parpadeantes que gira despacio y se aparta del puntero. WebGL." };
import { Galaxy } from "@facet/react";

export default function Demo() {
  return (
    <div className="s-bgstage">
      <Galaxy />
      <b className="fx-display fx-h3" style={{ position: "relative" }}>Galaxy</b>
    </div>
  );
}
