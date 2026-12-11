export const meta = { title: "Odometer", group: "Gestos", desc: "Cifras de cuentakilómetros: un rodillo por dígito con formato Intl (miles, decimales, moneda). Respeta reduced-motion." };
import { useState } from "react";
import { Button, Odometer } from "@facet/react";

export default function Demo() {
  const [n, setN] = useState(12840);
  const roll = () => setN(Math.round(Math.random() * 98000 + 1000));
  return (
    <div style={{ display: "grid", gap: 22, justifyItems: "center" }}>
      <div><span className="fx-muted">Ingresos del mes</span><div style={{ fontSize: "3em", fontWeight: 700, fontFamily: "var(--fx-font-display)" }}><Odometer value={n} currency="EUR" decimals={0} /></div></div>
      <div><span className="fx-muted">Visitas hoy</span><div style={{ fontSize: "2em", fontWeight: 600 }}><Odometer value={n * 3 + 7} /></div></div>
      <div><span className="fx-muted">Conversión</span><div style={{ fontSize: "2em", fontWeight: 600 }}><Odometer value={(n % 1000) / 100 + 1} decimals={2} format={{ style: "unit", unit: "percent" }} /></div></div>
      <Button onClick={roll}>Actualizar cifras</Button>
    </div>
  );
}
