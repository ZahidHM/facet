export const meta = { title: "GlitchText · texto glitch", group: "Texto", desc: "Dos copias de color se desplazan a ráfagas. Siempre, o solo al pasar el puntero." };
import { GlitchText } from "@facet/react";

export default function Demo() {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "12px 40px", alignItems: "baseline" }}>
      <GlitchText className="fx-h2">Error 404</GlitchText>
      <GlitchText hover className="fx-h3">Solo en hover</GlitchText>
    </div>
  );
}
