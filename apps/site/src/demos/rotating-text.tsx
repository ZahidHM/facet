export const meta = { title: "RotatingText · palabras que rotan", group: "Texto", desc: "La palabra actual sale hacia arriba y entra la siguiente, letra a letra." };
import { RotatingText } from "@facet/react";

export default function Demo() {
  return (
    <p className="fx-display fx-h2" style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: ".35em" }}>
      Construye
      <span style={{ background: "var(--fx-accent)", color: "var(--fx-accent-fg)", padding: ".05em .4em", borderRadius: "var(--fx-r-ctl)" }}>
        <RotatingText words={["más rápido", "con estilo", "sin fricción", "en cualquier tema"]} />
      </span>
    </p>
  );
}
