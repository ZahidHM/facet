export const meta = { title: "Stamp · sello de goma", group: "Objetos", desc: "Sellos de goma circular y rectangular que se estampan con una animación corta, rotación irregular y tinta desgastada; estáticos con reduced-motion." };
import { useState } from "react";
import { Button, Stamp } from "@facet/react";

export default function Demo() {
  const [n, setN] = useState(0);
  return (
    <div style={{ display: "grid", gap: 20, justifyItems: "center" }}>
      <Button onClick={() => setN(n + 1)}>Estampar de nuevo</Button>
      <div style={{ display: "flex", gap: 28, flexWrap: "wrap", alignItems: "center" }}>
        <Stamp stampKey={n} top="Tesorería · Madrid" text="PAGADO" date="09·12·2026" />
        <Stamp stampKey={n} kind="rect" text="Recibido" top="Registro general" date="09/12/2026 · 10:14" tone="accent" />
        <Stamp stampKey={n} kind="rect" text="Urgente" tone="bad" />
        <Stamp stampKey={n} top="Aduanas · Valencia" text="VISADO" date="11·2026" tone="accent" />
      </div>
    </div>
  );
}
