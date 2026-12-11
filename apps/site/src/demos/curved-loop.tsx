export const meta = { title: "CurvedLoop · cinta curva", group: "Texto", desc: "El texto corre sobre una curva. Arrástralo para cambiarle el sentido." };
import { CurvedLoop } from "@facet/react";

export default function Demo() {
  return <CurvedLoop text="Facet · diseño con carácter" curve={110} />;
}
