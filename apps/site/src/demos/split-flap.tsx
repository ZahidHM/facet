export const meta = { title: "SplitFlap · panel de salidas", group: "Texto", desc: "Cada casilla gira por el alfabeto hasta su letra, como un panel de aeropuerto." };
import { useState } from "react";
import { Button, SplitFlap } from "@facet/react";

const dest = ["MADRID 08:15", "LIMA 21:40", "BOGOTA 14:05", "MEXICO 06:30"];
export default function Demo() {
  const [i, setI] = useState(0);
  return (
    <div style={{ display: "grid", gap: 16, }}>
      <SplitFlap text={dest[i]} />
      <Button size="sm" variant="soft" onClick={() => setI((i + 1) % dest.length)}>Siguiente vuelo</Button>
    </div>
  );
}
