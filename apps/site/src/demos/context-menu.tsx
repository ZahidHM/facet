export const meta = { title: "ContextMenu", group: "Acciones", desc: "Menú contextual en el puntero: clic derecho, tecla de menú o Shift+F10, y pulsación larga en táctil. Mismas entradas que DropdownMenu." };
import { useState } from "react";
import { ContextMenu, type MenuEntry } from "@facet/react";

export default function Demo() {
  const [log, setLog] = useState("—"), [pin, setPin] = useState(false);
  const act = (t: string) => () => setLog(t);
  const items: MenuEntry[] = [
    { label: "Abrir", kbd: "↵", onSelect: act("Abrir") },
    { label: "Copiar enlace", kbd: "⌘ C", onSelect: act("Copiar enlace") },
    { type: "checkbox", label: "Fijar arriba", checked: pin, onCheckedChange: setPin },
    { type: "sub", label: "Mover a", items: [{ label: "Pendientes", onSelect: act("Pendientes") }, { label: "Archivo", onSelect: act("Archivo") }] },
    "sep",
    { label: "Eliminar", danger: true, onSelect: act("Eliminar") },
  ];
  return (
    <div style={{ display: "grid", gap: 12, minHeight: 280 }}>
      <ContextMenu items={items} style={{ display: "grid", placeItems: "center", height: 200, border: "1px dashed var(--fx-line-strong)", borderRadius: "var(--fx-r-card)", color: "var(--fx-muted)", textAlign: "center", padding: 16 }}>
        Clic derecho aquí (o mantén pulsado en táctil)
      </ContextMenu>
      <p className="fx-muted" style={{ margin: 0 }}>Última acción: {log} · fijado: {pin ? "sí" : "no"}. Cerca del borde el menú se reposiciona.</p>
    </div>
  );
}
