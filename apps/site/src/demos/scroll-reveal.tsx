export const meta = { title: "ScrollReveal · revelado al scroll", group: "Texto", desc: "El párrafo pasa de tenue y borroso a nítido, palabra por palabra, según avanzas." };
import { ScrollReveal } from "@facet/react";

export default function Demo() {
  return <div style={{ padding: "40px 0" }}><ScrollReveal>Un buen sistema de diseño se lee como una sola voz: cada componente sabe qué tema lo rodea y se pone a su altura sin que nadie se lo pida.</ScrollReveal></div>;
}
