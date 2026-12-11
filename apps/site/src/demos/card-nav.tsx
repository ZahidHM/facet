export const meta = { title: "CardNav · cabecera que despliega tarjetas", group: "Navegación", desc: "Barra con logo y botón; el panel abre una tarjeta por grupo de enlaces. Esc cierra." };
import { CardNav, Button } from "@facet/react";

export default function Demo() {
  return <div style={{ minHeight: 360 }}><CardNav logo="Taller Norte" cta={<Button variant="primary">Pedir cita</Button>} groups={[
    { title: "Servicios", tone: "accent", links: [{ label: "Revisión", href: "#a" }, { label: "Reparación", href: "#b" }] },
    { title: "Taller", links: [{ label: "Equipo", href: "#c" }, { label: "Horarios", href: "#d" }] },
    { title: "Contacto", links: [{ label: "Mapa", href: "#e" }, { label: "Llamar", href: "#f" }] },
  ]} /></div>;
}
