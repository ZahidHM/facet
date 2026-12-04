export const meta = { title: "SwipeToPay · desliza para pagar", group: "Pagos", desc: "Confirmación deliberada para montos altos: evita toques accidentales. Con teclado, Intro confirma." };
import { SwipeToPay } from "@facet/react";

export default function Demo() {
  return <div style={{ maxWidth: 360 }}><SwipeToPay onConfirm={() => new Promise((r) => setTimeout(r, 600))} /></div>;
}
