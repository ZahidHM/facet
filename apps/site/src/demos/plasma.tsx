export const meta = { title: "Plasma · plasma volumétrico", group: "Fondos", desc: "Columna de plasma retorcida y luminosa con el color de acento. WebGL." };
import { Plasma } from "@facet/react";

export default function Demo() {
  return (
    <div className="s-bgstage">
      <Plasma />
      <b className="fx-display fx-h3" style={{ position: "relative" }}>Plasma</b>
    </div>
  );
}
