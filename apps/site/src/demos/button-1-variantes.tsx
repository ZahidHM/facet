export const meta = { title: "Button · variantes", group: "Acciones", desc: "Cinco variantes semánticas. El relleno, la sombra y el radio vienen del tema." };
import { Button } from "@facet/react";

export default function Demo() {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
      <Button>Primario</Button>
      <Button variant="soft">Suave</Button>
      <Button variant="outline">Contorno</Button>
      <Button variant="ghost">Fantasma</Button>
      <Button variant="danger">Peligro</Button>
    </div>
  );
}
