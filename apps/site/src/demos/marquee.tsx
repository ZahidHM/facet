export const meta = { title: "Marquee", group: "Texto", desc: "Marquesina infinita para logos o frases; se detiene al pasar el cursor y con movimiento reducido." };
import { Marquee } from "@facet/react";

export default function Demo() {
  return <Marquee label="Clientes"><b>Casa Ledesma</b><b>Candil</b><b>Marea</b><b>Surco</b><b>Nido</b><b>Calma</b></Marquee>;
}
