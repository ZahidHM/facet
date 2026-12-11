export const meta = { title: "Magnet · imán", group: "Efectos", desc: "El botón es atraído hacia el puntero cuando te acercas." };
import { Button, Magnet } from "@facet/react";

export default function Demo() {
  return <div style={{ display: "grid", placeItems: "center", padding: 24 }}><Magnet><Button variant="primary">Acércate</Button></Magnet></div>;
}
