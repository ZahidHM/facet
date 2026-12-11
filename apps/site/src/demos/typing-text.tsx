export const meta = { title: "TypingText · máquina de escribir", group: "Texto", desc: "Escribe, espera, borra y sigue con la siguiente frase." };
import { TypingText } from "@facet/react";

export default function Demo() {
  return <p className="fx-display fx-h3">Facet es <span className="fx-accent-text"><TypingText words={["un sistema de diseño", "nueve temas", "CSS sin runtime", "tuyo para siempre"]} /></span></p>;
}
