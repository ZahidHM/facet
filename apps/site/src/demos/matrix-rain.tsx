export const meta = { title: "MatrixRain · lluvia de código", group: "Fondos", desc: "Lluvia de código estilo Matrix. Canvas." };
import { MatrixRain } from "@facet/react";

export default function Demo() {
  return (
    <div className="s-bgstage">
      <MatrixRain />
      <b className="fx-display fx-h3" style={{ position: "relative" }}>MatrixRain</b>
    </div>
  );
}
