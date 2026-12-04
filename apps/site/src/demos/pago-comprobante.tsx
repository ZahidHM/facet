export const meta = { title: "Receipt · comprobante", group: "Pagos", desc: "Ticket con borde dentado y tres estados: aprobado, pendiente y rechazado. Datos de ejemplo." };
import { Receipt } from "@facet/react";

export default function Demo() {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 24, justifyContent: "center" }}>
      <Receipt title="Pago aprobado" amount="$1,250.00" lines={[["Comercio", "Tienda Facet"], ["Método", "Visa ••4242"], ["Folio", "FX-20481"], ["Fecha", "4 dic 2026, 18:42"]]} footer="Enviamos el comprobante a tu correo" />
      <Receipt status="pending" title="Esperando confirmación" amount="$860.00" lines={[["Método", "SPEI"], ["Referencia", "0048 2210 77"], ["Vence", "En 24 h"]]} />
    </div>
  );
}
