export const meta = { title: "Tabs", group: "Navegación", desc: "Tres estilos (línea, píldora, segmentado) con teclado ← → y roles ARIA." };
import { Tabs } from "@facet/react";

const items = [
  { id: "a", label: "Resumen", content: <p className="fx-muted">Vista general del proyecto.</p> },
  { id: "b", label: "Actividad", content: <p className="fx-muted">Cambios recientes del equipo.</p> },
  { id: "c", label: "Ajustes", content: <p className="fx-muted">Permisos y facturación.</p> },
];

export default function Demo() {
  return (
    <div style={{ display: "grid", gap: 22 }}>
      <Tabs items={items} />
      <Tabs items={items} variant="pill" />
      <Tabs items={items} variant="segmented" />
    </div>
  );
}
