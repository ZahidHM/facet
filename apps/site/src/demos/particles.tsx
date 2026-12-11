export const meta = { title: "Particles · partículas", group: "Fondos", desc: "Partículas unidas por líneas que huyen del puntero. Canvas." };
import { Particles } from "@facet/react";

export default function Demo() {
  return (
    <div className="s-bgstage">
      <Particles />
      <b className="fx-display fx-h3" style={{ position: "relative" }}>Particles</b>
    </div>
  );
}
