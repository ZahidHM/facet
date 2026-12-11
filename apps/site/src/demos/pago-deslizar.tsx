export const meta = { title: "SwipeToPay · desliza para pagar", group: "Pagos", desc: "Confirmación deliberada para montos altos: evita toques accidentales. Con teclado, Intro confirma." };
import { SwipeToPay } from "@facet/react";

export default function Demo() {
  return <div style={{ width: "100%", maxWidth: 360, marginInline: "auto" }}><SwipeToPay onConfirm={() => new Promise((r) => setTimeout(r, 600))} /></div>;
}
