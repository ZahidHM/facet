export const meta = { title: "PixelSnow · nieve de píxeles", group: "Fondos", desc: "Nieve con paralaje; el puntero sopla el viento. Canvas." };
import { PixelSnow } from "@facet/react";

export default function Demo() {
  return (
    <div className="s-bgstage">
      <PixelSnow />
      <b className="fx-display fx-h3" style={{ position: "relative" }}>PixelSnow</b>
    </div>
  );
}
