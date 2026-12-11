export const meta = { title: "Lightning · rayos", group: "Fondos", desc: "Rayos que caen de vez en cuando; si el puntero está encima, caen hacia él. Canvas." };
import { Lightning } from "@facet/react";

export default function Demo() {
  return (
    <div className="s-bgstage">
      <Lightning />
      <b className="fx-display fx-h3" style={{ position: "relative" }}>Lightning</b>
    </div>
  );
}
