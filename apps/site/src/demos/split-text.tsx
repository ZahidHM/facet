export const meta = { title: "SplitText · texto por letras", group: "Texto", desc: "Las letras (o palabras) entran escalonadas, con desenfoque, al aparecer en pantalla." };
import { SplitText } from "@facet/react";

export default function Demo() {
  return (
    <div style={{ display: "grid", gap: 12 }}>
      <SplitText as="h3" className="fx-display fx-h2" text="Cada letra, en su momento" />
      <SplitText by="words" stagger={90} className="fx-muted" text="También por palabras, con un ritmo más pausado." />
    </div>
  );
}
