export const meta = { title: "PayButton · onda de pantalla completa", group: "Acciones", desc: "Al aprobar el pago, un círculo nace del botón y cubre toda la pantalla (como Mercado Pago). Cuatro tonos; si el cobro falla la onda es roja. Clic o Esc la cierran." };
import { PayButton } from "@facet/react";

const ok = () => new Promise((r) => setTimeout(r, 900));
const fail = () => new Promise((_, no) => setTimeout(no, 900));

export default function Demo() {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
      <PayButton tone="ok" onPay={ok} detail="$1,250.00 MXN · Tienda Facet">Pagar $1,250</PayButton>
      <PayButton tone="accent" onPay={ok} title="Transferencia enviada" detail="Llegará en segundos">Transferir</PayButton>
      <PayButton tone="ink" size="lg" onPay={ok} title="Suscripción activa" detail="Bienvenido a Pro">Suscribirme</PayButton>
      <PayButton tone="ok" onPay={fail}>Simular rechazo</PayButton>
    </div>
  );
}
