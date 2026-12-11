export const meta = { title: "TextLoop · cinta de texto", group: "Texto", desc: "Marquesina infinita; se detiene al pasar el puntero. Se puede invertir." };
import { TextLoop } from "@facet/react";

export default function Demo() {
  return (
    <div style={{ display: "grid", gap: 8 }}>
      <TextLoop>Nueve temas</TextLoop>
      <TextLoop reverse speed={30} sep="●" className="fx-muted">Sin runtime · Accesible · Tuyo</TextLoop>
    </div>
  );
}
