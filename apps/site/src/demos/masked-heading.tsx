export const meta = { title: "MaskedHeading · título con máscara", group: "Texto", desc: "Título tenue; bajo el puntero se descubre el color, como una linterna." };
import { MaskedHeading } from "@facet/react";

export default function Demo() {
  return <MaskedHeading className="fx-h1">Descubre el color</MaskedHeading>;
}
