export const meta = { title: "PlasmaWave · onda de plasma", group: "Fondos", desc: "Dos hebras de luz entrelazadas con resplandor que ondulan con el puntero. WebGL." };
import { PlasmaWave } from "@facet/react";

export default function Demo() {
  return (
    <div className="s-bgstage">
      <PlasmaWave />
      <b className="fx-display fx-h3" style={{ position: "relative" }}>PlasmaWave</b>
    </div>
  );
}
