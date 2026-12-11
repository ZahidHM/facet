export const meta = { title: "StaggeredMenu · menú escalonado", group: "Navegación", desc: "Panel que entra por capas con los ítems escalonados. Esc cierra; con `fixed` cubre la pantalla." };
import { StaggeredMenu } from "@facet/react";

export default function Demo() {
  return (
    <div style={{ width: "min(100%, 560px)" }}>
      <StaggeredMenu title={<b className="fx-display">Facet</b>} items={["Inicio", "Servicios", "Casos", "Equipo", "Contacto"].map((l) => ({ key: l, label: l }))} />
    </div>
  );
}
