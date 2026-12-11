export const meta = { title: "Keypad · monto con teclado", group: "Pagos", desc: "Teclado numérico para montos (o PIN): vibración al tocar, dos decimales, también responde al teclado físico." };
import { useState } from "react";
import { Keypad, PayButton, money } from "@facet/react";

export default function Demo() {
  const [v, setV] = useState("");
  return (
    <div style={{ display: "grid", gap: 14, width: "100%", maxWidth: 320, marginInline: "auto" }}>
      <div className="fx-display" style={{ textAlign: "center", fontSize: "2.6rem", fontVariantNumeric: "tabular-nums" }} aria-live="polite">{money(Number(v || 0))}</div>
      <Keypad value={v} onChange={setV} decimal />
      <PayButton block size="lg" disabled={!Number(v)} detail={money(Number(v || 0))} title="Envío realizado">Enviar</PayButton>
    </div>
  );
}
