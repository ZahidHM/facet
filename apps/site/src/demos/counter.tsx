export const meta = { title: "Counter · contador de rodillos", group: "Efectos", desc: "Cada dígito sube como un odómetro hasta su valor al aparecer en pantalla." };
import { Counter } from "@facet/react";

export default function Demo() {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "12px 40px" }}>
      <Counter value={48250} prefix="$" />
      <Counter value={1280} suffix=" clientes" />
    </div>
  );
}
