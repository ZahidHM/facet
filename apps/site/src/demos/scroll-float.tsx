export const meta = { title: "ScrollFloat · letras flotantes", group: "Texto", desc: "Las letras suben y se estiran mientras haces scroll." };
import { ScrollFloat } from "@facet/react";

export default function Demo() {
  return <div style={{ padding: "48px 0" }}><ScrollFloat className="fx-h1">Sube con el scroll</ScrollFloat></div>;
}
