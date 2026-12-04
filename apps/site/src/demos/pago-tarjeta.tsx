export const meta = { title: "CardForm · tarjeta en vivo", group: "Pagos", desc: "Vista previa que se llena al teclear, voltea al pedir el CVC, detecta Visa/Mastercard/Amex, valida con Luhn y vigencia, y cobra con PayButton. Prueba 4242 4242 4242 4242." };
import { CardForm } from "@facet/react";

export default function Demo() {
  return <CardForm amount="$1,250.00" onPay={() => new Promise((r) => setTimeout(r, 1000))} />;
}
