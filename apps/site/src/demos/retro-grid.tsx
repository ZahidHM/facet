export const meta = { title: "RetroGrid · suelo synthwave", group: "Fondos", desc: "Cuadrícula en perspectiva con sol rayado. CSS puro." };
import { RetroGrid } from "@facet/react";

export default function Demo() {
  return (
    <div className="s-bgstage">
      <RetroGrid />
      <b className="fx-display fx-h3" style={{ position: "relative" }}>RetroGrid</b>
    </div>
  );
}
