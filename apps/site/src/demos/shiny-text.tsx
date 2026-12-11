export const meta = { title: "ShinyText · brillo", group: "Texto", desc: "Un destello barre el texto, ideal para estados de carga o llamadas discretas." };
import { ShinyText } from "@facet/react";

export default function Demo() {
  return <ShinyText><span style={{ fontSize: "1.4rem", fontWeight: 600 }}>Desliza para continuar</span></ShinyText>;
}
