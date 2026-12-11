export const meta = { title: "MethodPicker · método de pago", group: "Pagos", desc: "Tarjetas de selección sobre radios nativos: flechas, foco y lectores de pantalla sin código extra." };
import { MethodPicker } from "@facet/react";
import { Banknote, CreditCard, Landmark, Wallet } from "lucide-react";

export default function Demo() {
  return (
    <div style={{ width: "100%", maxWidth: 420, marginInline: "auto" }}>
      <MethodPicker defaultValue="card" options={[
        { value: "card", label: "Tarjeta de crédito o débito", hint: "Visa, Mastercard, Amex", icon: <CreditCard /> },
        { value: "wallet", label: "Saldo en billetera", hint: "Disponible: $3,420.00", icon: <Wallet />, badge: "Sin comisión" },
        { value: "spei", label: "Transferencia SPEI", hint: "Confirmación en minutos", icon: <Landmark /> },
        { value: "cash", label: "Efectivo en tienda", hint: "Paga con referencia", icon: <Banknote /> },
      ]} />
    </div>
  );
}
