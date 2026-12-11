export const meta = { title: "SoftAurora · aurora suave", group: "Fondos", desc: "Bandas suaves de ruido Perlin teñidas con un espectro de color. WebGL." };
import { SoftAurora } from "@facet/react";

export default function Demo() {
  return (
    <div className="s-bgstage">
      <SoftAurora />
      <b className="fx-display fx-h3" style={{ position: "relative" }}>SoftAurora</b>
    </div>
  );
}
