export const meta = { title: "Aurora · aurora boreal", group: "Fondos", desc: "Cortina de aurora boreal con ruido simplex y degradado del tema que reacciona al puntero. WebGL." };
import { Aurora } from "@facet/react";

export default function Demo() {
  return (
    <div className="s-bgstage">
      <Aurora />
      <b className="fx-display fx-h3" style={{ position: "relative" }}>Aurora</b>
    </div>
  );
}
