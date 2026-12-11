export const meta = { title: "ScratchCard", group: "Gestos", desc: "Rasca para revelar sobre canvas. El botón «Revelar sin rascar» es la alternativa accesible; el premio se oculta a lectores hasta revelarse." };
import { useState } from "react";
import { ScratchCard } from "@facet/react";

export default function Demo() {
  const [n, setN] = useState(0);
  return (
    <div style={{ display: "grid", gap: 20, maxWidth: 360, justifyItems: "stretch" }}>
      <ScratchCard key={n} cover="Rasca tu cupón" onReveal={() => {}} style={{ ["--fx-scr-h" as string]: "170px" }}>
        <div style={{ display: "grid", gap: 4 }}>
          <span className="fx-muted">Cupón de bienvenida</span>
          <b style={{ fontSize: "2.4em", lineHeight: 1, fontFamily: "var(--fx-font-display)" }}>15 % dto.</b>
          <span className="fx-muted">Código PRIMAVERA15 · hasta el 30 de abril</span>
        </div>
      </ScratchCard>
      <button type="button" className="fx-btn fx-btn--outline fx-btn--sm" style={{ justifySelf: "center" }} onClick={() => setN(n + 1)}>Nuevo cupón</button>
    </div>
  );
}
