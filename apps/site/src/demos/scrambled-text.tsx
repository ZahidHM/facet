export const meta = { title: "ScrambledText · texto que se mezcla", group: "Texto", desc: "Cerca del puntero las letras se convierten en símbolos y vuelven solas." };
import { ScrambledText } from "@facet/react";

export default function Demo() {
  return <ScrambledText>Mueve el puntero sobre este párrafo y las letras cercanas se desordenan un instante antes de recomponerse.</ScrambledText>;
}
