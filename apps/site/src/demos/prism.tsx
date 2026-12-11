export const meta = { title: "Prism · pirámide de luz", group: "Fondos", desc: "Pirámide de cristal que gira y descompone la luz en bandas de color. WebGL." };
import { Prism } from "@facet/react";

export default function Demo() {
  return (
    <div className="s-bgstage">
      <Prism />
      <b className="fx-display fx-h3" style={{ position: "relative" }}>Prism</b>
    </div>
  );
}
