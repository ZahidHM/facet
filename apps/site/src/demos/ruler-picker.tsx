export const meta = { title: "RulerPicker", group: "Gestos", desc: "Cinta métrica horizontal: arrastra con inercia, toca una marca para ir a ella, flechas y Re Pág. Ideal para peso, altura o importes." };
import { useState } from "react";
import { RulerPicker } from "@facet/react";

export default function Demo() {
  const [kg, setKg] = useState(72.5);
  return (
    <div style={{ display: "grid", gap: 28, maxWidth: 440, justifyItems: "stretch" }}>
      <RulerPicker label="Peso" unit="kg" min={40} max={140} step={0.5} major={10} gap={12} value={kg} onChange={setKg} />
      <RulerPicker label="Altura" unit="cm" min={120} max={220} step={1} major={10} defaultValue={174} />
      <RulerPicker label="Presupuesto mensual" unit="€" min={0} max={2000} step={50} major={5} gap={14} defaultValue={650} />
      <p className="fx-muted" style={{ margin: 0 }}>Peso guardado: {kg.toLocaleString("es-ES")} kg. Pulsa en la cinta y usa las flechas del teclado.</p>
    </div>
  );
}
