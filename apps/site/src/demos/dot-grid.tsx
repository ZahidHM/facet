export const meta = { title: "DotGrid · rejilla de puntos", group: "Fondos", desc: "Puntos que laten en onda y crecen cerca del puntero. Canvas." };
import { DotGrid } from "@facet/react";

export default function Demo() {
  return (
    <div className="s-bgstage">
      <DotGrid />
      <b className="fx-display fx-h3" style={{ position: "relative" }}>DotGrid</b>
    </div>
  );
}
