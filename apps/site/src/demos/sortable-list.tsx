export const meta = { title: "SortableList", group: "Datos", desc: "Reordenar por arrastre (Pointer Events, ratón y táctil) o con teclado: Espacio agarra, flechas mueven, Espacio suelta, Esc cancela. Anuncia cada paso a lectores de pantalla." };
import { useState } from "react";
import { Badge, SortableList } from "@facet/react";

type Tarea = { id: string; titulo: string; tag: string };
export default function Demo() {
  const [items, setItems] = useState<Tarea[]>([
    { id: "a", titulo: "Revisar el contrato de renovación", tag: "Legal" }, { id: "b", titulo: "Publicar la versión 2.4", tag: "Producto" },
    { id: "c", titulo: "Responder a los tickets abiertos", tag: "Soporte" }, { id: "d", titulo: "Preparar la demo del jueves", tag: "Ventas" }, { id: "e", titulo: "Actualizar el cuadro de precios", tag: "Finanzas" },
  ]);
  return (
    <div style={{ display: "grid", gap: 12, maxWidth: 520 }}>
      <p className="fx-muted" style={{ margin: 0 }}>Arrastra el asa, o enfócala con Tab y pulsa Espacio.</p>
      <SortableList items={items} getId={(t) => t.id} onChange={setItems} label="Prioridades de la semana" itemLabel={(t) => t.titulo}
        renderItem={(t, { index }) => <div style={{ display: "flex", gap: 12, alignItems: "center", width: "100%" }}><span className="fx-muted" style={{ width: 20 }}>{index + 1}</span><span style={{ flex: 1 }}>{t.titulo}</span><Badge>{t.tag}</Badge></div>} />
    </div>
  );
}
