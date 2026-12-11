export const meta = { title: "TechText · texto técnico", group: "Texto", desc: "Monoespaciado, esquinas de mira, línea de escaneo y cursor de bloque." };
import { TechText } from "@facet/react";

export default function Demo() {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 16 }}>
      <TechText label="Estado">Sistema en línea</TechText>
      <TechText label="Versión">v0.1.1 estable</TechText>
    </div>
  );
}
