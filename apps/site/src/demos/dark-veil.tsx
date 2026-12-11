export const meta = { title: "Dark Veil · velo oscuro", group: "Fondos", desc: "Velo oscuro de pliegues suaves y brillo difuso teñido con el color del tema. WebGL." };
import { DarkVeil } from "@facet/react";

export default function Demo() {
  return (
    <div className="s-bgstage">
      <DarkVeil />
      <b className="fx-display fx-h3" style={{ position: "relative" }}>Dark Veil</b>
    </div>
  );
}
