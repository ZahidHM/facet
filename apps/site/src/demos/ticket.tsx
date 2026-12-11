export const meta = { title: "Ticket · entrada y rollo térmico", group: "Objetos", desc: "Entrada con perforado por máscara CSS y talón desprendible con acción, resguardo, y rollo térmico que se imprime. Complementa a Receipt (pagos)." };
import { useState } from "react";
import { Button, Ticket, ThermalReceipt } from "@facet/react";

export default function Demo() {
  const [torn, setTorn] = useState(false), [run, setRun] = useState(0);
  return (
    <div style={{ display: "grid", gap: 28, justifyItems: "center" }}>
      <div style={{ display: "grid", gap: 10, width: "100%" }}>
        <Ticket torn={torn} onTornChange={setTorn} kicker="Teatro Principal · Sala Lorca" title="Los días de la ballena" folio="TP-2026-004718" tone="accent"
          rows={[["Fecha", "Sáb 12 dic · 20:30"], ["Fila / butaca", "F · 14"], ["Entrada", "General (2 unidades)"]]} total="48,00 €" />
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}><Button variant="ghost" onClick={() => setTorn(false)} disabled={!torn}>Restaurar talón</Button><span className="fx-muted">{torn ? "Talón entregado en acceso" : "Pulsa «Desprender talón»"}</span></div>
      </div>
      <Ticket variant="resguardo" tone="ok" kicker="Consigna · Estación Sur" title="Resguardo de equipaje" folio="C-90213" rows={[["Bultos", "2 maletas"], ["Depositado", "09:12"], ["Recogida antes de", "22:00"]]} total="7,50 €" totalLabel="Pagado" tearLabel="Entregar resguardo" />
      <div style={{ display: "flex", gap: 24, flexWrap: "wrap", alignItems: "flex-start" }}>
        <ThermalReceipt key={run} print={run > 0} shop="Panadería La Espiga" address="C/ Mayor 14, Zaragoza" date="09/12/2026 · 08:47" folio="0004-318822"
          lines={[{ qty: 2, name: "Barra rústica", amount: "2,80" }, { qty: 1, name: "Palmera chocolate", amount: "1,90" }, { qty: 3, name: "Croissant", amount: "5,40" }, { qty: 1, name: "Café con leche", amount: "1,60" }]}
          extra={[["Base imponible", "10,91"], ["IVA 10 %", "1,09"]]} total="12,00 €" footer="Gracias por su visita. Pagado con tarjeta ·· 4417" />
        <div style={{ display: "grid", gap: 8, maxWidth: 260 }}><p className="fx-muted" style={{ margin: 0 }}>Receipt (pagos) es el comprobante de estado; este es el rollo de caja.</p><Button onClick={() => setRun((n) => n + 1)}>Imprimir de nuevo</Button></div>
      </div>
    </div>
  );
}
